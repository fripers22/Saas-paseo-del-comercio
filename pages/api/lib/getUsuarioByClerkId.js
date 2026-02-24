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

/**
 * Obtener usuario por Firebase ID (solo id numérico)
 */
export async function getUsuarioByFirebaseId(firebaseUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('firebase_user_id', firebaseUserId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/**
 * Resolver usuario por identidad de autenticación (Clerk/Firebase)
 */
export async function getUsuarioByAuthId({ clerkUserId, firebaseUserId, authUserId, authProvider } = {}) {
  const provider = typeof authProvider === 'string' ? authProvider.toLowerCase() : null;

  if (provider === 'clerk') {
    return getUsuarioByClerkId(clerkUserId || authUserId);
  }

  if (provider === 'firebase') {
    return getUsuarioByFirebaseId(firebaseUserId || authUserId);
  }

  if (clerkUserId) {
    const byClerk = await getUsuarioByClerkId(clerkUserId);
    if (byClerk) return byClerk;
  }

  if (firebaseUserId) {
    const byFirebase = await getUsuarioByFirebaseId(firebaseUserId);
    if (byFirebase) return byFirebase;
  }

  if (authUserId) {
    const byClerk = await getUsuarioByClerkId(authUserId);
    if (byClerk) return byClerk;

    const byFirebase = await getUsuarioByFirebaseId(authUserId);
    if (byFirebase) return byFirebase;
  }

  return null;
}
