// Placeholder artwork for catalogue entries that have no photo yet.
// A line-art silhouette reads as a deliberate design choice where an
// emoji reads as a missing asset.
export function CarSilhouette({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 48"
      fill="none"
      aria-hidden="true"
      className={className}
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* Body: front bumper, hood, windshield, roof, rear window, trunk */}
      <path d="M9 36V31c0-2.5 1.8-4.4 4.3-4.8L28 23.5 37 15c1.5-1.3 3.4-2 5.4-2H67c2 0 3.9.7 5.4 2l10 9 16.6 2.4c3.6.5 6.2 3.5 6.2 7.1V36" />
      {/* Sill line, broken where the wheels sit */}
      <path d="M9 36h15M37 36h44M94 36h11" />
      <circle cx="30.5" cy="36" r="6.5" />
      <circle cx="87.5" cy="36" r="6.5" />
      {/* Glass, dimmed so it reads behind the body line */}
      <path d="M40 22.5 46 16h7v6.5zM57 16h8.5l5.5 6.5H57z" opacity="0.45" />
    </svg>
  );
}
