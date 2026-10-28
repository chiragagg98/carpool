// Shared page banner for the routes the redesign doesn't cover (about,
// news, legal). Uses the same dark band and green glow as the Covo hero so
// they sit in the same system.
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
    <section className="relative overflow-hidden bg-dark text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-10 h-[420px] w-[560px]"
        style={{
          background:
            "radial-gradient(closest-side, rgba(12,170,90,.20), rgba(12,170,90,0))",
        }}
      />

      <div
        className={`wrap relative animate-fade-up ${
          size === "compact" ? "py-12" : "py-16 sm:py-20"
        }`}
      >
        {eyebrow && (
          <span className="pill mb-5 bg-brand/[0.14] text-brand-bright">
            {eyebrow}
          </span>
        )}
        <h1
          className={`text-balance leading-[1.08] text-white ${
            size === "compact"
              ? "text-[28px] sm:text-[34px]"
              : "text-[32px] sm:text-[44px]"
          }`}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="mt-4 max-w-2xl text-pretty text-base leading-relaxed text-muted-dark sm:text-lg">
            {subtitle}
          </p>
        )}
        {children}
      </div>
    </section>
  );
}
