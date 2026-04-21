import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const USER_TABLE = 'usuario';

async function findUserByField(fieldName, value) {
  if (!value) return null;

  const { data, error } = await supabaseAdmin
    .from(USER_TABLE)
    .select('*')
    .eq(fieldName, value)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export class IdentityReadRepository {
  async getUserByClerkId(clerkUserId) {
    return findUserByField('clerk_user_id', clerkUserId);
  }

  async getUserByFirebaseId(firebaseUserId) {
    return findUserByField('firebase_user_id', firebaseUserId);
  }
}

export const identityReadRepository = new IdentityReadRepository();
