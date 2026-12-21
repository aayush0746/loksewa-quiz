const PRODUCTION_FALLBACK_URL =
  "https://loksewa-quiz-web-production.up.railway.app";

function normalizeOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

/**
 * Resolves the canonical public origin for metadata, sitemaps, robots.txt, and JSON-LD.
 * Ignores localhost URLs so static metadata generation never leaks dev origins.
 */
export function getSiteUrl(): string {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.NEXTAUTH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : undefined,
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
    process.env.RAILWAY_PUBLIC_DOMAIN
      ? `https://${process.env.RAILWAY_PUBLIC_DOMAIN}`
      : undefined,
  ];

  for (const candidate of candidates) {
    if (!candidate) continue;
    const normalized = normalizeOrigin(candidate);
    if (
      normalized.startsWith("https://") &&
      !normalized.includes("localhost") &&
      !normalized.includes("127.0.0.1")
    ) {
      return normalized;
    }
  }

  return PRODUCTION_FALLBACK_URL;
}
