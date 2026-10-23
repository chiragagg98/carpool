"use client";

import { useState, useTransition } from "react";
import { withdrawPledge, confirmPledge } from "@/app/(site)/pools/[id]/actions";

export function PledgeActions({
  poolId,
  showConfirm,
}: {
  poolId: string;
  showConfirm: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const run = (action: (id: string) => Promise<{ error: string | null }>) => {
    setError(null);
    startTransition(async () => {
      const result = await action(poolId);
      if (result.error) setError(result.error);
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        {showConfirm && (
          <button
            disabled={isPending}
            onClick={() => run(confirmPledge)}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:opacity-50"
          >
            Confirm purchase
          </button>
        )}
        <button
          disabled={isPending}
          onClick={() => run(withdrawPledge)}
          className="rounded-lg border border-ink-soft px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:opacity-50"
        >
          Withdraw
        </button>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
    </div>
  );
}
