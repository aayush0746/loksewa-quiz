import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getExamWindowState } from "@/lib/time-window";
import { startOrResumeAttempt } from "@/lib/quiz-service";
import { parseQuizModule } from "@/lib/syllabus";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Please sign in with Google first." },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      module?: string;
    };
    const quizModule = parseQuizModule(body.module);

    const windowState = getExamWindowState();
    if (!windowState.isOpen) {
      return NextResponse.json(
        {
          error:
            "The exam portal is currently closed. It opens daily from 6:00 PM to 9:00 PM NPT.",
          window: windowState,
        },
        { status: 403 }
      );
    }

    const payload = await startOrResumeAttempt(
      session.user.id,
      quizModule,
      windowState
    );
    return NextResponse.json({
      module: quizModule,
      window: windowState,
      payload,
    });
  } catch (err) {
    if (err instanceof Error && err.message === "PORTAL_CLOSED") {
      return NextResponse.json(
        { error: "The exam portal is closed outside 6:00 PM – 9:00 PM NPT." },
        { status: 403 }
      );
    }
    console.error("[POST /api/quiz/start]", err);
    return NextResponse.json(
      { error: "Failed to initialize exam questions. Please try again." },
      { status: 500 }
    );
  }
}
