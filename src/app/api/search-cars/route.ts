import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q || q.length < 2) {
    return NextResponse.json({ results: [] });
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.json({ results: [] });
  }

  // PostgREST's .or() filter string treats commas/parens as syntax — strip
  // them so a crafted query can't inject extra filter clauses.
  const safeQ = q.replace(/[,()]/g, "");
  if (!safeQ) {
    return NextResponse.json({ results: [] });
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("car_models")
    .select("id, brand, model, variant, image_url, base_price")
    .eq("is_active", true)
    .or(`brand.ilike.%${safeQ}%,model.ilike.%${safeQ}%,variant.ilike.%${safeQ}%`)
    .limit(8);

  if (error) {
    return NextResponse.json({ results: [] });
  }

  return NextResponse.json({ results: data });
}
