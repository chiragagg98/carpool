import Link from "next/link";

/**
 * Covo wordmark — a 32px rounded-square mark with the green gradient plus
 * the name. Spec §1 notes the ▶ glyph is a stand-in for a proper
 * convoy-style icon.
 */
export function Logo({
  href = "/",
  tone = "light",
  className = "",
}: {
  href?: string;
  /** "light" = white text (on the dark nav); "dark" = ink text (on white). */
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 text-[22px] font-extrabold tracking-[-0.02em] ${
        tone === "light" ? "text-white" : "text-ink"
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#22C55E] to-brand text-base text-brand-ink"
      >
        ▶
      </span>
      Covo
    </Link>
  );
}
