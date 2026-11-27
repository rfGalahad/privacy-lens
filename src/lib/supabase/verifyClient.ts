import { createClient } from '@supabase/supabase-js';

// Used only to check a password. Never stores a session or touches the main client.
export const verifyClient = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
      storageKey: 'verify-only',
    },
  }
);