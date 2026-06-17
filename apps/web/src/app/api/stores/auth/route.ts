import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId");
  const apiKey = searchParams.get("apiKey");

  if (!storeId || !apiKey) {
    return NextResponse.json({ error: "storeId and apiKey required" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, phone, address, is_active, status, city:cities(name_uz)")
    .eq("id", storeId)
    .eq("api_key", apiKey)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Invalid store or API key" }, { status: 401 });
  }

  return NextResponse.json(data);
}

async function verifyStoreAccess(supabase: ReturnType<typeof createServiceClient>, storeId: string, apiKey: string) {
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, phone, address, is_active, status, city:cities(name_uz)")
    .eq("id", storeId)
    .eq("api_key", apiKey)
    .single();

  if (error || !data) return null;
  return data;
}

export async function PATCH(request: Request) {
  const { storeId, apiKey, is_active } = await request.json();

  if (!storeId || !apiKey || typeof is_active !== "boolean") {
    return NextResponse.json({ error: "storeId, apiKey and is_active required" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const current = await verifyStoreAccess(supabase, storeId, apiKey);
  if (!current) {
    return NextResponse.json({ error: "Invalid store or API key" }, { status: 401 });
  }

  const { data: updated, error } = await supabase
    .from("stores")
    .update({
      is_active,
      status: is_active ? "approved" : "suspended",
    })
    .eq("id", storeId)
    .select("id, name, phone, address, is_active, status")
    .single();

  if (error || !updated) {
    return NextResponse.json({ error: error?.message ?? "Update failed" }, { status: 500 });
  }

  return NextResponse.json({
    ...updated,
    city: current.city,
  });
}

export async function DELETE(request: Request) {
  const { searchParams } = new URL(request.url);
  const storeId = searchParams.get("storeId");
  const apiKey = searchParams.get("apiKey");

  if (!storeId || !apiKey) {
    return NextResponse.json({ error: "storeId and apiKey required" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const current = await verifyStoreAccess(supabase, storeId, apiKey);
  if (!current) {
    return NextResponse.json({ error: "Invalid store or API key" }, { status: 401 });
  }

  const { error } = await supabase.from("stores").delete().eq("id", storeId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
