import { createClient } from "@/lib/supabase/server";

export async function getAllPools() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("pool_summary")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getAllPools", error.message);
    return [];
  }
  return data;
}

export async function getPoolWithPledges(poolId: string) {
  const supabase = await createClient();

  const { data: pool, error: poolError } = await supabase
    .from("pool_summary")
    .select("*")
    .eq("id", poolId)
    .single();

  if (poolError || !pool) {
    console.error("getPoolWithPledges pool", poolError?.message);
    return null;
  }

  const { data: pledges, error: pledgesError } = await supabase
    .from("pledges")
    .select("*")
    .eq("pool_id", poolId)
    .order("created_at");

  if (pledgesError) {
    console.error("getPoolWithPledges pledges", pledgesError.message);
    return { pool, pledges: [] };
  }

  const userIds = pledges.map((p) => p.user_id);
  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("*")
    .in("id", userIds.length > 0 ? userIds : ["00000000-0000-0000-0000-000000000000"]);

  if (profilesError) {
    console.error("getPoolWithPledges profiles", profilesError.message);
  }

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
  const pledgesWithProfile = pledges.map((pledge) => ({
    ...pledge,
    profile: profileById.get(pledge.user_id) ?? null,
  }));

  return { pool, pledges: pledgesWithProfile };
}

export async function getAllCarModels() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("*")
    .order("brand")
    .order("model");

  if (error) {
    console.error("getAllCarModels", error.message);
    return [];
  }
  return data;
}

export async function getAnalyticsSummary() {
  const supabase = await createClient();

  const [{ count: totalUsers }, { data: pledgeRows, error: pledgeError }, { data: pools, error: poolsError }] =
    await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("pledges").select("user_id, status"),
      supabase.from("pool_summary").select("*"),
    ]);

  if (pledgeError) console.error("getAnalyticsSummary pledges", pledgeError.message);
  if (poolsError) console.error("getAnalyticsSummary pools", poolsError.message);

  const activePledges = (pledgeRows ?? []).filter((p) => p.status !== "withdrawn");
  const usersWithPledge = new Set(activePledges.map((p) => p.user_id)).size;
  const usersConfirmed = new Set(
    (pledgeRows ?? []).filter((p) => p.status === "confirmed").map((p) => p.user_id)
  ).size;

  const demandByModel = new Map<
    string,
    { brand: string; model: string; variant: string; total: number }
  >();
  const demandByCity = new Map<string, number>();

  for (const pool of pools ?? []) {
    const key = `${pool.brand}|${pool.model}|${pool.variant}`;
    const existing = demandByModel.get(key);
    demandByModel.set(key, {
      brand: pool.brand,
      model: pool.model,
      variant: pool.variant,
      total: (existing?.total ?? 0) + pool.pledge_count,
    });
    demandByCity.set(pool.city_name, (demandByCity.get(pool.city_name) ?? 0) + pool.pledge_count);
  }

  return {
    totalUsers: totalUsers ?? 0,
    usersWithPledge,
    usersConfirmed,
    demandByModel: [...demandByModel.values()].sort((a, b) => b.total - a.total),
    demandByCity: [...demandByCity.entries()]
      .map(([cityName, total]) => ({ cityName, total }))
      .sort((a, b) => b.total - a.total),
  };
}

export async function getCarModelAdmin(id: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("getCarModelAdmin", error.message);
    return null;
  }
  return data;
}
