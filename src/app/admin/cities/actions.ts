"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { isSupabaseConfigured, NOT_CONFIGURED_MESSAGE } from "@/lib/supabase/config";

export type CityState = { error: string | null };

export async function addCity(
  _prev: CityState,
  formData: FormData
): Promise<CityState> {
  await requireAdmin();
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const parsed = z
    .object({
      name: z.string().trim().min(2, "Enter a city name").max(60),
      isActive: z.string().optional(),
    })
    .safeParse({
      name: formData.get("name"),
      isActive: formData.get("isActive") || undefined,
    });

  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  const { error } = await supabase
    .from("cities")
    .insert({ name: parsed.data.name, is_active: parsed.data.isActive === "on" });

  if (error) {
    return {
      error: /duplicate/i.test(error.message)
        ? "That city already exists."
        : error.message,
    };
  }

  revalidatePath("/admin/cities");
  revalidatePath("/cars");
  return { error: null };
}

export async function toggleCity(id: string, isActive: boolean) {
  await requireAdmin();
  if (!isSupabaseConfigured()) return { error: NOT_CONFIGURED_MESSAGE };

  const supabase = await createClient();
  const { error } = await supabase
    .from("cities")
    .update({ is_active: isActive })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath("/admin/cities");
  revalidatePath("/cars");
  return { error: null };
}
