import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-ink-soft bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="text-lg font-semibold text-ink">
              Car<span className="text-brand">Pool</span>
            </p>
            <p className="mt-2 text-sm text-gray-400">
              Bulk-buying power for car buyers. Pledge together, negotiate
              together, save together.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-medium text-ink">Explore</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-gray-400">
              <li>
                <Link href="/cars" className="hover:text-ink">
                  Browse cars
                </Link>
              </li>
              <li>
                <Link href="/#how-it-works" className="hover:text-ink">
                  How it works
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-ink">Company</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-gray-400">
              <li>
                <Link href="/about" className="hover:text-ink">
                  About us
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-ink">
                  News
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-medium text-ink">Legal</h3>
            <ul className="mt-3 flex flex-col gap-2 text-sm text-gray-400">
              <li>
                <Link href="/privacy" className="hover:text-ink">
                  Privacy policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-ink">
                  Terms &amp; conditions
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-ink-soft pt-6 text-xs text-gray-400">
          <p>© {new Date().getFullYear()} CarPool. Pilot program running in Delhi, India.</p>
          <p className="mt-1">
            CarPool is an independent buyer-aggregation service and is not
            affiliated with, endorsed by, or an authorized dealer of any car
            manufacturer named on this site.
          </p>
        </div>
      </div>
    </footer>
  );
}
