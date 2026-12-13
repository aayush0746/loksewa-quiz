import type { Metadata } from "next";
import { ModuleLandingPage } from "@/components/ModuleLandingPage";

const title =
  "Gandaki Loksewa HA 5th Level Quiz & Syllabus (Nepali Part I + English Part II)";
const description =
  "Practice Gandaki Province Loksewa 5th Level Health Assistant (HA) / Cold Chain Supervisor First Paper mock exam online 24/7. 20 Nepali MCQs (General Awareness & Public Management) + 30 English Job-Based MCQs across all 15 units with 20% negative marking.";

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    "gandaki loksewa ha quiz",
    "gandaki ha 5th level mock exam",
    "health assistant 5th level loksewa mcq",
    "gandaki loksewa quiz 5th level",
    "गण्डकी प्रदेश हेल्थ असिस्टेन्ट पाँचौं तह क्विज",
  ],
  alternates: {
    canonical: "/ha-5th-level",
  },
  openGraph: {
    title,
    description,
    url: "/ha-5th-level",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
  },
};

export default function Ha5thLevelPage() {
  return <ModuleLandingPage moduleId="HA_5TH" slug="ha-5th-level" />;
}
