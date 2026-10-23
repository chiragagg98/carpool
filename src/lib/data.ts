import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Until Supabase is connected these return empty results instead of
// throwing, so the app stays browsable while you wire up a project.

export async function getActiveCarModels(filters?: {
  brand?: string;
  bodyType?: string;
}) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  let query = supabase.from("car_models").select("*").eq("is_active", true);

  if (filters?.brand) query = query.eq("brand", filters.brand);
  if (filters?.bodyType) query = query.eq("body_type", filters.bodyType);

  const { data, error } = await query.order("brand").order("model");

  if (error) {
    console.error("getActiveCarModels", error.message);
    return [];
  }
  return data;
}

// Collapses the flat car_models table into model groups, each holding its
// variants. No schema change needed — (brand, model, variant) rows already
// carry the hierarchy, it just wasn't surfaced.
export async function getCarsGroupedByModel(filters?: {
  brand?: string;
  bodyType?: string;
}) {
  const cars = await getActiveCarModels(filters);

  const groups = new Map<
    string,
    {
      key: string;
      brand: string;
      model: string;
      bodyType: string | null;
      imageUrl: string | null;
      minPrice: number;
      maxPrice: number;
      fuelTypes: string[];
      variants: typeof cars;
    }
  >();

  for (const car of cars) {
    const key = `${car.brand}|${car.model}`;
    const existing = groups.get(key);

    if (!existing) {
      groups.set(key, {
        key,
        brand: car.brand,
        model: car.model,
        bodyType: car.body_type,
        imageUrl: car.image_url,
        minPrice: car.base_price,
        maxPrice: car.base_price,
        fuelTypes: car.fuel_type ? [car.fuel_type] : [],
        variants: [car],
      });
      continue;
    }

    existing.variants.push(car);
    existing.minPrice = Math.min(existing.minPrice, car.base_price);
    existing.maxPrice = Math.max(existing.maxPrice, car.base_price);
    existing.imageUrl = existing.imageUrl ?? car.image_url;
    if (car.fuel_type && !existing.fuelTypes.includes(car.fuel_type)) {
      existing.fuelTypes.push(car.fuel_type);
    }
  }

  // Cheapest variant first inside each model.
  for (const g of groups.values()) {
    g.variants.sort((a, b) => a.base_price - b.base_price);
  }

  return [...groups.values()];
}

// Shown in the search dropdown before the user types anything. Sourced
// straight from the active catalogue — we don't track search volume, so
// this is a curated list rather than a "most searched" ranking.
export async function getRecommendedCars(limit = 5) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("id, brand, model, variant, base_price, image_url")
    .eq("is_active", true)
    .order("brand")
    .limit(limit);

  if (error) {
    console.error("getRecommendedCars", error.message);
    return [];
  }
  return data;
}

// Powers the "shop by brand / body type" mega menu. Returns the distinct
// values actually present in the catalogue so the menu never links to an
// empty result set.
export async function getCatalogueFacets() {
  if (!isSupabaseConfigured()) return { brands: [], bodyTypes: [] };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("brand, body_type")
    .eq("is_active", true);

  if (error) {
    console.error("getCatalogueFacets", error.message);
    return { brands: [], bodyTypes: [] };
  }

  const brands = [...new Set(data.map((r) => r.brand))].sort();
  const bodyTypes = [
    ...new Set(data.map((r) => r.body_type).filter((b): b is string => Boolean(b))),
  ].sort();

  return { brands, bodyTypes };
}

export async function getCarModel(id: string) {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("getCarModel", error.message);
    return null;
  }
  return data;
}

export async function getActiveCities() {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .eq("is_active", true)
    .order("name");

  if (error) {
    console.error("getActiveCities", error.message);
    return [];
  }
  return data;
}

export async function getActivePools(limit = 6) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("*")
    .in("status", ["collecting", "threshold_reached"])
    .order("pledge_count", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getActivePools", error.message);
    return [];
  }
  return data;
}

export async function getPool(id: string) {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("getPool", error.message);
    return null;
  }
  return data;
}

export async function getPoolsForCarModel(carModelId: string) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("*")
    .eq("car_model_id", carModelId)
    .in("status", ["collecting", "threshold_reached"])
    .order("target_month");

  if (error) {
    console.error("getPoolsForCarModel", error.message);
    return [];
  }
  return data;
}

export async function getReferralCount(poolId: string, userId: string) {
  if (!isSupabaseConfigured()) return 0;

  const supabase = await createClient();
  const { count, error } = await supabase
    .from("pledges")
    .select("*", { count: "exact", head: true })
    .eq("pool_id", poolId)
    .eq("referred_by_user_id", userId)
    .neq("status", "withdrawn");

  if (error) {
    console.error("getReferralCount", error.message);
    return 0;
  }
  return count ?? 0;
}

export async function getMyPledgeForPool(userId: string, poolId: string) {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pledges")
    .select("*")
    .eq("pool_id", poolId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("getMyPledgeForPool", error.message);
    return null;
  }
  return data;
}

export async function getMyPledges(userId: string) {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data: pledges, error } = await supabase
    .from("pledges")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getMyPledges", error.message);
    return [];
  }
  if (pledges.length === 0) return [];

  const poolIds = pledges.map((p) => p.pool_id);
  const { data: pools, error: poolsError } = await supabase
    .from("pool_summary")
    .select("*")
    .in("id", poolIds);

  if (poolsError) {
    console.error("getMyPledges pools", poolsError.message);
    return [];
  }

  const poolById = new Map(pools.map((p) => [p.id, p]));
  return pledges.map((pledge) => ({
    ...pledge,
    pool: poolById.get(pledge.pool_id) ?? null,
  }));
}
