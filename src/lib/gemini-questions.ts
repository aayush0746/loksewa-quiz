import { GoogleGenAI, Type } from "@google/genai";
import {
  getModuleConfig,
  getUnitByNumber,
  type QuizModuleId,
} from "./syllabus";
import { FALLBACK_QUESTION_BANK, type GeneratedMcq } from "./fallback-questions";
import { HA_5TH_FALLBACK_QUESTION_BANK } from "./fallback-questions-ha5";
import { getFallbackBankForModule } from "./fallback-questions-extra";
import type { OptionKey } from "./scoring";

export interface GeneratedMcqWithSource extends GeneratedMcq {
  source: "GEMINI" | "FALLBACK";
}

const VALID_OPTIONS = new Set<OptionKey>(["A", "B", "C", "D"]);

function getFallbackBank(quizModule: QuizModuleId): GeneratedMcq[] {
  if (quizModule === "HA_5TH") return HA_5TH_FALLBACK_QUESTION_BANK;
  if (quizModule === "AHW_4TH") return FALLBACK_QUESTION_BANK;
  return getFallbackBankForModule(quizModule);
}

function pickRandomSubtopics(topics: string[], count: number): string[] {
  const copy = [...topics];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
}

function buildGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey });
}

function normalizeQuestionItem(
  raw: unknown,
  quizModule: QuizModuleId
): GeneratedMcq | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const config = getModuleConfig(quizModule);
  const maxUnit = config.units.length;

  const unitNumber = Number(r.unitNumber);
  if (!Number.isInteger(unitNumber) || unitNumber < 1 || unitNumber > maxUnit) {
    return null;
  }

  const unit = getUnitByNumber(unitNumber, quizModule);
  const questionText = String(r.questionText ?? "").trim();
  const optionA = String(r.optionA ?? "").trim();
  const optionB = String(r.optionB ?? "").trim();
  const optionC = String(r.optionC ?? "").trim();
  const optionD = String(r.optionD ?? "").trim();
  const correctRaw = String(r.correctOption ?? "")
    .trim()
    .toUpperCase() as OptionKey;
  const explanation = String(r.explanation ?? "").trim();
  const topic = String(r.topic ?? unit.title).trim();

  if (
    !questionText ||
    !optionA ||
    !optionB ||
    !optionC ||
    !optionD ||
    !VALID_OPTIONS.has(correctRaw)
  ) {
    return null;
  }

  return {
    unitNumber,
    unitName: unit.title,
    topic: topic || unit.title,
    questionText,
    optionA,
    optionB,
    optionC,
    optionD,
    correctOption: correctRaw,
    explanation:
      explanation || `Refer to ${config.service} official PSC syllabus.`,
  };
}

async function generateWithGemini(params: {
  quizModule: QuizModuleId;
  mode: "SHARED" | "UNIQUE";
  examDate: string;
  quotas: { unitNumber: number; count: number }[];
  avoidQuestions: string[];
}): Promise<GeneratedMcq[]> {
  const ai = buildGeminiClient();
  if (!ai) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const config = getModuleConfig(params.quizModule);
  const configuredModel =
    process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash-lite";
  const candidateModels = Array.from(
    new Set([
      configuredModel,
      "gemini-3.5-flash-lite",
      "gemini-3.5-flash",
      "gemini-3.1-flash-lite",
    ])
  );

  const activeQuotas = params.quotas.filter((q) => q.count > 0);
  const totalExpected = activeQuotas.reduce((acc, q) => acc + q.count, 0);

  const unitInstructions = activeQuotas
    .map((q) => {
      const unit = getUnitByNumber(q.unitNumber, params.quizModule);
      const focusTopics = pickRandomSubtopics(unit.topics, 3).join("; ");
      const langTag =
        params.quizModule !== "AHW_4TH" && params.quizModule !== "HA_5TH"
          ? unit.language === "ne"
            ? " [MEDIUM: FORMAL NEPALI DEVANAGARI SCRIPT ONLY]"
            : unit.language === "mixed"
              ? " [MEDIUM: Bilingual / Mixed English & Nepali per unit topics]"
              : " [MEDIUM: STANDARD ENGLISH ONLY]"
          : "";
      return `- Unit ${unit.unitNumber} (${unit.title}): Generate EXACTLY ${q.count} MCQs.${langTag} Focus areas: ${focusTopics}`;
    })
    .join("\n");

  const avoidBlock =
    params.avoidQuestions.length > 0
      ? `\nDO NOT repeat, paraphrase, or overlap with these already-used questions:\n${params.avoidQuestions
          .slice(0, 40)
          .map((q, idx) => `${idx + 1}. ${q}`)
          .join("\n")}`
      : "";

  const pyqDirective =
    params.quizModule === "HA_5TH"
      ? `\nIMPORTANT EXAM STRUCTURE & STRICT LANGUAGE RULES (5th Level HA / Cold Chain Supervisor — Gandaki Province):
- **Unit 1 — Part I (A): General Awareness (सामान्य ज्ञान):** MUST BE WRITTEN IN FORMAL NEPALI (DEVANAGARI SCRIPT — नेपाली भाषामा) for questionText, optionA, optionB, optionC, optionD, and explanation (acronyms like GEDSI/SAARC/WHO may appear in brackets for clarity). Topics: Nepal geography, history, periodic plans & Gandaki plan, environment/climate, science/tech, health GK, Constitution Parts 1–5 & Schedules, federal governance, UN, SAARC/BIMSTEC/ASEAN/EU, current affairs, GEDSI.
- **Unit 2 — Part I (B): Public Management (सार्वजनिक व्यवस्थापन):** MUST BE WRITTEN IN FORMAL NEPALI (DEVANAGARI SCRIPT — नेपाली भाषामा) for questionText, optionA, optionB, optionC, optionD, and explanation. Topics: Office Mgmt/दर्ता-चलानी/टिप्पणी/अभिलेख/खरिद/Office IT, Civil Service & Gandaki/Local Service Acts, Local Govt Operation Act 2074, Corruption Act 2059, CIAA/PSC, Budget/Audit, Citizen Charter, Management & Human Values.
- **Units 3–17 — Part II (Units 1–15): Job-Based Knowledge:** MUST BE WRITTEN IN STANDARD ENGLISH ONLY for questionText, optionA, optionB, optionC, optionD, and explanation. Topics: Nepal public health programs, Cold Chain/HMIS, Health structure, FCHV/CDP, Epidemiology incl. SHAPU/High Altitude/Monkeypox, Sanitation, Child health, General Medicine, First Aid/CPR BLS-ACLS/Triage, Skin, Surgery/Local Anesthesia, ENT, Oral/Mental health, Reproductive health, Acts & Regulations incl. Public Health Service Act 2075 & Health Insurance Act 2074.
- Prioritize authentic Nepal PSC / Loksewa PYQs and high-yield exam questions.`
      : params.quizModule === "AHW_4TH"
        ? ""
        : `\nIMPORTANT EXAM STRUCTURE & LANGUAGE RULES (${config.badgeLabel} — ${config.commission}):
- Strictly follow each unit's [MEDIUM: ...] directive above: Units marked NEPALI DEVANAGARI MUST have questionText, optionA–D, and explanation in formal Nepali (Devanagari script); Units marked STANDARD ENGLISH MUST be written in English ONLY; Mixed units should match their English/Nepali subtopics.
- Prioritize authentic Nepal Loksewa / PPSC PYQs and high-yield syllabus questions tailored specifically to ${config.commission} (${config.jurisdiction} acts, geography, health system organograms, and national protocols).`;

  const batchDescription =
    params.mode === "SHARED"
      ? `Daily Common ${config.sharedQuestionsCount}-Question Core Set`
      : `Unique Candidate ${config.uniqueQuestionsCount}-Question Randomized Set (seed: ${Math.random().toString(36).slice(2, 10)})`;

  const prompt = `You are an expert Loksewa examiner preparing official objective MCQs for:
${config.commission} (${config.service}, ${config.paper}).

Exam Date: ${params.examDate} (NPT)
Batch Type: ${batchDescription}
${pyqDirective}

Generate EXACTLY ${totalExpected} high-quality, medically accurate, unambiguous 4-option multiple choice questions strictly aligned with this syllabus:
${unitInstructions}

Rules:
1. Language: ${
    params.quizModule === "HA_5TH"
      ? "STRICTLY follow the per-unit language rule above (Nepali Devanagari ONLY for Units 1 & 2; English ONLY for Units 3–17)."
      : params.quizModule === "AHW_4TH"
        ? "Clear standard English medical/public-health terminology as used in Nepal PSC exams."
        : "STRICTLY follow each unit's [MEDIUM: ...] label above (Nepali Devanagari for Nepali units, standard English for English units)."
  }
2. Each question must have 4 plausible, distinct options (optionA, optionB, optionC, optionD) and one unambiguously correct option ("A", "B", "C", or "D").
3. Vary the correctOption evenly across A, B, C, and D.
4. Include a concise 1-2 sentence explanation for every question.
5. Respect Nepal-specific public health context and ${config.commission} regional context where applicable (e.g., CB-IMNCI, IHMIS/DHIS-2/eLMIS, Nepal VBD programs, FCHV/PHC-ORC, Health Post/PHCC/Local Government structure).
${avoidBlock}`;

  let response: Awaited<ReturnType<typeof ai.models.generateContent>> | null =
    null;
  let lastError: unknown = null;

  for (const model of candidateModels) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: params.mode === "SHARED" ? 0.65 : 0.95,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      unitNumber: { type: Type.INTEGER },
                      topic: { type: Type.STRING },
                      questionText: { type: Type.STRING },
                      optionA: { type: Type.STRING },
                      optionB: { type: Type.STRING },
                      optionC: { type: Type.STRING },
                      optionD: { type: Type.STRING },
                      correctOption: {
                        type: Type.STRING,
                        enum: ["A", "B", "C", "D"],
                      },
                      explanation: { type: Type.STRING },
                    },
                    required: [
                      "unitNumber",
                      "topic",
                      "questionText",
                      "optionA",
                      "optionB",
                      "optionC",
                      "optionD",
                      "correctOption",
                      "explanation",
                    ],
                  },
                },
              },
              required: ["questions"],
            },
          },
        });
        break;
      } catch (err) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        if (
          attempt === 0 &&
          (msg.includes("503") ||
            msg.includes("429") ||
            msg.includes("UNAVAILABLE"))
        ) {
          await new Promise((r) => setTimeout(r, 1200));
          continue;
        }
        break;
      }
    }
    if (response?.text) break;
  }

  if (!response) {
    throw lastError instanceof Error
      ? lastError
      : new Error("Gemini request failed");
  }

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini");
  }

  const parsed = JSON.parse(text) as { questions?: unknown[] };
  if (!Array.isArray(parsed.questions)) {
    throw new Error("Invalid JSON structure from Gemini");
  }

  const normalized: GeneratedMcq[] = [];
  for (const item of parsed.questions) {
    const valid = normalizeQuestionItem(item, params.quizModule);
    if (valid) normalized.push(valid);
  }

  return normalized;
}

function fillMissingFromFallback(
  existing: GeneratedMcqWithSource[],
  quotas: { unitNumber: number; count: number }[],
  avoidStems: Set<string>,
  quizModule: QuizModuleId
): GeneratedMcqWithSource[] {
  const bank = getFallbackBank(quizModule);
  const result = [...existing];
  const countByUnit = new Map<number, number>();

  for (const q of result) {
    countByUnit.set(q.unitNumber, (countByUnit.get(q.unitNumber) ?? 0) + 1);
  }

  for (const quota of quotas) {
    let current = countByUnit.get(quota.unitNumber) ?? 0;
    if (current >= quota.count) continue;

    const unitPool = bank.filter(
      (fq) =>
        fq.unitNumber === quota.unitNumber &&
        !avoidStems.has(fq.questionText.toLowerCase().trim())
    );

    for (let i = unitPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [unitPool[i], unitPool[j]] = [unitPool[j], unitPool[i]];
    }

    for (const candidate of unitPool) {
      if (current >= quota.count) break;
      result.push({ ...candidate, source: "FALLBACK" });
      avoidStems.add(candidate.questionText.toLowerCase().trim());
      current += 1;
    }

    if (current < quota.count) {
      const anyPool = bank.filter((fq) => fq.unitNumber === quota.unitNumber);
      for (const candidate of anyPool) {
        if (current >= quota.count) break;
        if (
          !result.some(
            (r) =>
              r.questionText.toLowerCase().trim() ===
              candidate.questionText.toLowerCase().trim()
          )
        ) {
          result.push({ ...candidate, source: "FALLBACK" });
          current += 1;
        }
      }
    }
  }

  return result;
}

function selectExactQuotas(
  candidates: GeneratedMcqWithSource[],
  quotas: { unitNumber: number; count: number }[],
  avoidStems: Set<string>,
  quizModule: QuizModuleId
): GeneratedMcqWithSource[] {
  const selected: GeneratedMcqWithSource[] = [];
  const countByUnit = new Map<number, number>();
  const quotaMap = new Map(quotas.map((q) => [q.unitNumber, q.count]));

  for (const q of candidates) {
    const stem = q.questionText.toLowerCase().trim();
    if (avoidStems.has(stem)) continue;

    const needed = quotaMap.get(q.unitNumber) ?? 0;
    const have = countByUnit.get(q.unitNumber) ?? 0;
    if (have >= needed) continue;

    avoidStems.add(stem);
    countByUnit.set(q.unitNumber, have + 1);
    selected.push(q);
  }

  return fillMissingFromFallback(selected, quotas, avoidStems, quizModule);
}

export async function generateDailySharedQuestions(
  examDate: string,
  quizModule: QuizModuleId = "AHW_4TH"
): Promise<GeneratedMcqWithSource[]> {
  const config = getModuleConfig(quizModule);
  const quotas = config.units.map((u) => ({
    unitNumber: u.unitNumber,
    count: u.sharedQuota,
  }));

  const avoidStems = new Set<string>();

  try {
    const generated = await generateWithGemini({
      quizModule,
      mode: "SHARED",
      examDate,
      quotas,
      avoidQuestions: [],
    });

    const withSource: GeneratedMcqWithSource[] = generated.map((q) => ({
      ...q,
      source: "GEMINI",
    }));

    return selectExactQuotas(withSource, quotas, avoidStems, quizModule);
  } catch (err) {
    console.error(
      `[Gemini:${quizModule}] Shared question generation failed, using fallback:`,
      err
    );
    return fillMissingFromFallback([], quotas, avoidStems, quizModule);
  }
}

export async function generateUniqueCandidateQuestions(
  examDate: string,
  sharedQuestionTexts: string[],
  quizModule: QuizModuleId = "AHW_4TH"
): Promise<GeneratedMcqWithSource[]> {
  const config = getModuleConfig(quizModule);
  const quotas = config.units.map((u) => ({
    unitNumber: u.unitNumber,
    count: u.uniqueQuota,
  }));

  const avoidStems = new Set(
    sharedQuestionTexts.map((t) => t.toLowerCase().trim())
  );

  try {
    const generated = await generateWithGemini({
      quizModule,
      mode: "UNIQUE",
      examDate,
      quotas,
      avoidQuestions: sharedQuestionTexts,
    });

    const withSource: GeneratedMcqWithSource[] = generated.map((q) => ({
      ...q,
      source: "GEMINI",
    }));

    return selectExactQuotas(withSource, quotas, avoidStems, quizModule);
  } catch (err) {
    console.error(
      `[Gemini:${quizModule}] Unique question generation failed, using fallback:`,
      err
    );
    return fillMissingFromFallback([], quotas, avoidStems, quizModule);
  }
}
