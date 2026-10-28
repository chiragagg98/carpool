export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <section className="card p-6">
      <h2 className="text-base">{heading}</h2>
      <div className="mt-2.5 text-sm leading-relaxed text-muted">{children}</div>
    </section>
  );
}
