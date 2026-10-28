import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

const COLUMNS: { title: string; links: { href: string; label: string }[] }[] = [
  {
    title: "Company",
    links: [
      { href: "/about", label: "About us" },
      { href: "/about#contact", label: "Contact us" },
      { href: "/news", label: "News" },
    ],
  },
  {
    title: "Explore",
    links: [
      { href: "/cars", label: "Browse cars" },
      { href: "/#pools", label: "Active pools" },
      { href: "/#faq", label: "FAQs" },
    ],
  },
  {
    title: "Legal",
    links: [
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms & conditions" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="bg-[#060607] pb-9 pt-[60px] text-white">
      <div className="wrap flex flex-wrap justify-between gap-12">
        <div className="max-w-[340px] flex-[1_1_300px]">
          <Logo className="mb-4" />
          <p className="mb-5 text-sm leading-relaxed text-muted-dark">
            Buy together, pay less. Collective car buying that gives individual
            buyers fleet-level bargaining power.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-[72px] gap-y-8">
          {COLUMNS.map((col) => (
            <div key={col.title}>
              <p className="mb-4 text-[13px] font-bold uppercase tracking-[0.06em] text-dim">
                {col.title}
              </p>
              <div className="flex flex-col gap-3 text-sm">
                {col.links.map((l) => (
                  <Link
                    key={l.href + l.label}
                    href={l.href}
                    className="text-on-dark-2 transition hover:text-white"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="wrap mt-10 flex flex-wrap justify-between gap-3 border-t border-[#1C1D22] pt-6 text-[13px] text-dim">
        <span>
          © {new Date().getFullYear()} Covo. An independent buyer-aggregation
          service, not affiliated with any manufacturer.
        </span>
        <span>Pilot live in Delhi NCR only.</span>
      </div>
    </footer>
  );
}
