import { NextResponse } from "next/server";
import { createOrderSchema } from "@arzonqurilish/shared";
import { createServiceClient } from "@/lib/supabase";

export async function GET(request: Request) {
  const telegramUserId = new URL(request.url).searchParams.get("telegramUserId");
  if (!telegramUserId) return NextResponse.json({ error: "Missing telegramUserId" }, { status: 400 });

  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*, store:stores(name), order_items(*)")
    .eq("telegram_user_id", Number(telegramUserId))
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data ?? []);
}

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = createOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = createServiceClient();
  const input = parsed.data;

  const { data: storeProducts, error: spError } = await supabase
    .from("store_products")
    .select("id, price, store_id, product:products(name_uz, unit)")
    .in("id", input.items.map((i) => i.store_product_id));

  if (spError) return NextResponse.json({ error: spError.message }, { status: 500 });

  const itemRows = input.items.map((item) => {
    const sp = storeProducts!.find((p) => p.id === item.store_product_id)!;
    const product = sp.product as unknown as { name_uz: string; unit: string };
    const unitPrice = Number(sp.price);
    return {
      store_product_id: item.store_product_id,
      product_name: product.name_uz,
      unit: product.unit,
      quantity: item.quantity,
      unit_price: unitPrice,
      total_price: unitPrice * item.quantity,
    };
  });

  const total = itemRows.reduce((sum, row) => sum + row.total_price, 0);

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      telegram_user_id: input.telegram_user_id,
      store_id: input.store_id,
      delivery_type: input.delivery_type,
      delivery_address: input.delivery_address,
      phone: input.phone,
      notes: input.notes,
      total,
      status: "new",
    })
    .select("*")
    .single();

  if (orderError) return NextResponse.json({ error: orderError.message }, { status: 500 });

  const { error: itemsError } = await supabase.from("order_items").insert(
    itemRows.map((row) => ({ ...row, order_id: order.id }))
  );
  if (itemsError) return NextResponse.json({ error: itemsError.message }, { status: 500 });

  return NextResponse.json(order, { status: 201 });
}

export async function PATCH(request: Request) {
  const { orderId, status } = await request.json();
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select("*")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
