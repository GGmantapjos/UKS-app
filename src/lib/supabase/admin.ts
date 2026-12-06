import { createClient } from '@supabase/supabase-js';

// Provides a Supabase client that bypasses RLS using the service role key.
// IMPORTANT: Only use this on the server (e.g., Server Actions, Server Components, Route Handlers)
// and NEVER expose the service role key to the client.
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error('Supabase URL or Service Role Key is missing. Cannot create Admin Client.');
  }

  return createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  });
}
