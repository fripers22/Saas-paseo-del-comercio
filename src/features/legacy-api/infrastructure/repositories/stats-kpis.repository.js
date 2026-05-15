import { supabaseClient } from '@/backend/supabase/config/supabase.client.config.js';
import { supabaseAdmin } from '@/backend/supabase/config/supabase.client.config.js';

export async function findOwnedStoreByUserId({ storeId, userId }) {
  const { data, error } = await supabaseClient
    .from('tienda')
    .select('id')
    .eq('id', storeId)
    .eq('id_propietario', userId)
    .single();

  if (error) throw error;
  return data;
}

export async function getStoreProductTotals(storeId) {
  const { data, error } = await supabaseClient
    .from('producto')
    .select('total_visualizaciones, total_clicks_whatsapp, total_compartidos')
    .eq('tienda_id', storeId);

  if (error) throw error;
  return data || [];
}

export async function getStoreOwnerByClerkUserId(clerkUserId) {
  const { data, error } = await supabaseAdmin
    .from('usuario')
    .select('id')
    .eq('clerk_user_id', clerkUserId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getStoreOwnerByLegacyClerkId(clerkId) {
  const { data, error } = await supabaseClient
    .from('usuario')
    .select('id')
    .eq('clerk_id', clerkId)
    .single();

  if (error) throw error;
  return data;
}
