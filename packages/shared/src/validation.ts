import { z } from "zod";

export const languageSchema = z.enum(["uz", "ru"]);

export const csvImportRowSchema = z.object({
  product_name: z.string().min(1),
  category: z.string().optional(),
  brand: z.string().optional(),
  unit: z.string().min(1),
  price: z.coerce.number().positive(),
  price_bulk: z.coerce.number().positive().optional(),
  bulk_min_qty: z.coerce.number().int().positive().optional(),
  stock_qty: z.coerce.number().int().nonnegative().optional(),
  sku: z.string().optional(),
});

export const partnerPriceItemSchema = z.object({
  sku: z.string().optional(),
  product_name: z.string().min(1),
  category: z.string().optional(),
  brand: z.string().optional(),
  unit: z.string().min(1),
  price: z.number().positive(),
  price_bulk: z.number().positive().optional(),
  bulk_min_qty: z.number().int().positive().optional(),
  stock_qty: z.number().int().nonnegative().optional(),
});

export const partnerSyncPayloadSchema = z.object({
  items: z.array(partnerPriceItemSchema).min(1),
  mark_missing_as_out_of_stock: z.boolean().default(true),
});

export const createOrderSchema = z.object({
  telegram_user_id: z.number(),
  store_id: z.string().uuid(),
  delivery_type: z.enum(["pickup", "delivery"]),
  delivery_address: z.string().optional(),
  phone: z.string().min(9),
  notes: z.string().optional(),
  items: z.array(
    z.object({
      store_product_id: z.string().uuid(),
      quantity: z.number().int().positive(),
    })
  ).min(1),
});

export const createLeadSchema = z.object({
  telegram_user_id: z.number(),
  store_id: z.string().uuid(),
  store_product_id: z.string().uuid().optional(),
  product_name: z.string().min(1),
  quantity: z.number().int().positive().default(1),
  phone: z.string().optional(),
  message: z.string().optional(),
});

export const storeApplicationSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(9),
  address: z.string().min(5),
  city_id: z.string().uuid(),
  owner_telegram_id: z.number(),
});

export const storeProductUpdateSchema = z.object({
  price: z.number().positive(),
  price_bulk: z.number().positive().optional().nullable(),
  bulk_min_qty: z.number().int().positive().optional().nullable(),
  stock_qty: z.number().int().nonnegative(),
  in_stock: z.boolean(),
});

export type CsvImportRow = z.infer<typeof csvImportRowSchema>;
export type PartnerSyncPayload = z.infer<typeof partnerSyncPayloadSchema>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CreateLeadInput = z.infer<typeof createLeadSchema>;
