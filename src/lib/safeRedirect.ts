/**
 * Restrict post-authentication redirects strictly to same-origin relative paths
 * to prevent open-redirect vulnerabilities.
 */
export function getSafeCallbackUrl(raw: string | null | undefined, fallback = "/dashboard"): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("://")) return fallback;
  // Never loop back to auth pages after signing in
  if (trimmed.startsWith("/login") || trimmed.startsWith("/register")) {
    return fallback;
  }
  return trimmed;
}
