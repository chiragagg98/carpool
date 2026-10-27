"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

const carSchema = z.object({
  brand: z.string().min(1),
  model: z.string().min(1),
  variant: z.string().min(1),
  fuelType: z.string().optional(),
  bodyType: z.string().optional(),
  transmission: z.string().optional(),
  seating: z.coerce.number().int().min(2).max(10).optional().or(z.literal("")),
  basePrice: z.coerce.number().min(0),
  imageUrl: z.string().url().optional().or(z.literal("")),
  defaultThreshold: z.coerce.number().int().min(1),
});

export type CarFormState = { error: string | null };

export async function createCarModel(
  _prevState: CarFormState,
  formData: FormData
): Promise<CarFormState> {
  await requireAdmin();

  const parsed = carSchema.safeParse({
    brand: formData.get("brand"),
    model: formData.get("model"),
    variant: formData.get("variant"),
    fuelType: formData.get("fuelType") || undefined,
    bodyType: formData.get("bodyType") || undefined,
    transmission: formData.get("transmission") || undefined,
    seating: formData.get("seating") || "",
    basePrice: formData.get("basePrice"),
    imageUrl: formData.get("imageUrl") || "",
    defaultThreshold: formData.get("defaultThreshold"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("car_models").insert({
    brand: parsed.data.brand,
    model: parsed.data.model,
    variant: parsed.data.variant,
    fuel_type: parsed.data.fuelType ?? null,
    body_type: parsed.data.bodyType ?? null,
    transmission: parsed.data.transmission ?? null,
    seating: parsed.data.seating === "" ? null : parsed.data.seating,
    base_price: parsed.data.basePrice,
    image_url: parsed.data.imageUrl || null,
    default_threshold: parsed.data.defaultThreshold,
  });

  if (error) return { error: error.message };

  revalidatePath("/admin/cars");
  redirect("/admin/cars");
}

export async function updateCarModel(
  _prevState: CarFormState,
  formData: FormData
): Promise<CarFormState> {
  await requireAdmin();

  const id = formData.get("id");
  if (typeof id !== "string") return { error: "Missing car id" };

  const parsed = carSchema.safeParse({
    brand: formData.get("brand"),
    model: formData.get("model"),
    variant: formData.get("variant"),
    fuelType: formData.get("fuelType") || undefined,
    bodyType: formData.get("bodyType") || undefined,
    transmission: formData.get("transmission") || undefined,
    seating: formData.get("seating") || "",
    basePrice: formData.get("basePrice"),
    imageUrl: formData.get("imageUrl") || "",
    defaultThreshold: formData.get("defaultThreshold"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("car_models")
    .update({
      brand: parsed.data.brand,
      model: parsed.data.model,
      variant: parsed.data.variant,
      fuel_type: parsed.data.fuelType ?? null,
      body_type: parsed.data.bodyType ?? null,
    transmission: parsed.data.transmission ?? null,
    seating: parsed.data.seating === "" ? null : parsed.data.seating,
      base_price: parsed.data.basePrice,
      image_url: parsed.data.imageUrl || null,
      default_threshold: parsed.data.defaultThreshold,
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/cars");
  revalidatePath(`/admin/cars/${id}`);
  redirect("/admin/cars");
}

export async function toggleCarModelActive(id: string, isActive: boolean) {
  await requireAdmin();

  const supabase = await createClient();
  const { error } = await supabase
    .from("car_models")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/cars");
  return { error: null };
}
