/** Grad Pad Django API — staging only for this repo (see docs/PROJECT_CONTEXT.md). */

export const STAGING_API_BASE = "https://api-staging.gradpad.io/api/";
export const STAGING_WEB_APP = "https://dev-app.gradpad.io";

function isProductionApiUrl(url: string): boolean {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return host === "api.gradpad.io" || host === "api.gradpad.com";
  } catch {
    return false;
  }
}

function normalizeApiBase(url: string): string {
  let base = url.replace(/\/?$/, "/");
  try {
    const parsed = new URL(base);
    const path = parsed.pathname.replace(/\/+$/, "") || "";
    // Vercel/env typos often omit `/api/` (e.g. https://api-staging.gradpad.io/).
    const isGradPadApiHost = /\.gradpad\.(io|com)$/i.test(parsed.hostname);
    if (isGradPadApiHost && path !== "/api") {
      parsed.pathname = "/api/";
      base = `${parsed.origin}/api/`;
    }
  } catch {
    /* keep base */
  }
  return base;
}

/**
 * Resolved API base URL. Defaults to staging; blocks accidental prod API unless
 * `NEXT_PUBLIC_ALLOW_PRODUCTION_API=true` is set explicitly.
 */
export function resolveApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const allowProd =
    process.env.NEXT_PUBLIC_ALLOW_PRODUCTION_API?.trim().toLowerCase() === "true";

  let base = normalizeApiBase(raw || STAGING_API_BASE);

  if (!allowProd && isProductionApiUrl(base)) {
    if (process.env.NODE_ENV !== "test") {
      console.warn(
        "[GradPad] NEXT_PUBLIC_API_BASE_URL points at production API; using staging instead.",
        "Set NEXT_PUBLIC_ALLOW_PRODUCTION_API=true only if you intend to hit prod.",
      );
    }
    base = STAGING_API_BASE;
  }

  return base;
}

export const API_BASE_URL = resolveApiBaseUrl();

/** Legacy web app (manage/edit flows not yet on desktop). Staging, not app.gradpad.io. */
export const GRADPAD_WEB_URL = (
  process.env.NEXT_PUBLIC_GRADPAD_WEB_URL?.trim() || STAGING_WEB_APP
).replace(/\/$/, "");

/** Desktop / Stripe return origin (localhost in dev). */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
).replace(/\/$/, "");

/** GradPad-Desktop talks to Django staging through server/client fetch helpers. */
export function isGradPadApiMode(): boolean {
  return true;
}