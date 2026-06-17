import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const storeId = new URL(request.url).searchParams.get("storeId");
  const supabase = createServiceClient();
  let query = supabase
    .from("complaints")
    .select("*, store:stores(name)")
    .order("created_at", { ascending: false });
  if (storeId) query = query.eq("store_id", storeId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}
