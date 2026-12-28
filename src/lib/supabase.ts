import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublishableKey);

export const supabase = isSupabaseConfigured
  ? createClient<Database>(supabaseUrl!, supabasePublishableKey!, {
      auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export interface AuthProviderAvailability {
  google: boolean;
  phone: boolean;
  smsProvider: string | null;
}

/**
 * Reads Supabase Auth's public settings endpoint. This keeps the UI in sync
 * with the actual provider configuration instead of relying on stale Vite
 * build flags. Only the public publishable key is sent from the browser.
 */
export async function getAuthProviderAvailability(): Promise<AuthProviderAvailability> {
  if (!isSupabaseConfigured || !supabaseUrl || !supabasePublishableKey) {
    return { google: false, phone: false, smsProvider: null };
  }

  const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/settings`, {
    method: "GET",
    headers: { apikey: supabasePublishableKey },
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Unable to check sign-in provider settings (HTTP ${response.status}).`);
  }

  const settings = await response.json() as {
    external?: Record<string, boolean | undefined>;
    sms_provider?: string | null;
  };
  const smsProvider = typeof settings.sms_provider === "string" && settings.sms_provider.trim()
    ? settings.sms_provider.trim()
    : null;

  return {
    google: settings.external?.google === true,
    phone: settings.external?.phone === true && smsProvider !== null,
    smsProvider,
  };
}
