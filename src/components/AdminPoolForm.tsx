"use client";

import { useActionState } from "react";
import { updatePool, type UpdatePoolState } from "@/app/admin/pools/[id]/actions";
import { SubmitButton } from "@/components/SubmitButton";
import type { PoolStatus } from "@/types/database";

const STATUSES: PoolStatus[] = [
  "collecting",
  "threshold_reached",
  "negotiating",
  "deal_secured",
  "completed",
  "cancelled",
];

const initialState: UpdatePoolState = { error: null };

export function AdminPoolForm({
  poolId,
  status,
  discountPercent,
  finalPrice,
  deadline,
}: {
  poolId: string;
  status: PoolStatus;
  discountPercent: number | null;
  finalPrice: number | null;
  deadline: string | null;
}) {
  const [state, formAction] = useActionState(updatePool, initialState);

  return (
    <form action={formAction} className="rounded-xl border border-ink-soft p-5">
      <h3 className="font-medium text-ink">Update pool</h3>
      <input type="hidden" name="poolId" value={poolId} />

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="status" className="text-sm font-medium text-ink">
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={status}
            className="mt-1 w-full rounded-lg border border-ink-soft bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="deadline" className="text-sm font-medium text-ink">
            Deadline
          </label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            defaultValue={deadline ?? ""}
            className="mt-1 w-full rounded-lg border border-ink-soft bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </div>

        <div>
          <label htmlFor="discountPercent" className="text-sm font-medium text-ink">
            Discount %
          </label>
          <input
            id="discountPercent"
            name="discountPercent"
            type="number"
            step="0.1"
            min={0}
            max={100}
            defaultValue={discountPercent ?? ""}
            className="mt-1 w-full rounded-lg border border-ink-soft bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </div>

        <div>
          <label htmlFor="finalPrice" className="text-sm font-medium text-ink">
            Final price (₹)
          </label>
          <input
            id="finalPrice"
            name="finalPrice"
            type="number"
            min={0}
            defaultValue={finalPrice ?? ""}
            className="mt-1 w-full rounded-lg border border-ink-soft bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </div>
      </div>

      {state.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}
      {state.success && <p className="mt-3 text-sm text-brand-dark">Saved.</p>}

      <div className="mt-4">
        <SubmitButton>Save changes</SubmitButton>
      </div>
    </form>
  );
}
