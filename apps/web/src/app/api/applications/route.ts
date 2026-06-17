import { NextResponse } from "next/server";
import { storeApprovedMessage } from "@arzonqurilish/shared";
import { createServiceClient } from "@/lib/supabase";
import { sendTelegramMessage } from "@/lib/telegram-notify";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("store_applications")
    .select("*, city:cities(name_uz, name_ru)")
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function PATCH(request: Request) {
  const { applicationId, status, storeData } = await request.json();
  const supabase = createServiceClient();

  const { data: app, error: appError } = await supabase
    .from("store_applications")
    .update({ status })
    .eq("id", applicationId)
    .select("*, city:cities(name_uz, name_ru)")
    .single();

  if (appError) return NextResponse.json({ error: appError.message }, { status: 500 });

  if (status === "approved" && storeData) {
    const { data: store, error: storeError } = await supabase
      .from("stores")
      .insert({
        ...storeData,
        organization_name: storeData.organization_name ?? app.organization_name,
        landmark: storeData.landmark ?? app.landmark,
        contact_person: storeData.contact_person ?? app.contact_person,
        owner_telegram_id: app.owner_telegram_id,
        status: "approved",
        api_key: `key-${crypto.randomUUID().slice(0, 8)}`,
      })
      .select("*")
      .single();
    if (storeError) return NextResponse.json({ error: storeError.message }, { status: 500 });

    const webAppUrl = (process.env.WEB_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
    const adminUrl = `${webAppUrl}/admin/store?storeId=${store.id}&apiKey=${encodeURIComponent(store.api_key)}`;

    await sendTelegramMessage(app.owner_telegram_id, storeApprovedMessage("uz", {
      storeName: store.name,
      apiKey: store.api_key,
      adminUrl,
    }), { parseMode: "HTML" });

    return NextResponse.json({ application: app, store, adminUrl });
  }

  return NextResponse.json(app);
}
