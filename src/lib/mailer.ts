import nodemailer from "nodemailer";
import { getModuleConfig, type QuizModuleId } from "./syllabus";
import type { OptionKey, ScoreResult } from "./scoring";
import { formatNptDateTime } from "./time-window";

export interface EmailQuestionReview {
  orderNumber: number;
  unitNumber: number;
  unitName: string;
  isSharedQuestion: boolean;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  selectedOption: OptionKey | null;
  correctOption: OptionKey;
  explanation: string;
}

export interface SendResultEmailParams {
  quizModule: QuizModuleId;
  toEmail: string;
  candidateName: string;
  examDate: string;
  startedAt: Date;
  submittedAt: Date;
  submitReason: string;
  scoreResult: ScoreResult;
  reviews: EmailQuestionReview[];
}

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatSubmitReason(reason: string): string {
  switch (reason) {
    case "USER_SUBMIT":
      return "Submitted manually by candidate";
    case "TIME_EXPIRED_45M":
      return "Auto-submitted (45-minute limit reached)";
    case "PORTAL_CLOSED_9PM":
      return "Auto-submitted (9:00 PM NPT portal closing)";
    default:
      return reason;
  }
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const secure = process.env.SMTP_SECURE === "true" || port === 465;

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP configuration missing (SMTP_HOST, SMTP_USER, SMTP_PASS required)"
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 8000,
    auth: {
      user,
      pass,
    },
  });
}

export async function sendQuizResultEmail(
  params: SendResultEmailParams
): Promise<void> {
  const from =
    process.env.SMTP_FROM?.trim() ||
    `Loksewa Quiz Portal <${process.env.SMTP_USER}>`;

  const config = getModuleConfig(params.quizModule);
  const { scoreResult } = params;
  const hasNegative = config.negativeMarkPerWrong > 0;
  const passBadgeColor = scoreResult.passed ? "#15803d" : "#b91c1c";
  const passBadgeBg = scoreResult.passed ? "#dcfce7" : "#fee2e2";
  const passLabel = scoreResult.passed
    ? `PASSED (≥ ${scoreResult.passMarks})`
    : `BELOW PASS MARK (< ${scoreResult.passMarks})`;

  const unitRowsHtml = scoreResult.unitBreakdown
    .map(
      (u) => `
      <tr>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;">Unit ${u.unitNumber}: ${escapeHtml(u.unitName)}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">${u.total}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;color:#15803d;">${u.correct}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;color:#b91c1c;">${u.wrong}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;color:#6b7280;">${u.unanswered}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;font-weight:600;">${u.marks.toFixed(1)}</td>
      </tr>`
    )
    .join("");

  const reviewRowsHtml = params.reviews
    .map((q) => {
      const isCorrect = q.selectedOption === q.correctOption;
      const statusText = !q.selectedOption
        ? "Skipped (0)"
        : isCorrect
          ? "Correct (+2.0)"
          : hasNegative
            ? `Wrong (-${config.negativeMarkPerWrong.toFixed(1)})`
            : "Wrong (0)";
      const statusColor = !q.selectedOption
        ? "#6b7280"
        : isCorrect
          ? "#15803d"
          : "#b91c1c";

      const optionsMap: Record<OptionKey, string> = {
        A: q.optionA,
        B: q.optionB,
        C: q.optionC,
        D: q.optionD,
      };

      const yourText = q.selectedOption
        ? `${q.selectedOption}) ${optionsMap[q.selectedOption]}`
        : "Not answered";
      const correctText = `${q.correctOption}) ${optionsMap[q.correctOption]}`;

      return `
      <div style="margin-bottom:14px;padding:12px 14px;border:1px solid #e5e7eb;border-radius:8px;background:#ffffff;">
        <div style="display:flex;justify-content:space-between;font-size:12px;color:#4b5563;margin-bottom:6px;">
          <span><strong>Q${q.orderNumber}.</strong> Unit ${q.unitNumber}</span>
          <span style="font-weight:700;color:${statusColor};margin-left:12px;">${statusText}</span>
        </div>
        <div style="font-size:14px;font-weight:600;color:#111827;margin-bottom:8px;">${escapeHtml(q.questionText)}</div>
        <div style="font-size:13px;color:#374151;margin-bottom:4px;"><strong>Your answer:</strong> ${escapeHtml(yourText)}</div>
        <div style="font-size:13px;color:#15803d;margin-bottom:6px;"><strong>Correct answer:</strong> ${escapeHtml(correctText)}</div>
        <div style="font-size:12px;color:#4b5563;background:#f9fafb;padding:8px;border-radius:6px;"><strong>Explanation:</strong> ${escapeHtml(q.explanation)}</div>
      </div>`;
    })
    .join("");

  const html = `
  <!DOCTYPE html>
  <html>
    <body style="font-family:Arial,Helvetica,sans-serif;background:#f3f4f6;margin:0;padding:24px;color:#111827;">
      <div style="max-width:720px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
        <div style="background:#0f172a;color:#ffffff;padding:20px 24px;">
          <div style="font-size:12px;letter-spacing:0.06em;text-transform:uppercase;color:#94a3b8;">${escapeHtml(config.commission)}</div>
          <h1 style="margin:6px 0 4px;font-size:20px;">${escapeHtml(config.service)}</h1>
          <div style="font-size:13px;color:#cbd5e1;">${escapeHtml(config.paper)} — Official Quiz Result</div>
        </div>

        <div style="padding:24px;">
          <p style="margin-top:0;font-size:15px;">Hello <strong>${escapeHtml(params.candidateName || params.toEmail)}</strong>,</p>
          <p style="font-size:14px;color:#4b5563;line-height:1.5;">
            Thank you for completing today's ${escapeHtml(config.shortLabel)} examination. Below is your official scorecard and full answer key breakdown.
          </p>

          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:18px;margin:18px 0;">
            <div style="font-size:13px;color:#475569;margin-bottom:6px;">Final Score (${hasNegative ? "with 20% negative marking; 0 for skipped" : "No negative marking"})</div>
            <div style="font-size:32px;font-weight:800;color:#0f172a;">
              ${scoreResult.score.toFixed(1)} <span style="font-size:16px;font-weight:500;color:#64748b;">/ ${scoreResult.fullMarks}</span>
            </div>
            <div style="margin-top:8px;">
              <span style="display:inline-block;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:${passBadgeBg};color:${passBadgeColor};">
                ${passLabel}
              </span>
            </div>

            <table style="width:100%;border-collapse:collapse;margin-top:16px;font-size:13px;">
              <tr>
                <td style="padding:4px 0;color:#475569;">Correct (+2.0 each):</td>
                <td style="padding:4px 0;text-align:right;font-weight:700;color:#15803d;">${scoreResult.correctCount} (+${scoreResult.positiveMarks.toFixed(1)})</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">${hasNegative ? `Wrong (-${config.negativeMarkPerWrong.toFixed(1)} each):` : "Wrong (0 deduction):"}</td>
                <td style="padding:4px 0;text-align:right;font-weight:700;color:#b91c1c;">${scoreResult.wrongCount} (${hasNegative ? `-${scoreResult.negativeDeduction.toFixed(1)}` : "0.0"})</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">Unanswered (0):</td>
                <td style="padding:4px 0;text-align:right;font-weight:700;color:#64748b;">${scoreResult.unansweredCount}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">Exam Date (NPT):</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(params.examDate)}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">Started:</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(formatNptDateTime(params.startedAt))}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">Submitted:</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(formatNptDateTime(params.submittedAt))}</td>
              </tr>
              <tr>
                <td style="padding:4px 0;color:#475569;">Submission Mode:</td>
                <td style="padding:4px 0;text-align:right;">${escapeHtml(formatSubmitReason(params.submitReason))}</td>
              </tr>
            </table>
          </div>

          <h2 style="font-size:16px;margin:22px 0 10px;">Unit-wise Performance</h2>
          <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #e5e7eb;">
            <thead>
              <tr style="background:#f8fafc;text-align:left;">
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;">Unit</th>
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">Qs</th>
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">Right</th>
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">Wrong</th>
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:center;">Skip</th>
                <th style="padding:8px 10px;border-bottom:1px solid #e5e7eb;text-align:right;">Marks</th>
              </tr>
            </thead>
            <tbody>
              ${unitRowsHtml}
            </tbody>
          </table>

          <h2 style="font-size:16px;margin:26px 0 12px;">Detailed Answer Key &amp; Explanations (${params.reviews.length} Questions)</h2>
          ${reviewRowsHtml}
        </div>
      </div>
    </body>
  </html>`;

  const text = [
    `${config.commission} - ${config.service}`,
    `Official Result for ${params.candidateName || params.toEmail} (${params.examDate} NPT)`,
    `Final Score: ${scoreResult.score.toFixed(1)} / ${scoreResult.fullMarks} (${passLabel})`,
    `Correct: ${scoreResult.correctCount} (+${scoreResult.positiveMarks.toFixed(1)})`,
    `Wrong: ${scoreResult.wrongCount} (${hasNegative ? `-${scoreResult.negativeDeduction.toFixed(1)}` : "0.0 deduction"})`,
    `Unanswered: ${scoreResult.unansweredCount}`,
    `Submission: ${formatSubmitReason(params.submitReason)}`,
    "",
    "--- Question Review ---",
    ...params.reviews.map(
      (q) =>
        `Q${q.orderNumber} [Unit ${q.unitNumber}]: ${q.questionText}\nYour Answer: ${q.selectedOption ?? "Skipped"} | Correct: ${q.correctOption}\nExplanation: ${q.explanation}\n`
    ),
  ].join("\n");

  const subject = `Loksewa ${config.shortLabel} Result (${params.examDate}) — Score: ${scoreResult.score.toFixed(1)}/${scoreResult.fullMarks}`;
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL?.trim();
  const resendApiKey = process.env.RESEND_API_KEY?.trim();

  if (webhookUrl) {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: process.env.EMAIL_WEBHOOK_SECRET?.trim() || undefined,
        to: params.toEmail,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Email webhook failed (${res.status}): ${errBody.slice(0, 200)}`);
    }
    return;
  }

  if (resendApiKey) {
    const resendFrom =
      process.env.RESEND_FROM?.trim() || "onboarding@resend.dev";
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: resendFrom,
        to: [params.toEmail],
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(12_000),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Resend API error (${res.status}): ${errBody.slice(0, 200)}`);
    }
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from,
    to: params.toEmail,
    subject,
    text,
    html,
  });
}
