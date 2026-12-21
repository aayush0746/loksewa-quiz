import { prisma } from "./prisma";
import {
  generateDailySharedQuestions,
  generateUniqueCandidateQuestions,
} from "./gemini-questions";
import {
  computeAttemptDeadline,
  getExamWindowState,
  type ExamWindowState,
} from "./time-window";
import { calculateQuizScore, type OptionKey } from "./scoring";
import { sendQuizResultEmail } from "./mailer";
import { getModuleConfig, getUnitByNumber, type QuizModuleId } from "./syllabus";

export interface ClientQuizQuestion {
  attemptQuestionId: string;
  orderNumber: number;
  unitNumber: number;
  unitName: string;
  topic: string;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  selectedOption: OptionKey | null;
}

export interface ActiveQuizPayload {
  kind: "IN_PROGRESS";
  module: QuizModuleId;
  attemptId: string;
  examDate: string;
  startedAtIso: string;
  deadlineAtIso: string;
  windowCloseAtIso: string;
  questions: ClientQuizQuestion[];
}

export interface SubmittedQuizPayload {
  kind: "ALREADY_SUBMITTED";
  module: QuizModuleId;
  attemptId: string;
  examDate: string;
  startedAtIso: string;
  submittedAtIso: string;
  submitReason: string;
  answeredCount: number;
  totalQuestions: number;
  emailAddress: string;
  emailSent: boolean;
  emailError: string | null;
}

const sharedGenerationLocks = new Map<string, Promise<string>>();

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function ensureDailySharedWindow(
  examDate: string,
  quizModule: QuizModuleId = "AHW_4TH"
) {
  const config = getModuleConfig(quizModule);
  const sharedNeeded = config.sharedQuestionsCount;

  const existing = await prisma.dailyExamWindow.findUnique({
    where: {
      examDate_module: { examDate, module: quizModule },
    },
    include: {
      sharedQuestions: {
        where: { isShared: true },
        orderBy: [{ unitNumber: "asc" }, { createdAt: "asc" }],
      },
    },
  });

  if (
    existing &&
    existing.status === "READY" &&
    existing.sharedQuestions.length >= sharedNeeded
  ) {
    return existing;
  }

  const lockKey = `${examDate}:${quizModule}`;
  let lockPromise = sharedGenerationLocks.get(lockKey);
  if (!lockPromise) {
    lockPromise = (async () => {
      const windowRow = await prisma.dailyExamWindow.upsert({
        where: {
          examDate_module: { examDate, module: quizModule },
        },
        update: {},
        create: { examDate, module: quizModule, status: "GENERATING" },
      });

      const currentQuestions = await prisma.question.findMany({
        where: { dailyWindowId: windowRow.id, isShared: true },
      });

      if (
        windowRow.status === "READY" &&
        currentQuestions.length >= sharedNeeded
      ) {
        return windowRow.id;
      }

      const ageMs = Date.now() - windowRow.updatedAt.getTime();
      if (
        windowRow.status === "GENERATING" &&
        ageMs < 60_000 &&
        currentQuestions.length === 0
      ) {
        if (ageMs > 1500) {
          await new Promise((r) => setTimeout(r, 3000));
          const refreshed = await prisma.dailyExamWindow.findUnique({
            where: { id: windowRow.id },
            include: { sharedQuestions: { where: { isShared: true } } },
          });
          if (
            refreshed?.status === "READY" &&
            refreshed.sharedQuestions.length >= sharedNeeded
          ) {
            return refreshed.id;
          }
        }
      }

      if (
        currentQuestions.length > 0 &&
        currentQuestions.length < sharedNeeded
      ) {
        await prisma.question.deleteMany({
          where: { dailyWindowId: windowRow.id, isShared: true },
        });
      }

      await prisma.dailyExamWindow.update({
        where: { id: windowRow.id },
        data: { status: "GENERATING" },
      });

      const sharedMcqs = await generateDailySharedQuestions(
        examDate,
        quizModule
      );

      await prisma.$transaction(
        async (tx) => {
          const verifyCount = await tx.question.count({
            where: { dailyWindowId: windowRow.id, isShared: true },
          });
          if (verifyCount >= sharedNeeded) return;

          await tx.question.createMany({
            data: sharedMcqs.slice(0, sharedNeeded).map((q) => ({
              dailyWindowId: windowRow.id,
              module: quizModule,
              isShared: true,
              unitNumber: q.unitNumber,
              unitName: q.unitName,
              topic: q.topic,
              questionText: q.questionText,
              optionA: q.optionA,
              optionB: q.optionB,
              optionC: q.optionC,
              optionD: q.optionD,
              correctOption: q.correctOption,
              explanation: q.explanation,
              source: q.source,
            })),
          });

          await tx.dailyExamWindow.update({
            where: { id: windowRow.id },
            data: { status: "READY" },
          });
        },
        { maxWait: 10_000, timeout: 25_000 }
      );

      return windowRow.id;
    })().finally(() => {
      sharedGenerationLocks.delete(lockKey);
    });

    sharedGenerationLocks.set(lockKey, lockPromise);
  }

  await lockPromise;

  return prisma.dailyExamWindow.findUniqueOrThrow({
    where: {
      examDate_module: { examDate, module: quizModule },
    },
    include: {
      sharedQuestions: {
        where: { isShared: true },
        orderBy: [{ unitNumber: "asc" }, { createdAt: "asc" }],
      },
    },
  });
}

export async function finalizeAttemptAndSendEmail(
  attemptId: string,
  reason: "USER_SUBMIT" | "TIME_EXPIRED_45M" | "PORTAL_CLOSED_9PM"
) {
  const now = new Date();

  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      user: true,
      questions: {
        orderBy: { orderIndex: "asc" },
        include: { question: true },
      },
    },
  });

  if (!attempt) {
    throw new Error("Attempt not found");
  }

  if (attempt.status !== "IN_PROGRESS") {
    return attempt;
  }

  const quizModule = attempt.module;
  const scoreResult = calculateQuizScore(
    attempt.questions.map((aq) => ({
      selectedOption: aq.selectedOption,
      correctOption: aq.question.correctOption,
      unitNumber: aq.question.unitNumber,
      unitName: aq.question.unitName,
    })),
    quizModule
  );

  const nextStatus =
    reason === "USER_SUBMIT" ? "SUBMITTED" : "AUTO_SUBMITTED";

  const claim = await prisma.quizAttempt.updateMany({
    where: { id: attemptId, status: "IN_PROGRESS" },
    data: {
      status: nextStatus,
      submittedAt: now,
      submitReason: reason,
      correctCount: scoreResult.correctCount,
      wrongCount: scoreResult.wrongCount,
      unansweredCount: scoreResult.unansweredCount,
      score: scoreResult.score,
      passed: scoreResult.passed,
    },
  });

  if (claim.count === 0) {
    return prisma.quizAttempt.findUniqueOrThrow({
      where: { id: attemptId },
      include: { user: true },
    });
  }

  const correctIds = attempt.questions
    .filter(
      (aq) =>
        aq.selectedOption !== null &&
        aq.selectedOption === aq.question.correctOption
    )
    .map((aq) => aq.id);
  const wrongIds = attempt.questions
    .filter(
      (aq) =>
        aq.selectedOption !== null &&
        aq.selectedOption !== aq.question.correctOption
    )
    .map((aq) => aq.id);

  if (correctIds.length > 0) {
    await prisma.attemptQuestion.updateMany({
      where: { id: { in: correctIds } },
      data: { isCorrect: true },
    });
  }
  if (wrongIds.length > 0) {
    await prisma.attemptQuestion.updateMany({
      where: { id: { in: wrongIds } },
      data: { isCorrect: false },
    });
  }

  try {
    await sendQuizResultEmail({
      quizModule,
      toEmail: attempt.user.email,
      candidateName: attempt.user.name || attempt.user.email,
      examDate: attempt.examDate,
      startedAt: attempt.startedAt,
      submittedAt: now,
      submitReason: reason,
      scoreResult,
      reviews: attempt.questions.map((aq, index) => ({
        orderNumber: index + 1,
        unitNumber: aq.question.unitNumber,
        unitName: aq.question.unitName,
        isSharedQuestion: aq.isSharedQuestion,
        questionText: aq.question.questionText,
        optionA: aq.question.optionA,
        optionB: aq.question.optionB,
        optionC: aq.question.optionC,
        optionD: aq.question.optionD,
        selectedOption: aq.selectedOption,
        correctOption: aq.question.correctOption,
        explanation: aq.question.explanation,
      })),
    });

    await prisma.quizAttempt.update({
      where: { id: attemptId },
      data: { emailSentAt: new Date(), emailError: null },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send result email";
    console.error("[Mailer] Failed to send quiz result:", message);
    await prisma.quizAttempt.update({
      where: { id: attemptId },
      data: { emailError: message.slice(0, 500) },
    });
  }

  return prisma.quizAttempt.findUniqueOrThrow({
    where: { id: attemptId },
    include: { user: true },
  });
}

export async function retryResultEmail(attemptId: string, userId: string) {
  const attempt = await prisma.quizAttempt.findFirst({
    where: { id: attemptId, userId },
    include: {
      user: true,
      questions: {
        orderBy: { orderIndex: "asc" },
        include: { question: true },
      },
    },
  });

  if (!attempt || attempt.status === "IN_PROGRESS") {
    throw new Error("Submitted attempt not found");
  }

  if (attempt.emailSentAt) {
    return { alreadySent: true, emailSentAt: attempt.emailSentAt };
  }

  const scoreResult = calculateQuizScore(
    attempt.questions.map((aq) => ({
      selectedOption: aq.selectedOption,
      correctOption: aq.question.correctOption,
      unitNumber: aq.question.unitNumber,
      unitName: aq.question.unitName,
    })),
    attempt.module
  );

  await sendQuizResultEmail({
    quizModule: attempt.module,
    toEmail: attempt.user.email,
    candidateName: attempt.user.name || attempt.user.email,
    examDate: attempt.examDate,
    startedAt: attempt.startedAt,
    submittedAt: attempt.submittedAt ?? new Date(),
    submitReason: attempt.submitReason ?? "USER_SUBMIT",
    scoreResult,
    reviews: attempt.questions.map((aq, index) => ({
      orderNumber: index + 1,
      unitNumber: aq.question.unitNumber,
      unitName: aq.question.unitName,
      isSharedQuestion: aq.isSharedQuestion,
      questionText: aq.question.questionText,
      optionA: aq.question.optionA,
      optionB: aq.question.optionB,
      optionC: aq.question.optionC,
      optionD: aq.question.optionD,
      selectedOption: aq.selectedOption,
      correctOption: aq.question.correctOption,
      explanation: aq.question.explanation,
    })),
  });

  const updated = await prisma.quizAttempt.update({
    where: { id: attempt.id },
    data: { emailSentAt: new Date(), emailError: null },
  });

  return { alreadySent: false, emailSentAt: updated.emailSentAt };
}

export async function finalizeExpiredAttempts(userId?: string) {
  const now = new Date();
  const expired = await prisma.quizAttempt.findMany({
    where: {
      status: "IN_PROGRESS",
      deadlineAt: { lte: now },
      ...(userId ? { userId } : {}),
    },
    select: { id: true, startedAt: true, deadlineAt: true },
  });

  for (const item of expired) {
    await finalizeAttemptAndSendEmail(item.id, "TIME_EXPIRED_45M");
  }

  return expired.length;
}

export function buildSubmittedSummary(attempt: {
  id: string;
  module: QuizModuleId;
  examDate: string;
  startedAt: Date;
  submittedAt: Date | null;
  submitReason: string | null;
  unansweredCount: number;
  emailSentAt: Date | null;
  emailError: string | null;
  user: { email: string };
}): SubmittedQuizPayload {
  const config = getModuleConfig(attempt.module);
  return {
    kind: "ALREADY_SUBMITTED",
    module: attempt.module,
    attemptId: attempt.id,
    examDate: attempt.examDate,
    startedAtIso: attempt.startedAt.toISOString(),
    submittedAtIso: (attempt.submittedAt ?? new Date()).toISOString(),
    submitReason: attempt.submitReason ?? "USER_SUBMIT",
    answeredCount: config.totalQuestions - attempt.unansweredCount,
    totalQuestions: config.totalQuestions,
    emailAddress: attempt.user.email,
    emailSent: Boolean(attempt.emailSentAt),
    emailError: attempt.emailError,
  };
}

export async function startOrResumeAttempt(
  userId: string,
  quizModule: QuizModuleId = "AHW_4TH",
  windowState: ExamWindowState = getExamWindowState()
): Promise<ActiveQuizPayload | SubmittedQuizPayload> {
  await finalizeExpiredAttempts(userId);

  if (!windowState.isOpen) {
    throw new Error("PORTAL_CLOSED");
  }

  const config = getModuleConfig(quizModule);

  const existing = await prisma.quizAttempt.findFirst({
    where: {
      userId,
      module: quizModule,
      status: "IN_PROGRESS",
    },
    orderBy: { startedAt: "desc" },
    include: {
      user: true,
      questions: {
        orderBy: { orderIndex: "asc" },
        include: { question: true },
      },
    },
  });

  if (existing) {
    return {
      kind: "IN_PROGRESS",
      module: quizModule,
      attemptId: existing.id,
      examDate: existing.examDate,
      startedAtIso: existing.startedAt.toISOString(),
      deadlineAtIso: existing.deadlineAt.toISOString(),
      windowCloseAtIso: windowState.windowCloseAtIso,
      questions: existing.questions.map((aq, index) => ({
        attemptQuestionId: aq.id,
        orderNumber: index + 1,
        unitNumber: aq.question.unitNumber,
        unitName: aq.question.unitName,
        topic: aq.question.topic,
        questionText: aq.question.questionText,
        optionA: aq.question.optionA,
        optionB: aq.question.optionB,
        optionC: aq.question.optionC,
        optionD: aq.question.optionD,
        selectedOption: aq.selectedOption,
      })),
    };
  }

  const dailyWindow = await ensureDailySharedWindow(
    windowState.examDate,
    quizModule
  );
  const sharedQuestions = dailyWindow.sharedQuestions.slice(
    0,
    config.sharedQuestionsCount
  );

  const uniqueMcqs = await generateUniqueCandidateQuestions(
    windowState.examDate,
    sharedQuestions.map((q) => q.questionText),
    quizModule
  );

  const now = new Date();
  const deadlineAt = computeAttemptDeadline(now);

  const createdAttempt = await prisma.$transaction(
    async (tx) => {
      const createdUnique = await tx.question.createManyAndReturn({
        data: uniqueMcqs.slice(0, config.uniqueQuestionsCount).map((uq) => ({
          dailyWindowId: dailyWindow.id,
          module: quizModule,
          isShared: false,
          unitNumber: uq.unitNumber,
          unitName: uq.unitName,
          topic: uq.topic,
          questionText: uq.questionText,
          optionA: uq.optionA,
          optionB: uq.optionB,
          optionC: uq.optionC,
          optionD: uq.optionD,
          correctOption: uq.correctOption,
          explanation: uq.explanation,
          source: uq.source,
        })),
      });

      const allPool = [
        ...sharedQuestions.map((q) => ({ question: q, isShared: true })),
        ...createdUnique.map((q) => ({ question: q, isShared: false })),
      ];
      // For HA_5TH keep Part I (Units 1-2, Nepali) as Q1-Q20 and Part II (Units 3-17, English) as Q21-Q50.
      // For other part-split modules, order Part/Group 1 questions first, then Part/Group 2, shuffling within each group.
      const combined =
        quizModule === "HA_5TH"
          ? [
              ...shuffleArray(allPool.filter((i) => i.question.unitNumber <= 2)),
              ...shuffleArray(allPool.filter((i) => i.question.unitNumber >= 3)),
            ]
          : config.hasPartSplit
            ? [
                ...shuffleArray(
                  allPool.filter(
                    (i) =>
                      getUnitByNumber(i.question.unitNumber, quizModule)
                        .partGroup === 1
                  )
                ),
                ...shuffleArray(
                  allPool.filter(
                    (i) =>
                      getUnitByNumber(i.question.unitNumber, quizModule)
                        .partGroup !== 1
                  )
                ),
              ]
            : shuffleArray(allPool);

      const attempt = await tx.quizAttempt.create({
        data: {
          userId,
          dailyWindowId: dailyWindow.id,
          examDate: windowState.examDate,
          module: quizModule,
          status: "IN_PROGRESS",
          startedAt: now,
          deadlineAt,
        },
      });

      await tx.attemptQuestion.createMany({
        data: combined.map((item, idx) => ({
          attemptId: attempt.id,
          questionId: item.question.id,
          orderIndex: idx,
          isSharedQuestion: item.isShared,
        })),
      });

      return tx.quizAttempt.findUniqueOrThrow({
        where: { id: attempt.id },
        include: {
          questions: {
            orderBy: { orderIndex: "asc" },
            include: { question: true },
          },
        },
      });
    },
    { maxWait: 10_000, timeout: 25_000 }
  );

  return {
    kind: "IN_PROGRESS",
    module: quizModule,
    attemptId: createdAttempt.id,
    examDate: createdAttempt.examDate,
    startedAtIso: createdAttempt.startedAt.toISOString(),
    deadlineAtIso: createdAttempt.deadlineAt.toISOString(),
    windowCloseAtIso: windowState.windowCloseAtIso,
    questions: createdAttempt.questions.map((aq, index) => ({
      attemptQuestionId: aq.id,
      orderNumber: index + 1,
      unitNumber: aq.question.unitNumber,
      unitName: aq.question.unitName,
      topic: aq.question.topic,
      questionText: aq.question.questionText,
      optionA: aq.question.optionA,
      optionB: aq.question.optionB,
      optionC: aq.question.optionC,
      optionD: aq.question.optionD,
      selectedOption: aq.selectedOption,
    })),
  };
}
