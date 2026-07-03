import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env.VITE_SUPABASE_URL;
const supabaseAnonKey = (import.meta as any).env.VITE_SUPABASE_ANON_KEY;

export function getSupabaseClient() {
  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('your-supabase-project') || supabaseAnonKey.includes('your-anon-key')) {
    console.warn("Supabase frontend credentials missing or set to placeholder in environment variables.");
    return null;
  }
  try {
    return createClient(supabaseUrl, supabaseAnonKey);
  } catch (err) {
    console.error("Error initializing Supabase client:", err);
    return null;
  }
}

export const supabase = getSupabaseClient();
