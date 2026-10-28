import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { getRecommendedPools } from "@/lib/data";
import { Logo } from "@/components/brand/Logo";
import { SearchBar } from "@/components/SearchBar";
import { CitySelector } from "@/components/CitySelector";

const NAV = [
  { href: "/cars", label: "Browse cars" },
  { href: "/#pools", label: "Active pools" },
  { href: "/news", label: "News" },
  { href: "/#faq", label: "FAQs" },
];

/** Dark nav from design/DESIGN_SPEC.md §3: logo + city | centred links |
 *  search pill + account. 78px tall on desktop. */
export async function Header() {
  const [profile, recommended] = await Promise.all([
    getCurrentProfile(),
    getRecommendedPools(4),
  ]);

  const initial = (profile?.full_name ?? profile?.email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <header className="bg-dark" style={{ borderBottom: "1px solid #1A1B1F" }}>
      <div className="wrap flex h-[66px] items-center gap-5 md:h-[78px] md:gap-6">
        <div className="flex shrink-0 items-center gap-5">
          <Logo />
          <div className="hidden border-l border-[#26282E] pl-[18px] sm:block">
            <CitySelector />
          </div>
        </div>

        <nav className="mx-auto hidden gap-[30px] lg:flex">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className="navlink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3.5 lg:ml-0">
          <div className="hidden md:block">
            <SearchBar recommended={recommended} />
          </div>

          {profile ? (
            <>
              <Link
                href="/dashboard"
                aria-label="Your dashboard"
                title="Your dashboard"
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#22C55E] to-brand text-[15px] font-extrabold text-brand-ink"
              >
                {initial}
              </Link>
              {profile.role === "admin" && (
                <Link href="/admin" className="navlink hidden xl:inline">
                  Admin
                </Link>
              )}
            </>
          ) : (
            <Link href="/login" className="btn btn-white px-5 py-3">
              Login / Signup
            </Link>
          )}
        </div>
      </div>

      {/* Below md the search pill moves to its own row rather than being lost. */}
      <div className="border-t border-[#16171B] px-5 py-3 md:hidden">
        <SearchBar recommended={recommended} fullWidth />
      </div>
    </header>
  );
}
