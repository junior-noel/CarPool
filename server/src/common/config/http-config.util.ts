// Parsing helpers for HTTP settings read from environment variables.

const DEFAULT_CORS_ORIGINS = ['http://localhost:5173'];

/**
 * Read CORS_ORIGINS, a comma-separated list such as
 * "https://carpool.example.com,http://localhost:5173".
 * Browsers send the origin without a trailing slash, so one is removed here
 * to avoid a silent mismatch. An empty or missing value falls back to the
 * local Vite dev server.
 */
export function parseCorsOrigins(value: string | undefined): string[] {
  const origins = (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter((origin) => origin.length > 0);

  return origins.length > 0 ? origins : DEFAULT_CORS_ORIGINS;
}

/**
 * Read TRUST_PROXY: the number of reverse proxies in front of the app.
 * Unset, empty, "0" or anything that is not a whole number means "do not
 * trust forwarded headers". Trusting them without a real proxy would let a
 * client fake its IP address and dodge rate limits.
 */
export function parseTrustProxy(value: string | undefined): number {
  const text = (value ?? '').trim();

  return /^\d+$/.test(text) ? Number(text) : 0;
}
