import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  buildSubmittedSummary,
  finalizeAttemptAndSendEmail,
} from "@/lib/quiz-service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json().catch(() => ({}))) as {
      attemptId?: string;
      reason?: string;
    };

    if (!body.attemptId) {
      return NextResponse.json(
        { error: "Missing attemptId" },
        { status: 400 }
      );
    }

    const attempt = await prisma.quizAttempt.findFirst({
      where: { id: body.attemptId, userId: session.user.id },
      include: { user: { select: { email: true } } },
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status !== "IN_PROGRESS") {
      return NextResponse.json({
        submitted: buildSubmittedSummary(attempt),
      });
    }

    const now = new Date();
    const fortyFiveMinsMs = attempt.startedAt.getTime() + 45 * 60 * 1000;
    let reason: "USER_SUBMIT" | "TIME_EXPIRED_45M" | "PORTAL_CLOSED_9PM" =
      "USER_SUBMIT";

    if (now.getTime() >= attempt.deadlineAt.getTime()) {
      reason =
        attempt.deadlineAt.getTime() < fortyFiveMinsMs
          ? "PORTAL_CLOSED_9PM"
          : "TIME_EXPIRED_45M";
    } else if (body.reason === "PORTAL_CLOSED_9PM") {
      reason = "PORTAL_CLOSED_9PM";
    } else if (body.reason === "TIME_EXPIRED_45M") {
      reason = "TIME_EXPIRED_45M";
    }

    const finalized = await finalizeAttemptAndSendEmail(attempt.id, reason);

    // IMPORTANT: Never return numeric score or pass/fail in the HTTP response!
    return NextResponse.json({
      submitted: buildSubmittedSummary(finalized),
    });
  } catch (err) {
    console.error("[POST /api/quiz/submit]", err);
    return NextResponse.json(
      { error: "Failed to submit quiz" },
      { status: 500 }
    );
  }
}
