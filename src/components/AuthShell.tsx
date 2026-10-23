import Link from "next/link";

// Auth pages sit on their own lit stage — an ambient bloom behind a single
// elevated card, rather than a bare form floating on black.
export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="theme-dark relative flex min-h-[calc(100vh-72px)] items-center justify-center overflow-hidden px-4 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_45%_at_50%_0%,rgba(15,164,87,0.2),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_35%_at_50%_110%,rgba(255,255,255,0.05),transparent_70%)]" />

      <div className="relative w-full max-w-md animate-fade-up">
        <div className="rounded-3xl border border-ink-soft bg-surface p-8 shadow-lift">
          <Link href="/" className="text-lg font-semibold tracking-tight text-ink">
            Car<span className="text-brand">Pool</span>
          </Link>

          <h1 className="mt-6 text-2xl font-semibold text-ink">{title}</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{subtitle}</p>

          <div className="mt-7">{children}</div>
        </div>

        <p className="mt-6 text-center text-sm text-gray-400">{footer}</p>
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="text-sm font-medium text-ink">{label}</label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-gray-500">{hint}</p>}
    </div>
  );
}

export const inputClass =
  "w-full rounded-xl border border-ink-soft bg-black px-3.5 py-2.5 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60 focus:bg-surface-hover";
