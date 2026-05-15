/**
 * Canonical public site URL (production QR links, emails, etc.).
 * Set `NEXT_PUBLIC_APP_URL` in Vercel / `.env.local` (no trailing slash).
 * Falls back to `window.location.origin` in the browser when unset.
 */
export function getPublicSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (configured) {
    return configured;
  }
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return "";
}
