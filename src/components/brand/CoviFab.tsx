"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Covi } from "@/components/brand/Covi";

const LINKS = [
  { href: "/#how", label: "How pooling works" },
  { href: "/#faq", label: "Read the FAQs" },
  { href: "/cars", label: "Browse active pools" },
  { href: "/about", label: "About Covo" },
];

/**
 * The floating mascot from spec §3. There's no chat backend yet, so rather
 * than a button that does nothing — or a fake conversation — it opens a
 * short panel of the answers people actually come here for, and says
 * plainly that live chat isn't running.
 */
export function CoviFab() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 z-[85] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <div className="w-[270px] animate-fade-up overflow-hidden rounded-[20px] bg-dark text-white shadow-drop">
          <div className="flex items-center gap-3 border-b border-dark-line px-5 py-4">
            <Covi className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-bold">Covi</p>
              <p className="text-[11px] text-muted-dark">Quick answers</p>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close"
              className="ml-auto text-lg leading-none text-muted-dark transition hover:text-white"
            >
              ✕
            </button>
          </div>
          <div className="flex flex-col p-2">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setIsOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-on-dark-2 transition hover:bg-dark-2 hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <p className="border-t border-dark-line px-5 py-3.5 text-[11px] leading-relaxed text-dim">
            Live chat isn&apos;t running yet. For anything else, use the contact
            details on our About page.
          </p>
        </div>
      )}

      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Covi" : "Ask Covi"}
        className="flex items-center gap-3"
      >
        {!isOpen && (
          <span className="hidden rounded-full border border-[#E6E8EC] bg-white px-4 py-2.5 text-[13px] font-bold text-ink shadow-[0_8px_24px_rgba(11,11,12,.14)] sm:inline">
            Ask Covi 👋
          </span>
        )}
        <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-brand bg-dark shadow-fab transition hover:scale-105">
          <Covi className="h-[42px] w-[42px]" />
        </span>
      </button>
    </div>
  );
}
