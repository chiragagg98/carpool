"use client";

import { useActionState, useTransition } from "react";
import { addCity, toggleCity, type CityState } from "@/app/admin/cities/actions";

const initialState: CityState = { error: null };

export function AddCityForm() {
  const [state, formAction, isPending] = useActionState(addCity, initialState);

  return (
    <form action={formAction} className="px-5 py-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-48 flex-1">
          <label htmlFor="name" className="text-xs font-medium text-ink">
            City name
          </label>
          <input
            id="name"
            name="name"
            required
            placeholder="Gurgaon"
            className="mt-1.5 w-full rounded-lg border border-ink-soft bg-black px-3 py-2 text-sm text-ink outline-none transition placeholder:text-gray-500 focus:border-brand/60"
          />
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm text-gray-400">
          <input
            type="checkbox"
            name="isActive"
            className="h-4 w-4 accent-[#0fa457]"
          />
          Open for pledging
        </label>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-cta px-4 py-2 text-sm font-semibold text-cta-text transition hover:bg-cta-hover disabled:opacity-50"
        >
          {isPending ? "Adding…" : "Add city"}
        </button>
      </div>
      {state.error && <p className="mt-2 text-sm text-red-400">{state.error}</p>}
    </form>
  );
}

export function CityToggle({ id, isActive }: { id: string; isActive: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await toggleCity(id, !isActive);
        })
      }
      className={`rounded-full px-3 py-1 text-xs font-medium transition disabled:opacity-50 ${
        isActive
          ? "bg-brand-light text-brand-dark ring-1 ring-brand/30 hover:ring-brand/60"
          : "bg-ink-soft text-gray-400 hover:text-ink"
      }`}
    >
      {isPending ? "…" : isActive ? "Open" : "Closed"}
    </button>
  );
}
