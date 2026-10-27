"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/components/SubmitButton";
import type { CarFormState } from "@/app/admin/cars/actions";
import type { Database } from "@/types/database";

type CarModel = Database["public"]["Tables"]["car_models"]["Row"];

const initialState: CarFormState = { error: null };

export function CarModelForm({
  action,
  car,
}: {
  action: (prevState: CarFormState, formData: FormData) => Promise<CarFormState>;
  car?: CarModel;
}) {
  const [state, formAction] = useActionState(action, initialState);

  return (
    <form action={formAction} className="rounded-xl border border-ink-soft p-5">
      {car && <input type="hidden" name="id" value={car.id} />}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Brand" name="brand" defaultValue={car?.brand} required />
        <Field label="Model" name="model" defaultValue={car?.model} required />
        <Field label="Variant" name="variant" defaultValue={car?.variant} required />
        <Field label="Fuel type" name="fuelType" defaultValue={car?.fuel_type ?? ""} />
        <Field label="Body type" name="bodyType" defaultValue={car?.body_type ?? ""} />
        {/* Drive the browse filters; blank just means that car is excluded
            from the matching filter rather than hidden. */}
        <Field
          label="Transmission"
          name="transmission"
          defaultValue={car?.transmission ?? ""}
        />
        <Field
          label="Seating"
          name="seating"
          type="number"
          defaultValue={car?.seating ?? ""}
        />
        <Field
          label="Base price (₹)"
          name="basePrice"
          type="number"
          defaultValue={car?.base_price}
          required
        />
        <Field
          label="Pool threshold"
          name="defaultThreshold"
          type="number"
          defaultValue={car?.default_threshold ?? 20}
          required
        />
        <Field label="Image URL" name="imageUrl" defaultValue={car?.image_url ?? ""} />
      </div>

      {state.error && <p className="mt-3 text-sm text-red-400">{state.error}</p>}

      <div className="mt-4">
        <SubmitButton>{car ? "Save changes" : "Add car"}</SubmitButton>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  required,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string | number | null;
  required?: boolean;
}) {
  return (
    <div>
      <label htmlFor={name} className="text-sm font-medium text-ink">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="mt-1 w-full rounded-lg border border-ink-soft bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-brand"
      />
    </div>
  );
}
