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
  "Gandaki Loksewa Quiz | Federal & All 7 Provinces AHW 4th & HA 5th Mock Test";
const siteDescription =
  "Free 24/7 online First Paper mock exam for Nepal Federal (Lok Sewa Aayog) and all 7 Provinces (Gandaki, Koshi, Madhesh, Bagmati, Lumbini, Karnali, Sudurpashchim) — 4th Level AHW and 5th Level Health Assistant (HA). 50 syllabus-aligned MCQs, 45-minute timer, and instant Gmail scorecard.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: "Gandaki Loksewa Quiz",
  title: {
    default: siteTitle,
    template: "%s | Gandaki Loksewa Quiz",
  },
  description: siteDescription,
  keywords: [
    "gandaki loksewa quiz",
    "gandaki loksewa",
    "loksewa quiz gandaki",
    "gandaki province loksewa quiz",
    "gandaki ahw 4th level quiz",
    "gandaki ha 5th level quiz",
    "गण्डकी लोकसेवा क्विज",
    "गण्डकी प्रदेश लोक सेवा आयोग",
    "PPSC Gandaki Health Inspection",
    "AHW First Paper MCQ",
    "Health Assistant 5th Level Mock Exam",
    "Gandaki HA 5th Level Syllabus",
    "Loksewa General Awareness Nepali MCQ",
    "Loksewa PYQ Practice Nepal",
  ],
  authors: [{ name: "Gandaki Loksewa Quiz" }],
  creator: "Gandaki Loksewa Quiz",
  publisher: "Gandaki Loksewa Quiz",
  category: "education",
  alternates: {
    canonical: "/",
  },
  verification: process.env.GOOGLE_SITE_VERIFICATION
    ? { google: process.env.GOOGLE_SITE_VERIFICATION }
    : undefined,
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
    siteName: "Gandaki Loksewa Quiz",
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
      <body className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
        <div className="flex-1 flex flex-col">
          <Providers>{children}</Providers>
        </div>
        <footer className="border-t border-slate-200 bg-white py-4 px-4 text-center text-sm text-slate-600">
          Made with <span aria-label="love" className="text-red-500">❤️</span>{" "}
          for Loksewa aspirants
        </footer>
      </body>
    </html>
  );
}
