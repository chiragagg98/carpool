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

// Everything the console dashboard needs in one pass.
export async function getAdminOverview() {
  const supabase = await createClient();

  const [
    { count: totalUsers },
    { data: pools },
    { data: pledges },
    { count: carCount },
  ] = await Promise.all([
    supabase.from("profiles").select("*", { count: "exact", head: true }),
    supabase.from("pool_summary").select("*").order("pledge_count", { ascending: false }),
    supabase.from("pledges").select("status, needs_financing, has_exchange"),
    supabase.from("car_models").select("*", { count: "exact", head: true }).eq("is_active", true),
  ]);

  const allPools = pools ?? [];
  const allPledges = pledges ?? [];
  const active = allPledges.filter((p) => p.status !== "withdrawn");

  // Pools that have hit their number and are waiting on us to go negotiate —
  // the queue the team actually works from.
  const needsAction = allPools.filter((p) => p.status === "threshold_reached");
  const closeToThreshold = allPools.filter(
    (p) =>
      p.status === "collecting" &&
      p.threshold > 0 &&
      p.pledge_count / p.threshold >= 0.6
  );

  return {
    totalUsers: totalUsers ?? 0,
    activeCars: carCount ?? 0,
    activePledges: active.length,
    confirmedPledges: active.filter((p) => p.status === "confirmed").length,
    totalPools: allPools.length,
    needsAction,
    closeToThreshold,
    topPools: allPools.filter((p) => p.pledge_count > 0).slice(0, 5),
    financingShare: active.length
      ? Math.round((active.filter((p) => p.needs_financing).length / active.length) * 100)
      : 0,
    exchangeShare: active.length
      ? Math.round((active.filter((p) => p.has_exchange).length / active.length) * 100)
      : 0,
  };
}

// Every pledge with its buyer and pool, for the contact list the team works
// from when a deal is being negotiated.
export async function getAllPledgesDetailed() {
  const supabase = await createClient();

  const { data: pledges, error } = await supabase
    .from("pledges")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("getAllPledgesDetailed", error.message);
    return [];
  }
  if (!pledges.length) return [];

  const [{ data: profiles }, { data: pools }] = await Promise.all([
    supabase.from("profiles").select("*").in("id", pledges.map((p) => p.user_id)),
    supabase.from("pool_summary").select("*").in("id", pledges.map((p) => p.pool_id)),
  ]);

  const profileById = new Map((profiles ?? []).map((p) => [p.id, p]));
  const poolById = new Map((pools ?? []).map((p) => [p.id, p]));

  return pledges.map((pledge) => ({
    ...pledge,
    profile: profileById.get(pledge.user_id) ?? null,
    pool: poolById.get(pledge.pool_id) ?? null,
  }));
}

// Admins are listed separately and always in full, so the set of people
// with access is reviewable at a glance rather than buried in search.
export async function getUsersForAdmin(query?: string) {
  const supabase = await createClient();

  const { data: admins } = await supabase
    .from("profiles")
    .select("*")
    .eq("role", "admin")
    .order("created_at");

  let listQuery = supabase.from("profiles").select("*").eq("role", "user");

  const q = query?.trim();
  if (q) {
    const safe = q.replace(/[,()]/g, "");
    listQuery = listQuery.or(
      `email.ilike.%${safe}%,full_name.ilike.%${safe}%,phone.ilike.%${safe}%`
    );
  }

  const { data: users, count } = await listQuery
    .order("created_at", { ascending: false })
    .limit(50);

  const { count: totalUsers } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true })
    .eq("role", "user");

  return {
    admins: admins ?? [],
    users: users ?? [],
    shown: users?.length ?? count ?? 0,
    totalUsers: totalUsers ?? 0,
    isSearching: Boolean(q),
  };
}

export async function getAuditLog(limit = 100) {
  const supabase = await createClient();

  const { data: entries, error } = await supabase
    .from("admin_audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("getAuditLog", error.message);
    return [];
  }
  if (!entries.length) return [];

  const ids = [
    ...new Set(
      entries.flatMap((e) => [e.actor_id, e.target_user_id]).filter(Boolean)
    ),
  ] as string[];

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .in("id", ids.length ? ids : ["00000000-0000-0000-0000-000000000000"]);

  const byId = new Map((profiles ?? []).map((p) => [p.id, p]));

  return entries.map((e) => ({
    ...e,
    actor: e.actor_id ? byId.get(e.actor_id) ?? null : null,
    target: e.target_user_id ? byId.get(e.target_user_id) ?? null : null,
  }));
}

export async function getAllCities() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("cities")
    .select("*")
    .order("name");

  if (error) {
    console.error("getAllCities", error.message);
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

/** Leads Covi collected in chat. Admin-only by RLS (migration 0011). */
export async function getChatLeads() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("chat_leads")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    // Most likely cause: migration 0011 hasn't been applied yet.
    console.error("getChatLeads", error.message);
    return null;
  }
  return data;
}
