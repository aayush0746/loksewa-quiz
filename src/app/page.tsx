import { getExamWindowState } from "@/lib/time-window";
import { QuizPortal } from "@/components/QuizPortal";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const initialWindow = getExamWindowState();
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: "Loksewa Quiz Portal",
        description:
          "Gandaki Province Public Service Commission Health Inspection Group First Paper online mock exam portal for 4th Level AHW and 5th Level Health Assistant (HA).",
        inLanguage: ["en", "ne"],
      },
      {
        "@type": "WebApplication",
        "@id": `${siteUrl}/#webapp`,
        url: siteUrl,
        name: "Loksewa First Paper Quiz Portal — Gandaki Province",
        applicationCategory: "EducationalApplication",
        operatingSystem: "All",
        isAccessibleForFree: true,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "NPR",
        },
        featureList: [
          "Gandaki Province 4th Level AHW First Paper (50 MCQs, 10 units, no negative marking)",
          "Gandaki Province 5th Level HA First Paper (50 MCQs: Nepali General Awareness & Public Management + English Job-Based Knowledge, 20% negative marking)",
          "24/7 online access with 45-minute auto-submit timer",
          "Detailed scorecard and question explanations emailed directly to signed-in Google account",
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${siteUrl}/#faq`,
        mainEntity: [
          {
            "@type": "Question",
            name: "Which exams are covered on the Loksewa Quiz Portal?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "The portal covers Gandaki Province Public Service Commission (PPSC) Health Inspection Group First Paper mock exams for both 4th Level AHW (Auxiliary Health Worker) and 5th Level HA (Health Assistant).",
            },
          },
          {
            "@type": "Question",
            name: "What is the language format for 5th Level Health Assistant (HA) questions?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Per the official Gandaki Province 5th Level syllabus, Part I Section A (General Awareness, 10 questions) and Section B (Public Management, 10 questions) are presented in Nepali, while Part II (Job-Based Knowledge, 30 questions) is presented in English.",
            },
          },
          {
            "@type": "Question",
            name: "Is there negative marking and how do I receive my score?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "4th Level AHW has no negative marking. 5th Level HA applies a 20% negative marking deduction (-0.4 marks) per wrong answer and 0 for unanswered questions. After submitting (or 45-minute auto-submit), your complete scorecard and explanations are emailed directly to your signed-in Gmail address.",
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <QuizPortal initialWindow={initialWindow} />
    </>
  );
}
