import { getModuleConfig, type QuizModuleId } from "./syllabus";

export type OptionKey = "A" | "B" | "C" | "D";

export interface AnswerForScoring {
  selectedOption: OptionKey | null;
  correctOption: OptionKey;
  unitNumber: number;
  unitName: string;
}

export interface UnitBreakdown {
  unitNumber: number;
  unitName: string;
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  marks: number;
}

export interface ScoreResult {
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  positiveMarks: number;
  negativeDeduction: number;
  score: number;
  fullMarks: number;
  passMarks: number;
  passed: boolean;
  unitBreakdown: UnitBreakdown[];
}

export function calculateQuizScore(
  answers: AnswerForScoring[],
  quizModule: QuizModuleId = "AHW_4TH"
): ScoreResult {
  const config = getModuleConfig(quizModule);
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  const unitMap = new Map<number, UnitBreakdown>();

  for (const item of answers) {
    let unit = unitMap.get(item.unitNumber);
    if (!unit) {
      unit = {
        unitNumber: item.unitNumber,
        unitName: item.unitName,
        total: 0,
        correct: 0,
        wrong: 0,
        unanswered: 0,
        marks: 0,
      };
      unitMap.set(item.unitNumber, unit);
    }

    unit.total += 1;

    if (!item.selectedOption) {
      unansweredCount += 1;
      unit.unanswered += 1;
    } else if (item.selectedOption === item.correctOption) {
      correctCount += 1;
      unit.correct += 1;
    } else {
      wrongCount += 1;
      unit.wrong += 1;
    }
  }

  const positiveTenths = correctCount * (config.marksPerQuestion * 10);
  const negativeTenths = wrongCount * (config.negativeMarkPerWrong * 10);
  const totalTenths = positiveTenths - negativeTenths;

  const positiveMarks = positiveTenths / 10;
  const negativeDeduction = negativeTenths / 10;
  const score = totalTenths / 10;

  const unitBreakdown = Array.from(unitMap.values())
    .sort((a, b) => a.unitNumber - b.unitNumber)
    .map((u) => ({
      ...u,
      marks:
        (u.correct * (config.marksPerQuestion * 10) -
          u.wrong * (config.negativeMarkPerWrong * 10)) /
        10,
    }));

  return {
    totalQuestions: answers.length,
    correctCount,
    wrongCount,
    unansweredCount,
    positiveMarks,
    negativeDeduction,
    score,
    fullMarks: config.fullMarks,
    passMarks: config.passMarks,
    passed: score >= config.passMarks,
    unitBreakdown,
  };
}
