export function AdminPage({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-6xl px-8 py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{title}</h1>
          {description && (
            <p className="mt-1.5 text-sm text-gray-400">{description}</p>
          )}
        </div>
        {action}
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  tone?: "default" | "brand" | "warn";
}) {
  const valueTone =
    tone === "brand" ? "text-brand" : tone === "warn" ? "text-amber-400" : "text-ink";

  return (
    <div className="rounded-xl border border-ink-soft bg-surface p-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-gray-500">
        {label}
      </p>
      <p className={`tabular mt-2 text-3xl font-semibold ${valueTone}`}>{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-ink-soft bg-surface">
      <div className="flex items-center justify-between gap-4 border-b border-ink-soft px-5 py-3.5">
        <h2 className="text-sm font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function EmptyRow({ children }: { children: React.ReactNode }) {
  return <p className="px-5 py-8 text-center text-sm text-gray-500">{children}</p>;
}
