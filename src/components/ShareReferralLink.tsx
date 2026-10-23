"use client";

import { useState } from "react";

export function ShareReferralLink({ link, referralCount }: { link: string; referralCount: number }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-ink-soft bg-surface p-6 shadow-elevate">
      <h3 className="font-medium text-ink">Invite friends into this pool</h3>
      <p className="mt-1 text-sm text-gray-400">
        The faster this pool fills, the sooner we negotiate.{" "}
        {referralCount > 0 && (
          <span className="text-brand">
            {referralCount} {referralCount === 1 ? "person" : "people"} joined via your link.
          </span>
        )}
      </p>
      <div className="mt-3 flex gap-2">
        <input
          readOnly
          value={link}
          className="w-full rounded-xl border border-ink-soft bg-black px-3.5 py-2.5 text-sm text-gray-400 outline-none"
          onFocus={(e) => e.currentTarget.select()}
        />
        <button
          onClick={copy}
          className="shrink-0 rounded-xl bg-cta px-5 py-2.5 text-sm font-semibold text-cta-text transition hover:bg-cta-hover"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
}
