import Link from "next/link";

// Marketing card patterned on ACKO Drive's: oversized radius, an
// illustration sitting in its own tinted well, a circular arrow affordance
// pinned top-right, and an optional divided footer action.
export function FeatureCard({
  icon,
  title,
  body,
  href,
  footer,
}: {
  icon: React.ReactNode;
  title: string;
  body: React.ReactNode;
  href: string;
  footer?: { label: React.ReactNode; action: string; actionHref: string };
}) {
  return (
    <div className="group relative flex flex-col rounded-3xl border border-ink-soft bg-surface p-6 shadow-elevate transition duration-300 hover:border-brand/30 hover:shadow-lift">
      <Link
        href={href}
        aria-label={title}
        className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-cta text-cta-text transition duration-300 group-hover:scale-105 group-hover:bg-brand group-hover:text-white"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </Link>

      <div className="relative flex h-24 w-full max-w-[13rem] items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand/15 to-brand/5 text-brand ring-1 ring-brand/15">
        <div className="pointer-events-none absolute inset-x-0 -top-10 h-24 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.1),transparent_70%)]" />
        {icon}
      </div>

      <h3 className="mt-5 pr-12 text-balance text-xl font-semibold leading-snug text-ink">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-gray-400">{body}</p>

      {footer && (
        <div className="mt-auto pt-6">
          <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink-soft pt-4">
            <p className="text-sm text-gray-400">{footer.label}</p>
            <Link
              href={footer.actionHref}
              className="shrink-0 rounded-full border border-ink-soft px-4 py-2 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
            >
              {footer.action}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
