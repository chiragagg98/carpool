"use client";

import { useTransition } from "react";
import { toggleCarModelActive } from "@/app/admin/cars/actions";

export function ToggleActiveButton({ id, isActive }: { id: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await toggleCarModelActive(id, !isActive);
        })
      }
      className="rounded-lg border border-ink-soft px-4 py-2 text-sm font-medium text-ink hover:border-ink disabled:opacity-50"
    >
      {isActive ? "Deactivate" : "Activate"}
    </button>
  );
}
