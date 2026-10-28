"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/(auth)/actions";

const SECTIONS: {
  label: string;
  items: { href: string; label: string; icon: React.ReactNode }[];
}[] = [
  {
    label: "Overview",
    items: [
      {
        href: "/admin",
        label: "Dashboard",
        icon: (
          <path d="M3 3h7v7H3zM14 3h7v4h-7zM14 11h7v10h-7zM3 14h7v7H3z" />
        ),
      },
    ],
  },
  {
    label: "Demand",
    items: [
      {
        href: "/admin/pools",
        label: "Pools",
        icon: <path d="M3 12a9 3 0 1 0 18 0 9 3 0 1 0-18 0M3 12v6a9 3 0 0 0 18 0v-6M3 6a9 3 0 0 0 18 0" />,
      },
      {
        href: "/admin/pledges",
        label: "Pledges",
        icon: (
          <path d="M9 3h6a2 2 0 0 1 2 2v15l-5-3-5 3V5a2 2 0 0 1 2-2M9 8h6M9 12h4" />
        ),
      },
      {
        href: "/admin/leads",
        label: "Chat leads",
        icon: (
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM8 9h8M8 13h5" />
        ),
      },
      {
        href: "/admin/analytics",
        label: "Analytics",
        icon: <path d="M4 19V10M10 19V5M16 19v-6M22 19H2" />,
      },
    ],
  },
  {
    label: "Access",
    items: [
      {
        href: "/admin/users",
        label: "Users",
        icon: (
          <path d="M16 20v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V20M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 11h3M20.5 9.5v3" />
        ),
      },
      {
        href: "/admin/audit",
        label: "Audit log",
        icon: (
          <path d="M8 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-2M9 3h6v3H9zM8 12h8M8 16h5" />
        ),
      },
    ],
  },
  {
    label: "Catalogue",
    items: [
      {
        href: "/admin/cars",
        label: "Cars",
        icon: (
          <path d="M5 16v-3l2-5h10l2 5v3M5 16h14M5 16v2M19 16v2M8 13h.01M16 13h.01" />
        ),
      },
      {
        href: "/admin/cities",
        label: "Cities",
        icon: (
          <path d="M3 21h18M5 21V8l5-4 5 4v13M9 21v-4h2v4M19 21v-9l-4-3" />
        ),
      },
    ],
  },
];

export function AdminSidebar({
  name,
  email,
}: {
  name: string | null;
  email: string | null;
}) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-ink-soft bg-surface">
      <div className="border-b border-ink-soft px-4 py-4">
        <span className="px-1 text-base font-semibold tracking-tight text-ink">
          Covo
        </span>

        {/* Workspace switcher — admin and the public site are two different
            surfaces, so make moving between them explicit. */}
        <div className="mt-3 grid grid-cols-2 gap-1 rounded-lg border border-ink-soft bg-black p-1">
          <Link
            href="/"
            className="rounded-md px-2 py-1.5 text-center text-xs font-medium text-gray-400 transition hover:bg-surface-hover hover:text-ink"
          >
            Site
          </Link>
          <span className="rounded-md bg-brand-light px-2 py-1.5 text-center text-xs font-medium text-brand-dark">
            Admin
          </span>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5">
        {SECTIONS.map((section) => (
          <div key={section.label} className="mb-6 last:mb-0">
            <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-gray-500">
              {section.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.items.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition ${
                      active
                        ? "bg-brand-light font-medium text-brand-dark"
                        : "text-gray-400 hover:bg-surface-hover hover:text-ink"
                    }`}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0"
                    >
                      {item.icon}
                    </svg>
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-ink-soft p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-light text-xs font-semibold text-brand-dark">
            {(name ?? email ?? "?").charAt(0).toUpperCase()}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-ink">{name ?? "Admin"}</p>
            <p className="truncate text-xs text-gray-500">{email}</p>
          </div>
        </div>
        <form action={logout} className="mt-1">
          <button
            type="submit"
            className="w-full rounded-lg px-2.5 py-2 text-left text-sm text-gray-400 transition hover:bg-surface-hover hover:text-ink"
          >
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
