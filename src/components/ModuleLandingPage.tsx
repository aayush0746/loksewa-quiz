import Link from "next/link";
import { BookOpen, ArrowRight, CheckCircle2, ArrowLeft } from "lucide-react";
import { getModuleConfig, type QuizModuleId } from "@/lib/syllabus";
import { getSiteUrl } from "@/lib/site-url";

interface ModuleLandingPageProps {
  moduleId: QuizModuleId;
  slug: string;
}

export function ModuleLandingPage({ moduleId, slug }: ModuleLandingPageProps) {
  const config = getModuleConfig(moduleId);
  const otherModuleId: QuizModuleId =
    moduleId === "AHW_4TH" ? "HA_5TH" : "AHW_4TH";
  const otherConfig = getModuleConfig(otherModuleId);
  const otherSlug = otherModuleId === "AHW_4TH" ? "ahw-4th-level" : "ha-5th-level";

  const siteUrl = getSiteUrl();
  const pageUrl = `${siteUrl}/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Gandaki Loksewa Quiz",
            item: siteUrl,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: `${config.badgeLabel} Quiz & Syllabus`,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "Quiz",
        name: `Gandaki Loksewa Quiz — ${config.badgeLabel} First Paper`,
        description: `${config.commissionNp} (${config.service}). ${config.description}.`,
        url: pageUrl,
        educationalAlignment: {
          "@type": "AlignmentObject",
          alignmentType: "educationalSubject",
          targetName: config.service,
        },
        inLanguage: moduleId === "HA_5TH" ? ["ne", "en"] : ["en"],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Gandaki Loksewa Quiz Portal
          </Link>
          <div className="flex items-center gap-2 text-xs">
            <Link
              href={`/${otherSlug}`}
              className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-medium text-slate-700"
            >
              Switch to {otherConfig.shortLabel}
            </Link>
            <Link
              href={`/?module=${config.id}`}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              Start Quiz
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-8">
        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="text-xs font-semibold uppercase tracking-wider text-blue-700 bg-blue-50 inline-block px-2.5 py-1 rounded mb-3">
            {config.commissionNp} · {config.commission}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3">
            Gandaki Loksewa Quiz — {config.badgeLabel} First Paper Mock Exam
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
            Free 24/7 online practice test for{" "}
            <strong>{config.service}</strong> ({config.serviceNp}).{" "}
            {config.paper}. Complete all {config.totalQuestions} questions within{" "}
            {config.durationMinutes} minutes and receive your full marksheet and
            answer explanations directly in your Gmail inbox.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 text-sm">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Total Questions</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {config.totalQuestions} MCQs ({config.sharedQuestionsCount} Shared
                + {config.uniqueQuestionsCount} Unique)
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Marks &amp; Pass Mark</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {config.fullMarks} Full / {config.passMarks} Pass (
                {config.marksPerQuestion} pts each)
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Negative Marking</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {config.negativeMarkPerWrong > 0
                  ? `20% (-${config.negativeMarkPerWrong.toFixed(1)} per wrong)`
                  : "None (0 deduction)"}
              </div>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <div className="text-xs text-slate-500">Language Medium</div>
              <div className="font-bold text-slate-900 mt-0.5">
                {moduleId === "HA_5TH"
                  ? "Nepali (Part I) + English (Part II)"
                  : "English (Health Inspection)"}
              </div>
            </div>
          </div>

          <Link
            href={`/?module=${config.id}`}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm sm:text-base px-6 py-3 rounded-lg transition"
          >
            Take {config.shortLabel} Mock Quiz Now
            <ArrowRight className="w-4 h-4" />
          </Link>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-xs">
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="w-5 h-5 text-blue-700" />
            <h2 className="text-xl font-bold text-slate-900">
              Complete Syllabus &amp; Question Distribution ({config.units.length}{" "}
              Units)
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {config.units.map((unit) => (
              <article
                key={unit.unitNumber}
                className="p-4 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Unit {unit.unitNumber}: {unit.title}
                  </h3>
                  <span className="shrink-0 text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded">
                    {unit.sharedQuota + unit.uniqueQuota} Qs
                  </span>
                </div>
                <p className="text-xs text-slate-500 mb-2">
                  {unit.sharedQuota} daily shared + {unit.uniqueQuota} unique
                  questions
                </p>
                <ul className="text-xs text-slate-700 space-y-1">
                  {unit.topics.map((topic, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{topic}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
