import { createClient, SupabaseClient } from '@supabase/supabase-js';

let cachedClient: SupabaseClient | null = null;
let cachedConfigSignature = '';

function isRealValue(val?: string): val is string {
  if (!val) return false;
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('your-') || trimmed.startsWith('<your-')) return false;
  return true;
}

/**
 * Returns a server-side Supabase client.
 * - Uses SUPABASE_SERVICE_ROLE_KEY / SUPABASE_SECRET_KEY when configured.
 * - Otherwise uses NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY paired with the server-only
 *   ERP_BACKEND_API_KEY header verified by private.is_valid_backend_request() RLS policies.
 * - Automatically refreshes if .env.local reloads during `next dev`.
 */
export function getSupabaseAdmin(): SupabaseClient {
  const supabaseUrl = [
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_URL,
  ].find(isRealValue);

  const serviceOrSecretKey = [
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    process.env.SUPABASE_SECRET_KEY,
  ].find(isRealValue);

  const publishableKey = [
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  ].find(isRealValue);

  const supabaseKey = serviceOrSecretKey || publishableKey;
  const backendHeaderKey = isRealValue(process.env.ERP_BACKEND_API_KEY)
    ? process.env.ERP_BACKEND_API_KEY.trim()
    : '';

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      'Missing Supabase configuration. Please define NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (or SUPABASE_SERVICE_ROLE_KEY) in .env.local'
    );
  }

  const signature = `${supabaseUrl}|${supabaseKey}|${backendHeaderKey}`;
  if (cachedClient && cachedConfigSignature === signature) {
    return cachedClient;
  }

  const headers: Record<string, string> = {};
  if (backendHeaderKey) {
    headers['x-erp-backend-key'] = backendHeaderKey;
  }

  cachedClient = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers,
    },
  });
  cachedConfigSignature = signature;

  return cachedClient;
}
