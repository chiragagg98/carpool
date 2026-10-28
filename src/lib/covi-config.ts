import "server-only";

/**
 * Whether the chat backend has a key. Kept in its own module so layouts can
 * ask without importing the route handler (which would drag the Anthropic
 * SDK into their module graph), and `server-only` keeps the check — and the
 * env var it reads — off the client.
 */
export function isCoviConfigured() {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}
