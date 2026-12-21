import assert from "node:assert/strict";
import {
  computeAttemptDeadline,
  getExamWindowState,
  nptWallToUtcDate,
} from "../src/lib/time-window";
import { calculateQuizScore } from "../src/lib/scoring";
import {
  HA_5TH_SYLLABUS_UNITS,
  MODULE_CONFIGS,
  SYLLABUS_UNITS,
  type QuizModuleId,
} from "../src/lib/syllabus";
import { FALLBACK_QUESTION_BANK } from "../src/lib/fallback-questions";
import { HA_5TH_FALLBACK_QUESTION_BANK } from "../src/lib/fallback-questions-ha5";
import { getFallbackBankForModule } from "../src/lib/fallback-questions-extra";

// 1. Verify 4th Level (AHW) unit quotas sum to 20 shared + 30 unique = 50
const ahwShared = SYLLABUS_UNITS.reduce((acc, u) => acc + u.sharedQuota, 0);
const ahwUnique = SYLLABUS_UNITS.reduce((acc, u) => acc + u.uniqueQuota, 0);
assert.equal(SYLLABUS_UNITS.length, 10, "Expected 10 AHW syllabus units");
assert.equal(ahwShared, 20, "AHW shared quota must equal 20");
assert.equal(ahwUnique, 30, "AHW unique quota must equal 30");
assert.equal(ahwShared + ahwUnique, MODULE_CONFIGS.AHW_4TH.totalQuestions);

for (const unit of SYLLABUS_UNITS) {
  const count = FALLBACK_QUESTION_BANK.filter(
    (q) => q.unitNumber === unit.unitNumber
  ).length;
  assert.ok(
    count >= unit.sharedQuota + unit.uniqueQuota,
    `AHW Unit ${unit.unitNumber} fallback count (${count}) must cover quota`
  );
}

// 2. Verify 5th Level (HA) unit quotas match 17654376609248_HA GANDAKI Final 5th level.pdf
const haShared = HA_5TH_SYLLABUS_UNITS.reduce(
  (acc, u) => acc + u.sharedQuota,
  0
);
const haUnique = HA_5TH_SYLLABUS_UNITS.reduce(
  (acc, u) => acc + u.uniqueQuota,
  0
);
assert.equal(
  HA_5TH_SYLLABUS_UNITS.length,
  17,
  "Expected 17 HA 5th sections (Part I A, Part I B, Part II Units 1-15)"
);
assert.equal(haShared, 10, "HA 5th shared quota must equal 10");
assert.equal(haUnique, 40, "HA 5th unique quota must equal 40");
assert.equal(haShared + haUnique, MODULE_CONFIGS.HA_5TH.totalQuestions);

const expectedHaPdfCounts = [
  10, 10,
  4, 2, 2, 2, 3, 2, 2, 2, 2, 2, 2, 1, 1, 2, 1,
];
for (let i = 0; i < HA_5TH_SYLLABUS_UNITS.length; i++) {
  const unit = HA_5TH_SYLLABUS_UNITS[i];
  const unitTotal = unit.sharedQuota + unit.uniqueQuota;
  assert.equal(
    unitTotal,
    expectedHaPdfCounts[i],
    `HA 5th section ${unit.unitNumber} must match PDF weight (${expectedHaPdfCounts[i]})`
  );
  const count = HA_5TH_FALLBACK_QUESTION_BANK.filter(
    (q) => q.unitNumber === unit.unitNumber
  ).length;
  assert.ok(
    count >= unitTotal,
    `HA 5th section ${unit.unitNumber} fallback count (${count}) must be >= ${unitTotal}`
  );
}

// Verify Part I (Units 1-2) fallback questions are in Nepali Devanagari, Part II (Units 3-17) in English
for (const q of HA_5TH_FALLBACK_QUESTION_BANK) {
  const hasDevanagari = /[\u0900-\u097F]/.test(q.questionText);
  if (q.unitNumber <= 2) {
    assert.ok(
      hasDevanagari,
      `HA 5th Part I (Unit ${q.unitNumber}) must be in Nepali Devanagari: ${q.questionText}`
    );
  } else {
    assert.ok(
      !hasDevanagari,
      `HA 5th Part II (Unit ${q.unitNumber}) must be in English: ${q.questionText}`
    );
  }
}

// 3. Verify portal is always open 24/7 across morning, evening, and night NPT
for (const hour of [2, 10, 17, 18, 21, 23]) {
  const sampleTime = nptWallToUtcDate(2026, 11, 13, hour, 30, 0);
  const state = getExamWindowState(sampleTime);
  assert.equal(state.isOpen, true);
  assert.equal(state.isTestBypass, false);
  assert.equal(state.status, "OPEN");
  assert.equal(state.examDate, "2026-12-13");
}

// 4. Verify 45-min attempt deadline anytime
const startAt840 = nptWallToUtcDate(2026, 11, 13, 20, 40, 0);
const deadline840 = computeAttemptDeadline(startAt840);
assert.equal(
  deadline840.toISOString(),
  nptWallToUtcDate(2026, 11, 13, 21, 25, 0).toISOString()
);

// 5. Verify AHW_4TH scoring (50 Qs, 100 marks, pass 40, no negative marking)
const ahwScore = calculateQuizScore(
  [
    ...Array.from({ length: 30 }, (_, i) => ({
      selectedOption: "A" as const,
      correctOption: "A" as const,
      unitNumber: (i % 10) + 1,
      unitName: `Unit ${(i % 10) + 1}`,
    })),
    ...Array.from({ length: 10 }, (_, i) => ({
      selectedOption: "B" as const,
      correctOption: "A" as const,
      unitNumber: (i % 10) + 1,
      unitName: `Unit ${(i % 10) + 1}`,
    })),
    ...Array.from({ length: 10 }, (_, i) => ({
      selectedOption: null,
      correctOption: "A" as const,
      unitNumber: (i % 10) + 1,
      unitName: `Unit ${(i % 10) + 1}`,
    })),
  ],
  "AHW_4TH"
);
assert.equal(ahwScore.score, 60);
assert.equal(ahwScore.negativeDeduction, 0);
assert.equal(ahwScore.passed, true);

// 6. Verify HA_5TH scoring (50 Qs, 100 marks, pass 40, 20% negative marking: -0.4 wrong, 0 skipped)
const haFail = calculateQuizScore(
  [
    ...Array.from({ length: 20 }, () => ({
      selectedOption: "A" as const,
      correctOption: "A" as const,
      unitNumber: 2,
      unitName: "Unit 2",
    })),
    ...Array.from({ length: 5 }, () => ({
      selectedOption: "B" as const,
      correctOption: "A" as const,
      unitNumber: 5,
      unitName: "Unit 5",
    })),
    ...Array.from({ length: 25 }, () => ({
      selectedOption: null,
      correctOption: "A" as const,
      unitNumber: 1,
      unitName: "Unit 1",
    })),
  ],
  "HA_5TH"
);
assert.equal(haFail.fullMarks, 100);
assert.equal(haFail.passMarks, 40);
assert.equal(haFail.positiveMarks, 40);
assert.equal(haFail.negativeDeduction, 2);
assert.equal(haFail.unansweredCount, 25);
assert.equal(haFail.score, 38);
assert.equal(haFail.passed, false);

const haPass = calculateQuizScore(
  [
    ...Array.from({ length: 21 }, () => ({
      selectedOption: "A" as const,
      correctOption: "A" as const,
      unitNumber: 2,
      unitName: "Unit 2",
    })),
    ...Array.from({ length: 5 }, () => ({
      selectedOption: "B" as const,
      correctOption: "A" as const,
      unitNumber: 5,
      unitName: "Unit 5",
    })),
    ...Array.from({ length: 24 }, () => ({
      selectedOption: null,
      correctOption: "A" as const,
      unitNumber: 1,
      unitName: "Unit 1",
    })),
  ],
  "HA_5TH"
);
assert.equal(haPass.score, 40);
assert.equal(haPass.passed, true);

// 5. Verify all 13 new Federal & Provincial modules sum to 50 and satisfy fallback & language constraints
const allModuleIds = Object.keys(MODULE_CONFIGS) as QuizModuleId[];
assert.equal(allModuleIds.length, 15, "Expected 15 total modules (2 Gandaki + 13 Federal/Province)");

for (const modId of allModuleIds) {
  const cfg = MODULE_CONFIGS[modId];
  const sumShared = cfg.units.reduce((acc, u) => acc + u.sharedQuota, 0);
  const sumUnique = cfg.units.reduce((acc, u) => acc + u.uniqueQuota, 0);
  assert.equal(sumShared, cfg.sharedQuestionsCount, `${modId} shared quota mismatch`);
  assert.equal(sumUnique, cfg.uniqueQuestionsCount, `${modId} unique quota mismatch`);
  assert.equal(sumShared + sumUnique, 50, `${modId} total must equal 50`);

  const bank = getFallbackBankForModule(modId);
  for (const unit of cfg.units) {
    const unitQs = bank.filter((q) => q.unitNumber === unit.unitNumber);
    const needed = unit.sharedQuota + unit.uniqueQuota;
    assert.ok(
      unitQs.length >= needed,
      `${modId} Unit ${unit.unitNumber} fallback count (${unitQs.length}) < ${needed}`
    );
    if (unit.language === "ne") {
      for (const q of unitQs.slice(0, needed)) {
        assert.ok(
          /[\u0900-\u097F]/.test(q.questionText),
          `${modId} Nepali unit ${unit.unitNumber} fallback question must be Devanagari: ${q.questionText}`
        );
      }
    }
  }
}

console.log("All 4th & 5th level (Gandaki + Federal + 6 Provinces) verification assertions passed!");
