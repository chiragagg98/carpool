// Placeholder artwork for catalogue entries that have no photo yet.
// This is the sedan from design/screens/*.html: a solid body in
// `currentColor` so it tints per card, with the wheels knocked out.
// Spec §6 has it slated for replacement by real car photography.
export function CarSilhouette({
  className = "",
  wheel = "#0B0B0C",
  hub,
}: {
  className?: string;
  /** Knockout colour for the tyres — dark on light cards, near-black on dark. */
  wheel?: string;
  /** Optional inner hub dot, used on the dark hero card. */
  hub?: string;
}) {
  return (
    <svg viewBox="0 0 260 120" fill="none" aria-hidden="true" className={className}>
      <path
        d="M18 86 C18 72 30 66 44 64 L74 40 C82 34 92 30 104 30 L156 30 C172 30 186 37 196 49 L214 64 C232 67 244 74 244 88 L244 92 C244 95 242 97 239 97 L223 97 C221 86 211 78 200 78 C189 78 179 86 177 97 L97 97 C95 86 85 78 74 78 C63 78 53 86 51 97 L25 97 C21 97 18 94 18 90 Z"
        fill="currentColor"
      />
      <circle cx="74" cy="98" r="15" fill={wheel} />
      <circle cx="200" cy="98" r="15" fill={wheel} />
      {hub && (
        <>
          <circle cx="74" cy="98" r="6" fill={hub} />
          <circle cx="200" cy="98" r="6" fill={hub} />
        </>
      )}
    </svg>
  );
}
