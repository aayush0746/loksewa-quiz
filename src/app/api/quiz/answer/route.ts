import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildSubmittedSummary,
  finalizeAttemptAndSendEmail,
} from "@/lib/quiz-service";
import type { OptionKey } from "@/lib/scoring";

export const dynamic = "force-dynamic";

const VALID_CHOICES = new Set<OptionKey>(["A", "B", "C", "D"]);

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      attemptId?: string;
      attemptQuestionId?: string;
      selectedOption?: OptionKey | null;
    };

    if (!body.attemptId || !body.attemptQuestionId) {
      return NextResponse.json(
        { error: "Missing attemptId or attemptQuestionId" },
        { status: 400 }
      );
    }

    const choice = body.selectedOption ?? null;
    if (choice !== null && !VALID_CHOICES.has(choice)) {
      return NextResponse.json(
        { error: "Invalid option selection" },
        { status: 400 }
      );
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: body.attemptId,
        userId: session.user.id,
      },
      include: { user: { select: { email: true } } },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json(
        {
          error: "This attempt has already been submitted.",
          submitted: buildSubmittedSummary(attempt),
        },
        { status: 409 }
      );
    }

    const now = new Date();
    if (now.getTime() >= attempt.deadlineAt.getTime()) {
      const fortyFiveMinsMs = attempt.startedAt.getTime() + 45 * 60 * 1000;
      const reason =
        attempt.deadlineAt.getTime() < fortyFiveMinsMs
          ? "PORTAL_CLOSED_9PM"
          : "TIME_EXPIRED_45M";
      const finalized = await finalizeAttemptAndSendEmail(attempt.id, reason);
      return NextResponse.json(
        {
          error: "Exam time has ended and your quiz was auto-submitted.",
          submitted: buildSubmittedSummary(finalized),
        },
        { status: 409 }
      );
    }

    const updated = await prisma.attemptQuestion.updateMany({
      where: {
        id: body.attemptQuestionId,
        attemptId: attempt.id,
      },
      data: {
        selectedOption: choice,
        answeredAt: choice ? now : null,
      },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { error: "Question not found in this attempt" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, savedAtIso: now.toISOString() });
  } catch (err) {
    console.error("[PATCH /api/quiz/answer]", err);
    return NextResponse.json(
      { error: "Failed to save answer" },
      { status: 500 }
    );
  }
}
