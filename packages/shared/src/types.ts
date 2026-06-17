export type Language = "uz" | "ru";

export type OrderStatus =
  | "new"
  | "confirmed"
  | "ready"
  | "delivered"
  | "cancelled";

export type DeliveryType = "pickup" | "delivery";

export type UserRole = "buyer" | "store_owner" | "store_staff" | "super_admin";

export type LeadStatus = "new" | "contacted" | "closed";

export type StoreStatus = "pending" | "approved" | "rejected" | "suspended";

export interface Region {
  id: string;
  name_uz: string;
  name_ru: string;
  code: string;
}

export interface City {
  id: string;
  region_id: string;
  name_uz: string;
  name_ru: string;
}

export interface District {
  id: string;
  city_id: string;
  name_uz: string;
  name_ru: string;
}

export interface Category {
  id: string;
  name_uz: string;
  name_ru: string;
  slug: string;
}

export interface Product {
  id: string;
  category_id: string;
  name_uz: string;
  name_ru: string;
  brand: string | null;
  unit: string;
  sku: string | null;
}

export interface Store {
  id: string;
  city_id: string;
  district_id: string | null;
  name: string;
  phone: string;
  address: string;
  lat: number;
  lng: number;
  working_hours: Record<string, string>;
  is_active: boolean;
  delivery_available: boolean;
  delivery_radius_km: number;
  min_order_amount: number;
  owner_telegram_id: number | null;
  status: StoreStatus;
  rating_avg: number;
  rating_count: number;
}

export interface StoreProduct {
  id: string;
  store_id: string;
  product_id: string;
  price: number;
  price_bulk: number | null;
  bulk_min_qty: number | null;
  stock_qty: number;
  in_stock: boolean;
  updated_at: string;
}

export interface SearchResult {
  store_product_id: string;
  product_id: string;
  store_id: string;
  product_name_uz: string;
  product_name_ru: string;
  brand: string | null;
  unit: string;
  category_name_uz: string;
  category_name_ru: string;
  store_name: string;
  store_phone: string;
  store_address: string;
  store_landmark: string | null;
  lat: number;
  lng: number;
  price: number;
  price_bulk: number | null;
  bulk_min_qty: number | null;
  stock_qty: number;
  in_stock: boolean;
  updated_at: string;
  distance_km: number | null;
  delivery_available: boolean;
  store_rating_avg: number;
}

export interface BotUser {
  id: string;
  telegram_id: number;
  language: Language;
  city_id: string | null;
  district_id: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  role: UserRole;
}

export interface OrderItem {
  id: string;
  order_id: string;
  store_product_id: string;
  product_name: string;
  unit: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface Order {
  id: string;
  telegram_user_id: number;
  store_id: string;
  status: OrderStatus;
  total: number;
  delivery_type: DeliveryType;
  delivery_address: string | null;
  phone: string;
  notes: string | null;
  created_at: string;
}

export interface Lead {
  id: string;
  telegram_user_id: number;
  store_id: string;
  store_product_id: string | null;
  product_name: string;
  quantity: number;
  phone: string | null;
  message: string | null;
  status: LeadStatus;
  created_at: string;
}

export interface CartItem {
  store_product_id: string;
  product_name: string;
  store_id: string;
  store_name: string;
  unit: string;
  price: number;
  quantity: number;
}

export interface PartnerPriceItem {
  sku?: string;
  product_name: string;
  category?: string;
  brand?: string;
  unit: string;
  price: number;
  price_bulk?: number;
  bulk_min_qty?: number;
  stock_qty?: number;
}
