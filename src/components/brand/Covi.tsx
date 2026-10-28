/** Covi — the car-bot mascot from design/screens/*.html. */
export function Covi({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={className}>
      <line
        x1="32"
        y1="15"
        x2="32"
        y2="9"
        stroke="#2EDB82"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="7" r="3" fill="#2EDB82" />
      <rect x="13" y="15" width="38" height="32" rx="12" fill="#fff" />
      <rect x="18" y="33" width="28" height="12" rx="6" fill="#E7F8EF" />
      <circle cx="25" cy="29" r="4.2" fill="#0CAA5A" />
      <circle cx="39" cy="29" r="4.2" fill="#0CAA5A" />
      <circle cx="26.3" cy="27.7" r="1.3" fill="#fff" />
      <circle cx="40.3" cy="27.7" r="1.3" fill="#fff" />
      <path
        d="M26 39 Q32 43 38 39"
        stroke="#0CAA5A"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="20" cy="50" r="5" fill="#0A0A0B" stroke="#2EDB82" strokeWidth="2" />
      <circle cx="44" cy="50" r="5" fill="#0A0A0B" stroke="#2EDB82" strokeWidth="2" />
    </svg>
  );
}
