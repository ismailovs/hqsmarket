import type { SearchResult } from "@arzonqurilish/shared";

export async function searchProducts(params: {
  q: string;
  cityId?: string;
  categoryId?: string;
  inStockOnly?: boolean;
  deliveryOnly?: boolean;
  lat?: number;
  lng?: number;
  limit?: number;
}): Promise<SearchResult[]> {
  const searchParams = new URLSearchParams({ q: params.q });
  if (params.cityId) searchParams.set("cityId", params.cityId);
  if (params.categoryId) searchParams.set("categoryId", params.categoryId);
  if (params.inStockOnly) searchParams.set("inStockOnly", "true");
  if (params.deliveryOnly) searchParams.set("deliveryOnly", "true");
  if (params.lat) searchParams.set("lat", String(params.lat));
  if (params.lng) searchParams.set("lng", String(params.lng));
  if (params.limit) searchParams.set("limit", String(params.limit));

  const res = await fetch(`/api/search?${searchParams}`);
  if (!res.ok) throw new Error("Search failed");
  return res.json();
}

export async function getCategories() {
  const res = await fetch("/api/categories");
  if (!res.ok) throw new Error("Failed to load categories");
  return res.json();
}

export async function getCities() {
  const res = await fetch("/api/cities");
  if (!res.ok) throw new Error("Failed to load cities");
  return res.json();
}

export async function createOrder(payload: unknown) {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Order failed");
  return res.json();
}

export async function createLead(payload: unknown) {
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Lead failed");
  return res.json();
}
