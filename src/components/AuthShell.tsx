const BENEFITS = [
  {
    title: "Free to pledge",
    body: "No deposit, no commitment to pay.",
  },
  {
    title: "Group dealer discounts",
    body: "Fleet-level pricing for individual buyers.",
  },
  {
    title: "Withdraw anytime",
    body: "Leave before the deal closes, penalty-free.",
  },
];

/**
 * The split card from design/screens/signup.html: a dark brand panel
 * alongside the form.
 */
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
    <div className="flex w-[980px] max-w-full animate-fade-up flex-wrap overflow-hidden rounded-[26px] bg-white shadow-[0_30px_70px_rgba(11,11,12,.10)]">
      {/* Brand panel */}
      <div className="relative order-2 min-w-[280px] flex-[1_1_380px] overflow-hidden bg-dark px-10 py-12 text-white md:order-1 md:px-11">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-16 h-80 w-80"
          style={{
            background:
              "radial-gradient(closest-side, rgba(12,170,90,.3), rgba(12,170,90,0))",
          }}
        />
        <div className="relative">
          <span className="pill mb-7 bg-brand/[0.14] text-brand-bright">
            🚗 Pilot live in Delhi NCR
          </span>
          <h2 className="mb-7 text-[30px] leading-[1.15]">
            Join a pool.
            <br />
            Pay less for
            <br />
            your next car.
          </h2>
          <div className="flex flex-col gap-[18px]">
            {BENEFITS.map((b) => (
              <div key={b.title} className="flex items-start gap-3">
                <span className="font-extrabold text-brand-bright">✓</span>
                <div>
                  <p className="text-[15px] font-bold">{b.title}</p>
                  <p className="text-[13px] text-muted-dark">{b.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="order-1 min-w-[300px] flex-[999_1_420px] px-8 pb-11 pt-12 md:order-2 md:px-12">
        <h1 className="mb-1.5 text-[26px] md:text-[28px]">{title}</h1>
        <p className="mb-7 text-[15px] text-muted">{subtitle}</p>

        {children}

        <p className="mt-5 text-center text-sm text-muted">{footer}</p>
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
      <label className="block text-[13px] font-bold">{label}</label>
      <div className="mt-2">{children}</div>
      {hint && <p className="mt-1.5 text-xs leading-relaxed text-muted">{hint}</p>}
    </div>
  );
}

export const inputClass = "field";
