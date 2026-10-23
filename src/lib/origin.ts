import type { NextRequest } from "next/server";

// Behind Vercel's proxy, `new URL(request.url).origin` is the *internal*
// address, so redirects built from it would point somewhere unreachable.
// Prefer the forwarded headers the proxy sets.
export function getRequestOrigin(request: NextRequest) {
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto");

  if (forwardedHost) {
    return `${forwardedProto ?? "https"}://${forwardedHost}`;
  }
  return new URL(request.url).origin;
}
