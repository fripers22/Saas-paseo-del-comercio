import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

async function findUserByField(fieldName, value) {
  if (!value) return null;

  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq(fieldName, value)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function findUserByClerkUserId(clerkUserId) {
  return findUserByField('clerk_user_id', clerkUserId);
}

export async function findUserByFirebaseUserId(firebaseUserId) {
  return findUserByField('firebase_user_id', firebaseUserId);
}

export async function findUserByLegacyClerkId(clerkId) {
  return findUserByField('clerk_id', clerkId);
}
