import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getExamWindowState } from "@/lib/time-window";
import { prisma } from "@/lib/prisma";
import { parseQuizModule } from "@/lib/syllabus";
import {
  buildSubmittedSummary,
  finalizeExpiredAttempts,
  type ActiveQuizPayload,
} from "@/lib/quiz-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const quizModule = parseQuizModule(req.nextUrl.searchParams.get("module"));
    const windowState = getExamWindowState();
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json({
        module: quizModule,
        window: windowState,
        authenticated: false,
        attemptState: null,
      });
    }

    await finalizeExpiredAttempts(session.user.id);

    const attempt = await prisma.quizAttempt.findUnique({
      where: {
        userId_examDate_module: {
          userId: session.user.id,
          examDate: windowState.examDate,
          module: quizModule,
        },
      },
      include: {
        user: { select: { email: true } },
        questions: {
          orderBy: { orderIndex: "asc" },
          include: { question: true },
        },
      },
    });

    if (!attempt) {
      return NextResponse.json({
        module: quizModule,
        window: windowState,
        authenticated: true,
        attemptState: { kind: "NOT_STARTED" as const },
      });
    }

    if (attempt.status === "IN_PROGRESS") {
      const activeQuiz: ActiveQuizPayload = {
        kind: "IN_PROGRESS",
        module: attempt.module,
        attemptId: attempt.id,
        examDate: attempt.examDate,
        startedAtIso: attempt.startedAt.toISOString(),
        deadlineAtIso: attempt.deadlineAt.toISOString(),
        windowCloseAtIso: windowState.windowCloseAtIso,
        questions: attempt.questions.map((aq, index) => ({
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

      return NextResponse.json({
        module: quizModule,
        window: windowState,
        authenticated: true,
        attemptState: activeQuiz,
      });
    }

    return NextResponse.json({
      module: quizModule,
      window: windowState,
      authenticated: true,
      attemptState: buildSubmittedSummary(attempt),
    });
  } catch (err) {
    console.error("[GET /api/quiz/status]", err);
    return NextResponse.json(
      { error: "Unable to check quiz status" },
      { status: 500 }
    );
  }
}
