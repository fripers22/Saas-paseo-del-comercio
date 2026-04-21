import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const USER_TABLE = 'usuario';
const ROLE_TABLE = 'roles';

export class UserSyncRepository {
  async getUserById(userId) {
    const { data, error } = await supabaseAdmin
      .from(USER_TABLE)
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async getUserByClerkId(clerkUserId) {
    const { data, error } = await supabaseAdmin
      .from(USER_TABLE)
      .select('*')
      .eq('clerk_user_id', clerkUserId)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async getUserByEmail(email) {
    const { data, error } = await supabaseAdmin
      .from(USER_TABLE)
      .select('*')
      .eq('email', email)
      .maybeSingle();

    if (error) throw error;
    return data;
  }

  async updateUser(id, updates) {
    const { data, error } = await supabaseAdmin
      .from(USER_TABLE)
      .update(updates)
      .eq('id', id)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  async createUser(userData) {
    const { data, error } = await supabaseAdmin
      .from(USER_TABLE)
      .insert(userData)
      .select('*')
      .single();

    if (error) throw error;
    return data;
  }

  async getRoleById(roleId) {
    const { data, error } = await supabaseAdmin
      .from(ROLE_TABLE)
      .select('*')
      .eq('id', roleId)
      .single();

    if (error) throw error;
    return data;
  }

  async getRoleByType(roleType) {
    const { data, error } = await supabaseAdmin
      .from(ROLE_TABLE)
      .select('*')
      .eq('rol', roleType)
      .single();

    if (error) throw error;
    return data;
  }
}

export const userSyncRepository = new UserSyncRepository();

