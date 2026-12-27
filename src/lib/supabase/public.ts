import "server-only";
import { createClient } from "@supabase/supabase-js";

// Public content only. Never attach a user session or a service-role key.
export function createPublicClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 60 } }),
      },
    }
  );
}
