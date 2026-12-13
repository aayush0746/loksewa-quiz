import type { Metadata } from "next";
import { ModuleLandingPage } from "@/components/ModuleLandingPage";

const title = "Gandaki Loksewa AHW 4th Level Quiz & Syllabus (First Paper)";
const description =
  "Practice Gandaki Province Loksewa 4th Level AHW First Paper mock exam online 24/7. 50 MCQs across all 10 units (Anatomy, Community Health, First Aid, VBDs, MCH, Nutrition, Essential Drugs), 100 marks, 45 minutes, no negative marking.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "gandaki loksewa ahw quiz",
    "gandaki ahw 4th level mock test",
    "ahw first paper mcq nepal",
    "gandaki loksewa quiz 4th level",
    "गण्डकी प्रदेश अहेव चौथो तह क्विज",
  ],
  alternates: {
    canonical: "/ahw-4th-level",
  },
  openGraph: {
    title,
    description,
    url: "/ahw-4th-level",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function Ahw4thLevelPage() {
  return <ModuleLandingPage moduleId="AHW_4TH" slug="ahw-4th-level" />;
}
