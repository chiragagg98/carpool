import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { getCatalogueFacets, getRecommendedCars } from "@/lib/data";
import { logout } from "@/app/(site)/(auth)/actions";
import { SearchBar } from "@/components/SearchBar";
import { CitySelector } from "@/components/CitySelector";
import { BrowseCarsMenu } from "@/components/BrowseCarsMenu";

export async function Header() {
  const [profile, facets, recommended] = await Promise.all([
    getCurrentProfile(),
    getCatalogueFacets(),
    getRecommendedCars(5),
  ]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-soft bg-black/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-4 py-3.5">
        {/* Logo, hairline divider, city — Acko's left cluster */}
        <div className="flex shrink-0 items-center gap-4">
          <Link
            href="/"
            className="text-lg font-semibold tracking-tight text-ink transition hover:opacity-80"
          >
            Car<span className="text-brand">Pool</span>
          </Link>
          <span className="hidden h-5 w-px bg-ink-soft sm:block" />
          <div className="hidden sm:block">
            <CitySelector />
          </div>
        </div>

        <nav className="hidden flex-1 items-center justify-center gap-7 text-sm lg:flex">
          <BrowseCarsMenu brands={facets.brands} bodyTypes={facets.bodyTypes} />
          <Link href="/about" className="text-ink transition hover:text-brand">
            About
          </Link>
          <Link href="/news" className="text-ink transition hover:text-brand">
            News
          </Link>
        </nav>

        <div className="ml-auto hidden md:block lg:ml-0">
          <SearchBar recommended={recommended} />
        </div>

        <div className="ml-auto flex shrink-0 items-center gap-4 text-sm lg:ml-0">
          {profile ? (
            <>
              <Link
                href="/dashboard"
                className="hidden text-ink transition hover:text-brand sm:inline"
              >
                My pledges
              </Link>
              {profile.role === "admin" && (
                <Link
                  href="/admin"
                  className="hidden text-ink transition hover:text-brand sm:inline"
                >
                  Admin
                </Link>
              )}
              <form action={logout}>
                <button
                  type="submit"
                  className="rounded-full bg-cta px-5 py-2.5 font-semibold text-cta-text transition hover:bg-cta-hover"
                >
                  Log out
                </button>
              </form>
            </>
          ) : (
            <Link
              href="/login"
              className="rounded-full bg-cta px-5 py-2.5 font-semibold text-cta-text transition hover:bg-cta-hover"
            >
              Login / Signup
            </Link>
          )}
        </div>
      </div>

      <div className="border-t border-ink-soft px-4 py-3 md:hidden">
        <SearchBar recommended={recommended} />
      </div>
    </header>
  );
}
