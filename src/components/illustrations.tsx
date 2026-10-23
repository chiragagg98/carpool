// Spot illustrations for the marketing cards. Drawn rather than emoji so
// they inherit the brand green and stay crisp at any size.

const carBody =
  "M9 36V31c0-2.5 1.8-4.4 4.3-4.8L28 23.5 37 15c1.5-1.3 3.4-2 5.4-2H67c2 0 3.9.7 5.4 2l10 9 16.6 2.4c3.6.5 6.2 3.5 6.2 7.1V36";

/** A car wearing a gift ribbon — "pledging is free". */
export function GiftCarArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 48" fill="none" aria-hidden="true" className={className}>
      <g
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={carBody} />
        <path d="M9 36h15M37 36h44M94 36h11" />
        <circle cx="30.5" cy="36" r="6.5" />
        <circle cx="87.5" cy="36" r="6.5" />
        <path d="M40 22.5 46 16h7v6.5zM57 16h8.5l5.5 6.5H57z" opacity="0.4" />
      </g>
      {/* Ribbon across the roof, plus a bow */}
      <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity="0.95">
        <path d="M55 13v11" />
        <path d="M55 11c-2.5-3.5-7-2-6 1 .7 2 4 2 6-1zM55 11c2.5-3.5 7-2 6 1-.7 2-4 2-6-1z" />
      </g>
    </svg>
  );
}

/** A car inside a shield — "withdraw anytime, no risk". */
export function ShieldCarArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 48" fill="none" aria-hidden="true" className={className}>
      <g
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={carBody} />
        <path d="M9 36h15M37 36h44M94 36h11" />
        <circle cx="30.5" cy="36" r="6.5" />
        <circle cx="87.5" cy="36" r="6.5" />
        <path d="M40 22.5 46 16h7v6.5zM57 16h8.5l5.5 6.5H57z" opacity="0.4" />
      </g>
      <g stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M97 4 88 7.5v5.2c0 4.7 3.7 8.6 9 9.3 5.3-.7 9-4.6 9-9.3V7.5z" />
        <path d="m93.5 12.6 2.6 2.6 4.9-5" />
      </g>
    </svg>
  );
}

/** Several cars stacked with a filling bar — "pool progress, visible". */
export function PoolProgressArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 48" fill="none" aria-hidden="true" className={className}>
      <g
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.35"
      >
        <path d="M22 20V17c0-1.6 1.1-2.8 2.7-3l9.3-1.6 5.7-5.4c1-.8 2.2-1.3 3.4-1.3h15.6c1.3 0 2.5.5 3.4 1.3l6.3 5.7 10.5 1.5c2.3.3 3.9 2.2 3.9 4.5V20" />
        <circle cx="35.5" cy="20" r="4" />
        <circle cx="71.5" cy="20" r="4" />
      </g>
      <g
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M14 36v-4c0-2.1 1.5-3.7 3.6-4l12.4-2.2L37.6 19c1.3-1.1 2.9-1.7 4.6-1.7h20.8c1.7 0 3.3.6 4.6 1.7l8.4 7.6 14 2c3 .4 5.2 2.9 5.2 6v1.4" />
        <path d="M14 36h12M38 36h37M87 36h8" />
        <circle cx="32" cy="36" r="5.5" />
        <circle cx="81" cy="36" r="5.5" />
      </g>
      {/* Progress track, filled two-thirds */}
      <rect x="14" y="43" width="92" height="3" rx="1.5" fill="currentColor" opacity="0.18" />
      <rect x="14" y="43" width="60" height="3" rx="1.5" fill="currentColor" />
    </svg>
  );
}
