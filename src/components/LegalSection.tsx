export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate transition duration-300 hover:border-brand/25">
      <h2 className="text-base font-semibold text-ink">{heading}</h2>
      <div className="mt-2.5 text-sm leading-relaxed text-gray-400">{children}</div>
    </section>
  );
}
