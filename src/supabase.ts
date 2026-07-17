import { createClient } from "@supabase/supabase-js";

const rawUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const rawKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

const isValidUrl = (url: string | undefined): boolean => {
  if (!url || typeof url !== "string") return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
};

const supabaseUrl = isValidUrl(rawUrl) ? rawUrl : "https://ccwaytwmpgxpkfevmudv.supabase.co";
const supabaseAnonKey = (rawKey && typeof rawKey === "string" && rawKey.trim() !== "" && !rawKey.includes("PLACEHOLDER") && !rawKey.startsWith("YOUR_"))
  ? rawKey
  : "sb_publishable_KPPv-FvzSt_E10KMu5dL6w_D5PgE_xn";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
