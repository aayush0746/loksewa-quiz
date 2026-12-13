import { NextRequest, NextResponse } from "next/server";
import { finalizeExpiredAttempts } from "@/lib/quiz-service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET?.trim();
  if (secret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const finalizedCount = await finalizeExpiredAttempts();
    return NextResponse.json({ ok: true, finalizedCount });
  } catch (err) {
    console.error("[POST /api/cron/finalize-expired]", err);
    return NextResponse.json(
      { error: "Failed to finalize expired attempts" },
      { status: 500 }
    );
  }
}
