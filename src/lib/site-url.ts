const PRODUCTION_FALLBACK_URL = "https://www.saloniyadav.com.np/quiz";

export const BASE_PATH = "/quiz";

export function withBasePath(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized === BASE_PATH || normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

function normalizeOrigin(raw: string): string {
  return raw.trim().replace(/\/+$/, "");
}

/**
 * Resolves the canonical public URL (including `/quiz` basePath) for metadata,
 * sitemaps, robots.txt, and JSON-LD. Ignores localhost URLs so static metadata
 * generation never leaks dev origins.
 */
export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) {
    const normalized = normalizeOrigin(explicit);
    if (
      normalized.startsWith("https://") &&
      !normalized.includes("localhost") &&
      !normalized.includes("127.0.0.1")
    ) {
      return normalized;
    }
  }

  const nextAuthUrl = process.env.NEXTAUTH_URL;
  if (nextAuthUrl) {
    const stripped = normalizeOrigin(nextAuthUrl).replace(/\/api\/auth$/, "");
    if (
      stripped.startsWith("https://") &&
      !stripped.includes("localhost") &&
      !stripped.includes("127.0.0.1")
    ) {
      return stripped.endsWith(BASE_PATH) ? stripped : `${stripped}${BASE_PATH}`;
    }
  }

  return PRODUCTION_FALLBACK_URL;
}
