import { DEFAULT_BOT_USERNAME } from "@arzonqurilish/shared";

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
export const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
export const botUsername = process.env.NEXT_PUBLIC_BOT_USERNAME ?? DEFAULT_BOT_USERNAME;
