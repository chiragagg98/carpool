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

/**
 * Feeds the header search dropdown. The design shows "Recommended pools"
 * with a % full, so this returns live pools first and only falls back to
 * bare catalogue entries when nothing is pooling yet.
 */
export async function getRecommendedPools(limit = 4) {
  const { listings } = await getBrowseListings({ limit });
  return listings.map(({ car, pool, progress }) => ({
    id: car.id,
    name: `${car.brand} ${car.model} ${car.variant}`,
    base_price: car.base_price,
    image_url: car.image_url,
    percentFull: pool ? Math.min(100, Math.round(progress * 100)) : null,
  }));
}

export type RecommendedPool = Awaited<ReturnType<typeof getRecommendedPools>>[number];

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

export const BUDGET_BANDS = [
  { value: "0-800000", label: "Under ₹8L" },
  { value: "800000-1200000", label: "₹8L – ₹12L" },
  { value: "1200000-1800000", label: "₹12L – ₹18L" },
  { value: "1800000-99999999", label: "Above ₹18L" },
] as const;

export type BrowseFilters = {
  body?: string;
  fuel?: string;
  transmission?: string;
  seating?: string;
  budget?: string;
  sort?: string;
  limit?: number;
};

/**
 * Browse listings: every car a buyer can pledge on, carrying its live pool
 * if one is open. Cars without a pool still appear — they're the ones a
 * buyer can start — so the grid stays useful while pools are still sparse.
 */
export async function getBrowseListings(filters: BrowseFilters = {}) {
  if (!isSupabaseConfigured()) return { listings: [], total: 0 };

  const supabase = await createClient();
  let query = supabase.from("car_models").select("*", { count: "exact" }).eq("is_active", true);

  if (filters.body) query = query.eq("body_type", filters.body);
  if (filters.fuel) query = query.eq("fuel_type", filters.fuel);
  if (filters.transmission) query = query.eq("transmission", filters.transmission);
  if (filters.seating) query = query.eq("seating", Number(filters.seating));

  if (filters.budget) {
    const [min, max] = filters.budget.split("-").map(Number);
    if (Number.isFinite(min) && Number.isFinite(max)) {
      query = query.gte("base_price", min).lte("base_price", max);
    }
  }

  const { data: cars, count, error } = await query.order("base_price");

  if (error) {
    console.error("getBrowseListings", error.message);
    return { listings: [], total: 0 };
  }

  // Attach the most-subscribed open pool for each car.
  const { data: pools } = await supabase
    .from("pool_summary")
    .select("*")
    .in("status", ["collecting", "threshold_reached"])
    .order("pledge_count", { ascending: false });

  const poolByCar = new Map<string, NonNullable<typeof pools>[number]>();
  for (const pool of pools ?? []) {
    if (!poolByCar.has(pool.car_model_id)) poolByCar.set(pool.car_model_id, pool);
  }

  let listings = cars.map((car) => {
    const pool = poolByCar.get(car.id) ?? null;
    const progress = pool && pool.threshold > 0 ? pool.pledge_count / pool.threshold : 0;
    return { car, pool, progress };
  });

  switch (filters.sort) {
    case "price-asc":
      listings.sort((a, b) => a.car.base_price - b.car.base_price);
      break;
    case "price-desc":
      listings.sort((a, b) => b.car.base_price - a.car.base_price);
      break;
    case "joined":
      listings.sort((a, b) => (b.pool?.pledge_count ?? 0) - (a.pool?.pledge_count ?? 0));
      break;
    default:
      // "Closest to target" — pools nearest their minimum first, then the rest.
      listings.sort((a, b) => b.progress - a.progress);
  }

  const total = count ?? listings.length;
  if (filters.limit) listings = listings.slice(0, filters.limit);

  return { listings, total };
}

/** Distinct spec values actually present, so no filter renders empty. */
export async function getBrowseFacets() {
  if (!isSupabaseConfigured()) {
    return { bodyTypes: [], fuelTypes: [], transmissions: [], seats: [] };
  }

  const supabase = await createClient();

  const uniq = <T,>(vals: (T | null | undefined)[]) =>
    [...new Set(vals.filter((v): v is T => v !== null && v !== undefined))];

  // Core specs and the newer ones are fetched separately on purpose. If
  // transmission/seating were in the same select, a database that hasn't
  // had 0010 applied would fail the whole query and silently drop the body
  // and fuel filters too. Split, the optional pair just comes back empty.
  const { data: core, error } = await supabase
    .from("car_models")
    .select("body_type, fuel_type")
    .eq("is_active", true);

  if (error) {
    console.error("getBrowseFacets core", error.message);
    return { bodyTypes: [], fuelTypes: [], transmissions: [], seats: [] };
  }

  const { data: specs, error: specsError } = await supabase
    .from("car_models")
    .select("transmission, seating")
    .eq("is_active", true);

  if (specsError) {
    console.warn("getBrowseFacets specs (run migration 0010):", specsError.message);
  }

  return {
    bodyTypes: uniq(core.map((r) => r.body_type)).sort(),
    fuelTypes: uniq(core.map((r) => r.fuel_type)).sort(),
    transmissions: uniq((specs ?? []).map((r) => r.transmission)).sort(),
    seats: uniq((specs ?? []).map((r) => r.seating)).sort((a, b) => a - b),
  };
}

// Homepage headline numbers. Everything here is counted from real rows —
// the pool_summary view is publicly readable, so no privileged access is
// needed. Returns zeros before launch rather than placeholder figures:
// publishing "1,200+ buyers" with an empty table is a claim about the
// business, and a footnote doesn't make it true.
export async function getPlatformStats() {
  const empty = {
    totalPledges: 0,
    activePools: 0,
    dealsSecured: 0,
    avgSaving: null as number | null,
  };
  if (!isSupabaseConfigured()) return empty;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("status, pledge_count, base_price, final_price");

  if (error) {
    console.error("getPlatformStats", error.message);
    return empty;
  }

  const closed = data.filter(
    (p) => p.status === "deal_secured" || p.status === "completed"
  );

  // Only count a saving where a real negotiated price was recorded.
  const savings = closed
    .filter((p) => typeof p.final_price === "number" && p.final_price < p.base_price)
    .map((p) => p.base_price - (p.final_price as number));

  return {
    totalPledges: data.reduce((sum, p) => sum + p.pledge_count, 0),
    activePools: data.filter(
      (p) => p.status === "collecting" || p.status === "threshold_reached"
    ).length,
    dealsSecured: closed.length,
    avgSaving: savings.length
      ? Math.round(savings.reduce((a, b) => a + b, 0) / savings.length)
      : null,
  };
}

// The pool nearest its minimum — the one worth showing off in the hero.
// Requires at least one pledge: a flagship card reading "0 of 10 joined"
// argues against the product, so we show the start-one-yourself state
// instead until a pool has real traction.
export async function getFeaturedPool() {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("*")
    .in("status", ["collecting", "threshold_reached"])
    .gt("pledge_count", 0)
    .order("pledge_count", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error("getFeaturedPool", error.message);
    return null;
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
