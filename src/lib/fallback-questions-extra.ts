import { FALLBACK_QUESTION_BANK, type GeneratedMcq } from "./fallback-questions";
import { HA_5TH_FALLBACK_QUESTION_BANK } from "./fallback-questions-ha5";
import { getModuleConfig, type QuizModuleId, type SyllabusUnit } from "./syllabus";

const EXTRA_NEPALI_IQ_AND_GRAMMAR: GeneratedMcq[] = [
  {
    unitNumber: 3,
    unitName: "General Aptitude Test / IQ",
    topic: "संख्यात्मक श्रेणी (Number Series)",
    questionText: "तलको संख्यात्मक श्रेणीमा प्रश्नवाचक चिन्ह (?) को ठाउँमा कुन संख्या आउँछ: २, ६, १२, २०, ३०, ?",
    optionA: "४०",
    optionB: "४२",
    optionC: "४४",
    optionD: "४६",
    correctOption: "B",
    explanation: "यहाँ फरक क्रमशः +४, +६, +८, +१०, +१२ ले बढेको छ (३० + १२ = ४२)।",
  },
  {
    unitNumber: 3,
    unitName: "General Aptitude Test / IQ",
    topic: "प्रतिशत र अनुपात",
    questionText: "यदि कुनै स्वास्थ्य सामग्रीको मूल्य रु. ५०० मा २०% छुट दिइयो भने छुटपछिको मूल्य कति हुन्छ?",
    optionA: "रु. ३८०",
    optionB: "रु. ४००",
    optionC: "रु. ४२०",
    optionD: "रु. ४५०",
    correctOption: "B",
    explanation: "५०० को २०% = १०० हुन्छ, त्यसैले छुटपछिको मूल्य ५०० - १०० = रु. ४०० हुन्छ।",
  },
  {
    unitNumber: 3,
    unitName: "General Aptitude Test / IQ",
    topic: "शाब्दिक तार्किक परीक्षण",
    questionText: "नेपालमा दिइएको क्रमअनुसार विषम (Odd one out) पत्ता लगाउनुहोस्: औलो, डेंगु, कालाजार, मधुमेह",
    optionA: "औलो",
    optionB: "डेंगु",
    optionC: "कालाजार",
    optionD: "मधुमेह",
    correctOption: "D",
    explanation: "औलो, डेंगु र कालाजार कीटजन्य संक्रामक रोग हुन् भने मधुमेह नसर्ने रोग हो।",
  },
  {
    unitNumber: 3,
    unitName: "General Aptitude Test / IQ",
    topic: "विश्लेषणात्मक तर्क",
    questionText: "यदि 'HEALTH' लाई 'IFBMUI' लेखिन्छ भने 'CLINIC' लाई कसरी लेखिन्छ?",
    optionA: "DMJOJD",
    optionB: "DMJOKD",
    optionC: "BMHMHB",
    optionD: "DNJOJD",
    correctOption: "A",
    explanation: "प्रत्येक अक्षरमा +१ (अर्को अक्षर) सरेको छ: C→D, L→M, I→J, N→O, I→J, C→D।",
  },
  {
    unitNumber: 3,
    unitName: "General Aptitude Test / IQ",
    topic: "समय र कार्य",
    questionText: "एउटा स्वास्थ्य चौकीमा ८ जना कर्मचारीले कुनै खोप अभियान ६ दिनमा पूरा गर्छन् भने १२ जनाले कति दिनमा पूरा गर्लान्?",
    optionA: "३ दिन",
    optionB: "४ दिन",
    optionC: "५ दिन",
    optionD: "९ दिन",
    correctOption: "B",
    explanation: "कुल काम = ८ × ६ = ४८ मानव-दिन; ४८ ÷ १२ = ४ दिन।",
  },
  {
    unitNumber: 4,
    unitName: "English & Nepali Grammar",
    topic: "Nepali Grammar (नेपाली व्याकरण)",
    questionText: "'स्वास्थ्य सेवा जनसरोकारको विषय हो।' यस वाक्यमा 'स्वास्थ्य' शब्द कुन शब्दवर्गमा पर्दछ?",
    optionA: "सर्वनाम",
    optionB: "नाम",
    optionC: "क्रियापद",
    optionD: "क्रियाविशेषण",
    correctOption: "B",
    explanation: "'स्वास्थ्य' भाववाचक नाम शब्द हो।",
  },
  {
    unitNumber: 4,
    unitName: "English & Nepali Grammar",
    topic: "Nepali Grammar (नेपाली व्याकरण)",
    questionText: "तलका मध्ये शुद्ध हिज्जे भएको शब्द कुन हो?",
    optionA: "स्वस्थय",
    optionB: "स्वास्थ्य",
    optionC: "स्वास्थय",
    optionD: "स्वास्थ",
    correctOption: "B",
    explanation: "मानक नेपाली वर्णविन्यास अनुसार 'स्वास्थ्य' शुद्ध रूप हो।",
  },
  {
    unitNumber: 4,
    unitName: "English & Nepali Grammar",
    topic: "English Grammar",
    questionText: "Choose the correct preposition: The patient was admitted ____ the hospital yesterday.",
    optionA: "at",
    optionB: "to",
    optionC: "on",
    optionD: "over",
    correctOption: "B",
    explanation: "Standard English usage is 'admitted to the hospital'.",
  },
  {
    unitNumber: 4,
    unitName: "English & Nepali Grammar",
    topic: "English Grammar",
    questionText: "Identify the grammatically correct sentence:",
    optionA: "Neither the doctor nor the nurses was present.",
    optionB: "Neither the doctor nor the nurses were present.",
    optionC: "Neither the doctor or the nurses were present.",
    optionD: "Neither the doctor nor the nurses is present.",
    correctOption: "B",
    explanation: "With 'neither...nor', the verb agrees with the nearer subject ('nurses' -> plural 'were').",
  },
];

function matchEnglishPool(unitTitle: string): GeneratedMcq[] {
  const t = unitTitle.toLowerCase();
  const haEn = HA_5TH_FALLBACK_QUESTION_BANK.filter((q) => q.unitNumber >= 3);
  const ahwEn = FALLBACK_QUESTION_BANK;

  const keywords: [RegExp, GeneratedMcq[]][] = [
    [/anatomy|physiology/, ahwEn.filter((q) => q.unitNumber === 1)],
    [/promotion|education|community diagnosis/, ahwEn.filter((q) => q.unitNumber === 2)],
    [/environmental sanitation|sanitation/, [...haEn.filter((q) => q.unitNumber === 8), ...ahwEn.filter((q) => q.unitNumber === 3)]],
    [/community health|epidemiology|disease control/, [...haEn.filter((q) => q.unitNumber === 7), ...ahwEn.filter((q) => q.unitNumber === 3)]],
    [/first aid|emergency|medical procedure/, [...haEn.filter((q) => q.unitNumber === 11), ...ahwEn.filter((q) => q.unitNumber === 4)]],
    [/vector borne|vbd/, ahwEn.filter((q) => q.unitNumber === 5)],
    [/maternal|child health|mch|nutrition/, [...haEn.filter((q) => q.unitNumber === 9), ...ahwEn.filter((q) => q.unitNumber === 6)]],
    [/communicable|microbiology/, ahwEn.filter((q) => q.unitNumber === 7)],
    [/skin/, haEn.filter((q) => q.unitNumber === 12)],
    [/medicine and surgery|medicine & surgery/, [...haEn.filter((q) => q.unitNumber === 10 || q.unitNumber === 13), ...ahwEn.filter((q) => q.unitNumber === 8)]],
    [/general medicine|\bmedicine\b/, [...haEn.filter((q) => q.unitNumber === 10), ...ahwEn.filter((q) => q.unitNumber === 8)]],
    [/elementary surgery|\bsurgery\b/, [...haEn.filter((q) => q.unitNumber === 13), ...ahwEn.filter((q) => q.unitNumber === 8)]],
    [/eye, ear|ent/, haEn.filter((q) => q.unitNumber === 14)],
    [/oral health|mental health/, haEn.filter((q) => q.unitNumber === 15)],
    [/reproductive/, haEn.filter((q) => q.unitNumber === 16)],
    [/pharmacy|pharmacology/, ahwEn.filter((q) => q.unitNumber === 9)],
    [/public health programme|health programme/, haEn.filter((q) => q.unitNumber === 3)],
    [/planning/, haEn.filter((q) => q.unitNumber === 4)],
    [/organizational structure/, haEn.filter((q) => q.unitNumber === 5)],
    [/community mobilization/, haEn.filter((q) => q.unitNumber === 6)],
    [/acts|regulation|sdg|miscellaneous/, [...haEn.filter((q) => q.unitNumber === 17), ...ahwEn.filter((q) => q.unitNumber === 10)]],
    [/health culture|health management|management/, [...ahwEn.filter((q) => q.unitNumber === 10), ...haEn.filter((q) => q.unitNumber === 4 || q.unitNumber === 5)]],
  ];

  for (const [pattern, pool] of keywords) {
    if (pattern.test(t) && pool.length > 0) {
      return pool;
    }
  }
  return [...haEn, ...ahwEn];
}

function matchPoolForUnit(unit: SyllabusUnit): GeneratedMcq[] {
  const t = unit.title.toLowerCase();
  if (unit.language === "ne") {
    if (/aptitude|iq|अभिरुचि/.test(t)) {
      return EXTRA_NEPALI_IQ_AND_GRAMMAR.filter((q) => q.unitNumber === 3);
    }
    if (/general awareness|सामान्य ज्ञान|संविधान/.test(t)) {
      return HA_5TH_FALLBACK_QUESTION_BANK.filter((q) => q.unitNumber === 1);
    }
    return HA_5TH_FALLBACK_QUESTION_BANK.filter((q) => q.unitNumber === 2);
  }
  if (unit.language === "mixed") {
    if (/grammar|व्याकरण/.test(t)) {
      return EXTRA_NEPALI_IQ_AND_GRAMMAR.filter((q) => q.unitNumber === 4);
    }
    return matchEnglishPool(unit.title);
  }
  return matchEnglishPool(unit.title);
}

export function getFallbackBankForModule(quizModule: QuizModuleId): GeneratedMcq[] {
  if (quizModule === "AHW_4TH") return FALLBACK_QUESTION_BANK;
  if (quizModule === "HA_5TH") return HA_5TH_FALLBACK_QUESTION_BANK;

  const config = getModuleConfig(quizModule);
  const bank: GeneratedMcq[] = [];
  const globalUsedStems = new Set<string>();

  for (const unit of config.units) {
    const needed = unit.sharedQuota + unit.uniqueQuota;
    const primaryPool = matchPoolForUnit(unit);
    const secondaryPool =
      unit.language === "ne"
        ? HA_5TH_FALLBACK_QUESTION_BANK.filter((q) => q.unitNumber <= 2)
        : [...HA_5TH_FALLBACK_QUESTION_BANK.filter((q) => q.unitNumber >= 3), ...FALLBACK_QUESTION_BANK];

    const merged = [...primaryPool, ...secondaryPool];
    let added = 0;

    for (const item of merged) {
      if (added >= needed) break;
      const stem = item.questionText.toLowerCase().trim();
      if (globalUsedStems.has(stem)) continue;
      globalUsedStems.add(stem);
      bank.push({
        ...item,
        unitNumber: unit.unitNumber,
        unitName: unit.title,
      });
      added += 1;
    }
  }

  return bank;
}
