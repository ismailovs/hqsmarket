import type { Context as BaseContext, SessionFlavor } from "grammy";
import type { Language } from "@arzonqurilish/shared";

export type PartnerApplicationStep =
  | "shop_name"
  | "organization_name"
  | "address"
  | "landmark"
  | "contact_person"
  | "phone"
  | "city";

export interface PartnerApplicationDraft {
  step: PartnerApplicationStep;
  shop_name?: string;
  organization_name?: string;
  address?: string;
  landmark?: string;
  contact_person?: string;
  phone?: string;
}

export interface SessionData {
  language: Language;
  user?: import("@arzonqurilish/shared").BotUser;
  awaitingPartnerOferta?: boolean;
  partnerApplication?: PartnerApplicationDraft;
  awaitingCheckout?: boolean;
  awaitingSearch?: boolean;
  awaitingMultiSearch?: boolean;
  awaitingFeedback?: boolean;
  cart: import("@arzonqurilish/shared").CartItem[];
  /** Cached search results for list → detail flow */
  lastSearchResults?: import("@arzonqurilish/shared").SearchResult[];
}

export type Context = BaseContext & SessionFlavor<SessionData>;
