import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { getSiteUrl } from "@/lib/site-url";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();
const siteTitle =
  "Loksewa Quiz Portal | Gandaki Province AHW 4th & HA 5th Level Mock Exam";
const siteDescription =
  "Free 24/7 online First Paper mock exam for Gandaki Province Public Service Commission (Loksewa Aayog) Health Inspection Group — 4th Level AHW and 5th Level Health Assistant (HA). 50 syllabus-aligned MCQs (Nepali Part I & English Part II for HA 5th), 45-minute timer, and instant email scorecard.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Loksewa Quiz Portal",
  title: {
    default: siteTitle,
    template: "%s | Loksewa Quiz Portal",
  },
  description: siteDescription,
  keywords: [
    "Loksewa Quiz",
    "Loksewa Mock Test Nepal",
    "Gandaki Province Loksewa",
    "PPSC Gandaki Health Inspection",
    "AHW 4th Level Quiz",
    "AHW First Paper MCQ",
    "HA 5th Level Mock Exam",
    "Health Assistant Loksewa Quiz",
    "Gandaki HA 5th Level Syllabus",
    "Loksewa General Awareness Nepali MCQ",
    "Loksewa Public Management Quiz",
    "Loksewa PYQ Practice",
  ],
  authors: [{ name: "Loksewa Quiz Portal" }],
  creator: "Loksewa Quiz Portal",
  publisher: "Loksewa Quiz Portal",
  category: "education",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Loksewa Quiz Portal",
    title: siteTitle,
    description: siteDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f172a",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900 flex flex-col font-sans">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
