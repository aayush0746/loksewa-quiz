import { ImageResponse } from "next/og";

export const alt =
  "Loksewa Quiz Portal — Gandaki Province 4th Level AHW & 5th Level HA First Paper Mock Exam";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "56px 64px",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 55%, #1d4ed8 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(59, 130, 246, 0.22)",
              border: "1px solid rgba(147, 197, 253, 0.4)",
              color: "#bfdbfe",
              padding: "10px 20px",
              borderRadius: "9999px",
              fontSize: "22px",
              fontWeight: 600,
            }}
          >
            Gandaki Province · Health Inspection Group
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              background: "rgba(16, 185, 129, 0.2)",
              border: "1px solid rgba(110, 231, 183, 0.45)",
              color: "#a7f3d0",
              padding: "10px 20px",
              borderRadius: "9999px",
              fontSize: "20px",
              fontWeight: 700,
            }}
          >
            OPEN 24/7
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div
            style={{
              fontSize: "60px",
              fontWeight: 800,
              lineHeight: 1.12,
              letterSpacing: "-0.02em",
              color: "#ffffff",
            }}
          >
            Loksewa First Paper Quiz Portal
          </div>
          <div
            style={{
              fontSize: "30px",
              lineHeight: 1.4,
              color: "#cbd5e1",
              maxWidth: "960px",
            }}
          >
            Online syllabus-aligned mock exams for 4th Level AHW &amp; 5th Level
            Health Assistant (HA) with instant Gmail scorecards.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            gap: "20px",
          }}
        >
          {[
            "AHW 4th Level · 50 MCQs",
            "HA 5th Level · Nepali + English",
            "45 Min Timed · Auto-Submit",
          ].map((pill) => (
            <div
              key={pill}
              style={{
                display: "flex",
                background: "rgba(255, 255, 255, 0.1)",
                border: "1px solid rgba(255, 255, 255, 0.2)",
                padding: "14px 22px",
                borderRadius: "14px",
                fontSize: "22px",
                fontWeight: 600,
                color: "#f1f5f9",
              }}
            >
              {pill}
            </div>
          ))}
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
