import type { PartnerPriceItem } from "@arzonqurilish/shared";
import { parseImportCsv } from "@arzonqurilish/shared";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function findOrCreateCategory(name: string) {
  const slug = name.toLowerCase().replace(/[^a-z0-9\u0400-\u04ff]+/g, "-").slice(0, 50) || "boshqa";
  const { data: existing } = await supabase.from("categories").select("id").eq("slug", slug).maybeSingle();
  if (existing) return existing.id;

  const { data, error } = await supabase
    .from("categories")
    .insert({ name_uz: name, name_ru: name, slug })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

async function findOrCreateProduct(item: PartnerPriceItem, categoryId: string) {
  if (item.sku) {
    const { data: bySku } = await supabase.from("products").select("id").eq("sku", item.sku).maybeSingle();
    if (bySku) return bySku.id;
  }

  const { data: byName } = await supabase
    .from("products")
    .select("id")
    .ilike("name_uz", item.product_name)
    .maybeSingle();
  if (byName) return byName.id;

  const { data, error } = await supabase
    .from("products")
    .insert({
      category_id: categoryId,
      name_uz: item.product_name,
      name_ru: item.product_name,
      brand: item.brand ?? null,
      unit: item.unit,
      sku: item.sku ?? null,
    })
    .select("id")
    .single();
  if (error) throw error;
  return data.id;
}

export async function syncStorePrices(
  storeId: string,
  items: PartnerPriceItem[],
  markMissingAsOutOfStock = true,
  source: "api" | "csv" = "api"
) {
  const importRecord = await supabase
    .from("price_imports")
    .insert({ store_id: storeId, source, status: "processing", items_total: items.length })
    .select("id")
    .single();

  const importId = importRecord.data?.id;
  let success = 0;
  let failed = 0;
  const errors: string[] = [];
  const syncedProductIds: string[] = [];

  for (const item of items) {
    try {
      const categoryName = item.category ?? "Boshqa";
      const categoryId = await findOrCreateCategory(categoryName);
      const productId = await findOrCreateProduct(item, categoryId);

      const { error } = await supabase.from("store_products").upsert(
        {
          store_id: storeId,
          product_id: productId,
          price: item.price,
          price_bulk: item.price_bulk ?? null,
          bulk_min_qty: item.bulk_min_qty ?? null,
          stock_qty: item.stock_qty ?? 0,
          in_stock: (item.stock_qty ?? 0) > 0,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "store_id,product_id" }
      );

      if (error) throw error;
      syncedProductIds.push(productId);
      success++;
    } catch (e) {
      failed++;
      errors.push(`${item.product_name}: ${e instanceof Error ? e.message : "unknown"}`);
    }
  }

  if (markMissingAsOutOfStock && syncedProductIds.length > 0) {
    const { data: staleProducts } = await supabase
      .from("store_products")
      .select("id")
      .eq("store_id", storeId)
      .not("product_id", "in", `(${syncedProductIds.join(",")})`);

    if (staleProducts?.length) {
      await supabase
        .from("store_products")
        .update({ in_stock: false, stock_qty: 0 })
        .in(
          "id",
          staleProducts.map((p) => p.id)
        );
    }
  }

  if (importId) {
    await supabase
      .from("price_imports")
      .update({
        status: failed === items.length && items.length > 0 ? "failed" : "completed",
        items_success: success,
        items_failed: failed,
        error_log: errors.length ? errors : null,
        completed_at: new Date().toISOString(),
      })
      .eq("id", importId);
  }

  return { success, failed, errors, importId };
}

export async function importCsv(storeId: string, csv: string) {
  const { rows, errors: parseErrors, totalLines, delimiter } = parseImportCsv(csv);

  if (rows.length === 0) {
    await supabase.from("price_imports").insert({
      store_id: storeId,
      source: "csv",
      status: "failed",
      items_total: totalLines,
      items_failed: totalLines,
      error_log: parseErrors.length ? parseErrors : ["No valid rows parsed"],
      completed_at: new Date().toISOString(),
    });

    return {
      success: 0,
      failed: 0,
      errors: parseErrors,
      parsed: 0,
      parseErrors,
      skipped: totalLines,
      delimiter: delimiter === "\t" ? "TAB" : delimiter,
    };
  }

  const items: PartnerPriceItem[] = rows.map((row) => ({
    product_name: row.product_name,
    category: row.category,
    brand: row.brand,
    unit: row.unit,
    price: row.price,
    price_bulk: row.price_bulk,
    bulk_min_qty: row.bulk_min_qty,
    stock_qty: row.stock_qty,
    sku: row.sku,
  }));

  const result = await syncStorePrices(storeId, items, true, "csv");

  return {
    ...result,
    parsed: rows.length,
    parseErrors,
    skipped: parseErrors.length,
    delimiter: delimiter === "\t" ? "TAB" : delimiter,
  };
}

export async function getStoreByApiKey(apiKey: string) {
  const { data, error } = await supabase
    .from("stores")
    .select("id, name, status")
    .eq("api_key", apiKey)
    .eq("status", "approved")
    .maybeSingle();
  if (error) throw error;
  return data;
}
