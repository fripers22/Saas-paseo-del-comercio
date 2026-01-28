// Proxy para getUsuarioByClerkId accesible desde Next.js API
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

/**
 * Obtener usuario por Clerk ID (solo id numérico)
 */
export async function getUsuarioByClerkId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();
  if (error) throw error;
  return data;
}
