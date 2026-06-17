import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const storeId = new URL(request.url).searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ error: "Missing storeId" }, { status: 400 });

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("store_products")
    .select("*, product:products(*, category:categories(name_uz, name_ru))")
    .eq("store_id", storeId)
    .order("updated_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const { id, storeId, apiKey, price, stock_qty, in_stock, price_bulk } = body;

  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  if (!storeId || !apiKey) {
    return NextResponse.json({ error: "storeId and apiKey required" }, { status: 401 });
  }

  const supabase = createServiceClient();

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id")
    .eq("id", storeId)
    .eq("api_key", apiKey)
    .single();

  if (storeError || !store) {
    return NextResponse.json({ error: "Invalid store or API key" }, { status: 401 });
  }

  const { data: existing, error: existingError } = await supabase
    .from("store_products")
    .select("store_id")
    .eq("id", id)
    .single();

  if (existingError || !existing || existing.store_id !== storeId) {
    return NextResponse.json({ error: "Product not found for this store" }, { status: 403 });
  }

  const updates: Record<string, unknown> = {};
  if (price !== undefined) {
    const parsedPrice = Number(price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }
    updates.price = parsedPrice;
  }
  if (stock_qty !== undefined) {
    const parsedStock = Number(stock_qty);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      return NextResponse.json({ error: "Invalid stock_qty" }, { status: 400 });
    }
    updates.stock_qty = parsedStock;
  }
  if (in_stock !== undefined) updates.in_stock = Boolean(in_stock);
  if (price_bulk !== undefined) {
    const parsedBulk = price_bulk === null ? null : Number(price_bulk);
    if (parsedBulk !== null && (!Number.isFinite(parsedBulk) || parsedBulk < 0)) {
      return NextResponse.json({ error: "Invalid price_bulk" }, { status: 400 });
    }
    updates.price_bulk = parsedBulk;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No valid updates" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("store_products")
    .update(updates)
    .eq("id", id)
    .select("*, product:products(*, category:categories(name_uz, name_ru))")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  const body = await request.json();
  const supabase = createServiceClient();
  const { data, error } = await supabase.from("store_products").insert(body).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const storeId = searchParams.get("storeId");
  const apiKey = searchParams.get("apiKey");

  if (!id || !storeId || !apiKey) {
    return NextResponse.json({ error: "id, storeId and apiKey required" }, { status: 400 });
  }

  const supabase = createServiceClient();

  const { data: store, error: storeError } = await supabase
    .from("stores")
    .select("id")
    .eq("id", storeId)
    .eq("api_key", apiKey)
    .single();

  if (storeError || !store) {
    return NextResponse.json({ error: "Invalid store or API key" }, { status: 401 });
  }

  const { data: existing, error: existingError } = await supabase
    .from("store_products")
    .select("store_id")
    .eq("id", id)
    .single();

  if (existingError || !existing || existing.store_id !== storeId) {
    return NextResponse.json({ error: "Product not found for this store" }, { status: 403 });
  }

  const { error } = await supabase.from("store_products").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
