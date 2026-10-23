// Shared page banner. Carries the same ambient bloom as the landing hero so
// every route feels lit rather than dropped onto flat black.
export function PageHeader({
  eyebrow,
  title,
  subtitle,
  children,
  size = "default",
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
  size?: "default" | "compact";
}) {
  return (
    <section className="theme-dark relative overflow-hidden border-b border-ink-soft">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_75%_at_50%_-25%,rgba(15,164,87,0.18),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_40%_40%_at_85%_120%,rgba(255,255,255,0.05),transparent_70%)]" />

      <div
        className={`relative mx-auto max-w-6xl animate-fade-up px-4 ${
          size === "compact" ? "py-12" : "py-16 sm:py-20"
        }`}
      >
        {eyebrow && (
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand-light px-3.5 py-1.5 text-xs font-medium text-brand-dark">
            {eyebrow}
          </span>
        )}
        <h1
          className={`text-balance font-semibold leading-[1.1] text-ink ${
            eyebrow ? "mt-5" : ""
          } ${size === "compact" ? "text-3xl sm:text-4xl" : "text-4xl sm:text-5xl"}`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-gray-400 sm:text-lg">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
