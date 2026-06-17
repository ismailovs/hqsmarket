import type { Language, SearchResult } from "@arzonqurilish/shared";
import { buildSearchQueries } from "@arzonqurilish/shared";
import { supabase } from "../db.js";

export async function upsertUser(telegramId: number, data: Partial<{
  language: Language;
  city_id: string;
  district_id: string;
  lat: number;
  lng: number;
  phone: string;
}>) {
  const { data: user, error } = await supabase
    .from("users")
    .upsert({ telegram_id: telegramId, ...data }, { onConflict: "telegram_id" })
    .select("*")
    .single();
  if (error) throw error;
  return user;
}

export async function getUser(telegramId: number) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getCities() {
  const { data, error } = await supabase
    .from("cities")
    .select("id, name_uz, name_ru, region_id")
    .order("name_uz");
  if (error) throw error;
  return data ?? [];
}

export async function searchProducts(
  query: string,
  opts: {
    cityId?: string | null;
    categoryId?: string | null;
    inStockOnly?: boolean;
    deliveryOnly?: boolean;
    lat?: number | null;
    lng?: number | null;
    limit?: number;
    lang?: Language;
  } = {}
): Promise<SearchResult[]> {
  const limit = opts.limit ?? 10;
  const lang = opts.lang ?? "uz";
  const searchTerms = buildSearchQueries(query, lang);
  const merged = new Map<string, SearchResult>();

  for (const searchQuery of searchTerms) {
    const { data, error } = await supabase.rpc("search_products", {
      search_query: searchQuery,
      p_city_id: opts.cityId ?? null,
      p_category_id: opts.categoryId ?? null,
      p_in_stock_only: opts.inStockOnly ?? true,
      p_delivery_only: opts.deliveryOnly ?? false,
      p_user_lat: opts.lat ?? null,
      p_user_lng: opts.lng ?? null,
      p_limit: limit,
    });
    if (error) throw error;

    for (const row of (data ?? []) as SearchResult[]) {
      merged.set(row.store_product_id, row);
    }
    if (merged.size >= limit) break;
  }

  return Array.from(merged.values())
    .sort((a, b) => Number(a.price) - Number(b.price))
    .slice(0, limit);
}

export interface MultiSearchStoreGroup {
  store_id: string;
  store_name: string;
  store_phone: string;
  store_address: string;
  lat: number;
  lng: number;
  store_rating_avg: number;
  delivery_available: boolean;
  distance_km: number | null;
  items: SearchResult[];
  items_found: number;
  items_total: number;
  total_price: number;
}

export async function searchMultiProductsGrouped(
  userQueries: string[],
  opts: {
    cityId?: string | null;
    lat?: number | null;
    lng?: number | null;
    limit?: number;
    lang?: Language;
  } = {}
): Promise<MultiSearchStoreGroup[]> {
  const lang = opts.lang ?? "uz";
  const storeLimit = opts.limit ?? 5;

  type StoreAccumulator = {
    meta: SearchResult;
    byQuery: Map<string, SearchResult>;
  };

  const stores = new Map<string, StoreAccumulator>();

  for (const userQuery of userQueries) {
    const hits = await searchProducts(userQuery, { ...opts, lang, limit: 5 });
    for (const hit of hits) {
      let acc = stores.get(hit.store_id);
      if (!acc) {
        acc = { meta: hit, byQuery: new Map() };
        stores.set(hit.store_id, acc);
      }

      const previous = acc.byQuery.get(userQuery);
      if (!previous || Number(hit.price) < Number(previous.price)) {
        acc.byQuery.set(userQuery, hit);
      }
    }
  }

  return Array.from(stores.values())
    .map((acc) => {
      const items = Array.from(acc.byQuery.values()).sort((a, b) => Number(a.price) - Number(b.price));
      const total_price = items.reduce((sum, item) => sum + Number(item.price), 0);

      return {
        store_id: acc.meta.store_id,
        store_name: acc.meta.store_name,
        store_phone: acc.meta.store_phone,
        store_address: acc.meta.store_address,
        lat: acc.meta.lat,
        lng: acc.meta.lng,
        store_rating_avg: Number(acc.meta.store_rating_avg),
        delivery_available: acc.meta.delivery_available,
        distance_km: acc.meta.distance_km,
        items,
        items_found: items.length,
        items_total: userQueries.length,
        total_price,
      };
    })
    .filter((group) => group.items_found > 0)
    .sort((a, b) => b.items_found - a.items_found || a.total_price - b.total_price)
    .slice(0, storeLimit);
}

export async function searchMultiProducts(
  queries: string[],
  opts: { cityId?: string | null; lat?: number | null; lng?: number | null; limit?: number; lang?: Language } = {}
) {
  const expanded = queries.flatMap((query) => buildSearchQueries(query, opts.lang ?? "uz").slice(0, 3));
  const uniqueQueries = Array.from(new Set(expanded));

  const { data, error } = await supabase.rpc("search_multi_products", {
    search_queries: uniqueQueries.length ? uniqueQueries : queries,
    p_city_id: opts.cityId ?? null,
    p_user_lat: opts.lat ?? null,
    p_user_lng: opts.lng ?? null,
    p_limit: opts.limit ?? 5,
  });
  if (error) throw error;
  return data ?? [];
}

export async function getStoreProductSearchResult(
  storeProductId: string,
  opts: { lat?: number | null; lng?: number | null } = {}
): Promise<SearchResult | null> {
  const { data: sp, error } = await supabase
    .from("store_products")
    .select(
      `id, price, price_bulk, bulk_min_qty, stock_qty, in_stock, updated_at,
       product:products(id, name_uz, name_ru, brand, unit, category:categories(name_uz, name_ru)),
       store:stores(id, name, phone, address, landmark, lat, lng, delivery_available, rating_avg)`
    )
    .eq("id", storeProductId)
    .single();

  if (error || !sp) return null;

  const product = sp.product as unknown as {
    id: string;
    name_uz: string;
    name_ru: string;
    brand: string | null;
    unit: string;
    category: { name_uz: string; name_ru: string };
  };
  const store = sp.store as unknown as {
    id: string;
    name: string;
    phone: string;
    address: string;
    landmark: string | null;
    lat: number;
    lng: number;
    delivery_available: boolean;
    rating_avg: number;
  };

  let distance_km: number | null = null;
  if (opts.lat != null && opts.lng != null) {
    const R = 6371;
    const dLat = ((store.lat - opts.lat) * Math.PI) / 180;
    const dLng = ((store.lng - opts.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((opts.lat * Math.PI) / 180) *
        Math.cos((store.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    distance_km = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  return {
    store_product_id: sp.id,
    product_id: product.id,
    store_id: store.id,
    product_name_uz: product.name_uz,
    product_name_ru: product.name_ru,
    brand: product.brand,
    unit: product.unit,
    category_name_uz: product.category.name_uz,
    category_name_ru: product.category.name_ru,
    store_name: store.name,
    store_phone: store.phone,
    store_address: store.address,
    store_landmark: store.landmark,
    lat: store.lat,
    lng: store.lng,
    price: Number(sp.price),
    price_bulk: sp.price_bulk != null ? Number(sp.price_bulk) : null,
    bulk_min_qty: sp.bulk_min_qty,
    stock_qty: sp.stock_qty,
    in_stock: sp.in_stock,
    updated_at: sp.updated_at,
    distance_km,
    delivery_available: store.delivery_available,
    store_rating_avg: Number(store.rating_avg),
  };
}

export async function createLead(input: {
  telegram_user_id: number;
  store_id: string;
  store_product_id?: string;
  product_name: string;
  quantity?: number;
  phone?: string;
  message?: string;
}) {
  const { data, error } = await supabase.from("leads").insert(input).select("*").single();
  if (error) throw error;
  return data;
}

export async function createOrder(input: {
  telegram_user_id: number;
  store_id: string;
  delivery_type: "pickup" | "delivery";
  delivery_address?: string;
  phone: string;
  notes?: string;
  items: { store_product_id: string; quantity: number }[];
}) {
  const { data: storeProducts, error: spError } = await supabase
    .from("store_products")
    .select("id, price, product:products(name_uz, name_ru, unit)")
    .in("id", input.items.map((i) => i.store_product_id));

  if (spError) throw spError;
  if (!storeProducts?.length) throw new Error("Products not found");

  const itemRows = input.items.map((item) => {
    const sp = storeProducts.find((p: { id: string }) => p.id === item.store_product_id);
    if (!sp) throw new Error(`Product ${item.store_product_id} not found`);
    const product = sp.product as unknown as { name_uz: string; name_ru: string; unit: string };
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

  if (orderError) throw orderError;

  const { error: itemsError } = await supabase.from("order_items").insert(
    itemRows.map((row) => ({ ...row, order_id: order.id }))
  );
  if (itemsError) throw itemsError;

  return order;
}

export async function getStore(storeId: string) {
  const { data, error } = await supabase.from("stores").select("*").eq("id", storeId).single();
  if (error) throw error;
  return data;
}

export async function getOwnedStores(telegramId: number) {
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, api_key, status, is_active")
    .eq("owner_telegram_id", telegramId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getPendingStoreApplication(telegramId: number) {
  const { data, error } = await supabase
    .from("store_applications")
    .select("id, name, shop_name, status")
    .eq("owner_telegram_id", telegramId)
    .eq("status", "pending")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getUserOrders(telegramId: number) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, store:stores(name), order_items(*)")
    .eq("telegram_user_id", telegramId)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error) throw error;
  return data ?? [];
}

export async function submitStoreApplication(input: {
  name: string;
  shop_name: string;
  organization_name: string;
  address: string;
  landmark: string;
  contact_person: string;
  phone: string;
  city_id: string;
  owner_telegram_id: number;
  oferta_version?: string;
  oferta_accepted_at?: string;
}) {
  const { data, error } = await supabase.from("store_applications").insert(input).select("*").single();
  if (error) throw error;
  return data;
}

export async function createComplaint(input: {
  telegram_user_id: number;
  store_id: string;
  store_product_id?: string;
  message: string;
}) {
  const { data, error } = await supabase.from("complaints").insert(input).select("*").single();
  if (error) throw error;
  return data;
}

export async function updateOrderStatus(orderId: string, status: string) {
  const { data, error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .select("*, store:stores(name, owner_telegram_id)")
    .single();
  if (error) throw error;
  return data;
}

export async function getOrder(orderId: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), store:stores(name, owner_telegram_id)")
    .eq("id", orderId)
    .single();
  if (error) throw error;
  return data;
}
