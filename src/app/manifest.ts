import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Loksewa Quiz Portal — Gandaki Province AHW 4th & HA 5th",
    short_name: "Loksewa Quiz",
    description:
      "Online mock exam portal for Gandaki Province Public Service Commission Health Inspection Group: 4th Level AHW and 5th Level Health Assistant (HA) First Paper.",
    start_url: "/quiz",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#0f172a",
    icons: [
      {
        src: "/quiz/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
