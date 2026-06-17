import { NextResponse } from "next/server";
import { buildSearchQueries } from "@arzonqurilish/shared";
import type { SearchResult } from "@arzonqurilish/shared";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  if (!q) return NextResponse.json({ error: "Missing q" }, { status: 400 });

  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 20;
  const supabase = createServiceClient();
  const merged = new Map<string, SearchResult>();

  for (const searchQuery of buildSearchQueries(q, "uz")) {
    const { data, error } = await supabase.rpc("search_products", {
      search_query: searchQuery,
      p_city_id: searchParams.get("cityId") || null,
      p_category_id: searchParams.get("categoryId") || null,
      p_in_stock_only: searchParams.get("inStockOnly") === "true",
      p_delivery_only: searchParams.get("deliveryOnly") === "true",
      p_user_lat: searchParams.get("lat") ? Number(searchParams.get("lat")) : null,
      p_user_lng: searchParams.get("lng") ? Number(searchParams.get("lng")) : null,
      p_limit: limit,
    });

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    for (const row of (data ?? []) as SearchResult[]) {
      merged.set(row.store_product_id, row);
    }
    if (merged.size >= limit) break;
  }

  const results = Array.from(merged.values())
    .sort((a, b) => Number(a.price) - Number(b.price))
    .slice(0, limit);

  return NextResponse.json(results);
}
