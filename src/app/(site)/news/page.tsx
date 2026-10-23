import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";

export default function NewsPage() {
  return (
    <div>
      <PageHeader
        eyebrow="News & updates"
        title="Everything happening at CarPool"
        subtitle="Pool milestones, secured deals, and city launches — posted here as they happen."
      />

      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="flex animate-fade-up flex-col items-center rounded-3xl border border-ink-soft bg-surface px-6 py-16 text-center shadow-elevate">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-brand/15 to-brand/5 text-brand ring-1 ring-brand/15">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-6 w-6"
            >
              <path d="M4 5h11a2 2 0 0 1 2 2v11a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2z" />
              <path d="M17 8h2a2 2 0 0 1 2 2v8M8 9h5M8 13h5M8 17h3" />
            </svg>
          </div>

          <h2 className="mt-6 text-lg font-semibold text-ink">Nothing to report yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-gray-400">
            We&apos;re just getting started with the Delhi pilot. As we fill pools,
            secure deals, and open new cities, updates will land here.
          </p>

          <Link
            href="/cars"
            className="mt-6 rounded-full border border-ink-soft px-6 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:text-brand"
          >
            Browse cars instead
          </Link>
        </div>
      </div>
    </div>
  );
}
