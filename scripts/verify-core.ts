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
} from "../src/lib/syllabus";
import { FALLBACK_QUESTION_BANK } from "../src/lib/fallback-questions";
import { HA_5TH_FALLBACK_QUESTION_BANK } from "../src/lib/fallback-questions-ha5";
import { buildHa5UniqueQuotas } from "../src/lib/gemini-questions";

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

// 2. Verify 5th Level (HA) unit quotas match PDF Page 1 weights (4,10,2,2,4,2,4,4,2,2,4,2,2,4,2 = 50; 10 shared + 40 unique)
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
  16,
  "Expected 16 HA 5th syllabus units"
);
assert.equal(haShared, 10, "HA 5th shared quota must equal 10");
assert.equal(haUnique, 40, "HA 5th unique quota must equal 40");
assert.equal(haShared + haUnique, MODULE_CONFIGS.HA_5TH.totalQuestions);

const expectedHaPdfCounts = [4, 10, 2, 2, 4, 2, 4, 4, 2, 2, 4, 2, 2, 4, 2, 0];
for (let i = 0; i < HA_5TH_SYLLABUS_UNITS.length; i++) {
  const unit = HA_5TH_SYLLABUS_UNITS[i];
  const unitTotal = unit.sharedQuota + unit.uniqueQuota;
  assert.equal(
    unitTotal,
    expectedHaPdfCounts[i],
    `HA 5th Unit ${unit.unitNumber} must match PDF Page 1 weight (${expectedHaPdfCounts[i]})`
  );
  const count = HA_5TH_FALLBACK_QUESTION_BANK.filter(
    (q) => q.unitNumber === unit.unitNumber
  ).length;
  assert.ok(
    count >= unit.sharedQuota + unit.uniqueQuota,
    `HA 5th Unit ${unit.unitNumber} fallback count (${count}) must be >= ${unit.sharedQuota + unit.uniqueQuota}`
  );
}

// 2b. Verify periodic Unit 16 inclusion preserves 40 unique questions
for (const u16Count of [0, 1, 2] as const) {
  const q = buildHa5UniqueQuotas(u16Count);
  const totalUnique = q.reduce((acc, item) => acc + item.count, 0);
  const actual16 = q.find((item) => item.unitNumber === 16)?.count ?? 0;
  assert.equal(totalUnique, 40, `Unique total must remain 40 for u16=${u16Count}`);
  assert.equal(actual16, u16Count);
}

// 3. Verify 6:00 PM - 9:00 PM NPT window enforcement
const prevBypass = process.env.ALLOW_OUTSIDE_WINDOW_FOR_DEV;
process.env.ALLOW_OUTSIDE_WINDOW_FOR_DEV = "false";

const beforeOpen = nptWallToUtcDate(2026, 11, 13, 17, 59, 59);
const stateBefore = getExamWindowState(beforeOpen);
assert.equal(stateBefore.isOpen, false);
assert.equal(stateBefore.status, "BEFORE_OPEN");
assert.equal(stateBefore.secondsUntilOpen, 1);

const atOpen = nptWallToUtcDate(2026, 11, 13, 18, 0, 0);
const stateOpen = getExamWindowState(atOpen);
assert.equal(stateOpen.isOpen, true);
assert.equal(stateOpen.examDate, "2026-12-13");

const atExactClose = nptWallToUtcDate(2026, 11, 13, 21, 0, 0);
const stateClosed = getExamWindowState(atExactClose);
assert.equal(stateClosed.isOpen, false);
assert.equal(stateClosed.status, "CLOSED_FOR_TODAY");

// 4. Verify 45-min deadline vs 9:00 PM NPT sharp cap
const windowClose = nptWallToUtcDate(2026, 11, 13, 21, 0, 0);
const startAt800 = nptWallToUtcDate(2026, 11, 13, 20, 0, 0);
const deadline800 = computeAttemptDeadline(startAt800, windowClose);
assert.equal(
  deadline800.toISOString(),
  nptWallToUtcDate(2026, 11, 13, 20, 45, 0).toISOString()
);

const startAt840 = nptWallToUtcDate(2026, 11, 13, 20, 40, 0);
const deadline840 = computeAttemptDeadline(startAt840, windowClose);
assert.equal(deadline840.toISOString(), windowClose.toISOString());

process.env.ALLOW_OUTSIDE_WINDOW_FOR_DEV = prevBypass;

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

// 6. Verify HA_5TH scoring (50 Qs, 100 marks, pass 40, no negative marking)
const haPass = calculateQuizScore(
  [
    ...Array.from({ length: 20 }, () => ({
      selectedOption: "A" as const,
      correctOption: "A" as const,
      unitNumber: 2,
      unitName: "Unit 2",
    })),
    ...Array.from({ length: 30 }, () => ({
      selectedOption: "B" as const,
      correctOption: "A" as const,
      unitNumber: 5,
      unitName: "Unit 5",
    })),
  ],
  "HA_5TH"
);
assert.equal(haPass.fullMarks, 100);
assert.equal(haPass.passMarks, 40);
assert.equal(haPass.score, 40);
assert.equal(haPass.passed, true);

console.log("All 4th & 5th level verification assertions passed!");
