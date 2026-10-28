"use client";

import { useState } from "react";

export type QA = { q: string; a: string };

/**
 * The FAQ accordion from spec §4: first item open, the rest collapsed.
 * `tone` switches between the white card and the dark-band variant.
 */
export function Accordion({
  items,
  tone = "light",
}: {
  items: QA[];
  tone?: "light" | "dark";
}) {
  const [openIndex, setOpenIndex] = useState(0);
  const dark = tone === "dark";

  return (
    <div className="flex flex-col gap-3.5">
      {items.map((item, i) => {
        const isOpen = openIndex === i;
        return (
          <div key={item.q} className={dark ? "acc-dark" : "acc"}>
            <button
              onClick={() => setOpenIndex(isOpen ? -1 : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <h3
                className={`text-[17px] font-bold ${dark ? "text-white" : "text-ink"}`}
              >
                {item.q}
              </h3>
              <span
                className={`shrink-0 text-xl leading-none ${
                  isOpen ? "text-brand" : dark ? "text-dim" : "text-muted-dark"
                }`}
              >
                {isOpen ? "–" : "+"}
              </span>
            </button>
            {isOpen && (
              <p
                className={`mt-3 text-[15px] leading-relaxed ${
                  dark ? "text-muted-dark" : "text-muted"
                }`}
              >
                {item.a}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
