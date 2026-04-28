import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

export async function getStoreOwnershipRecord(storeId) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .select('id, id_propietario, nombre_tienda')
    .eq('id', storeId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getStoreImageRecords(storeId) {
  const { data, error } = await supabaseAdmin
    .from('imagen_tienda')
    .select('*')
    .eq('tienda_id', storeId);

  if (error) throw error;
  return data ?? [];
}

export async function deleteStoreImageRecords(storeId) {
  const { error } = await supabaseAdmin
    .from('imagen_tienda')
    .delete()
    .eq('tienda_id', storeId);

  if (error) throw error;
}

export async function deleteStoreRelatedRecords(storeId) {
  const operations = [
    () => supabaseAdmin.from('producto').delete().eq('tienda_id', storeId),
    () => supabaseAdmin.from('horario').delete().eq('tienda_id', storeId),
    () => supabaseAdmin.from('etiqueta_tienda').delete().eq('tienda_id', storeId),
    () => supabaseAdmin.from('estadisticas_diarias').delete().eq('tienda_id', storeId),
    () => supabaseAdmin.from('miembros_tienda').delete().eq('tienda_id', storeId)
  ];

  for (const operation of operations) {
    const { error } = await operation();
    if (error) {
      console.warn('[store-delete-api.repository] Error no bloqueante eliminando relacion', {
        storeId,
        error: error.message
      });
    }
  }
}

export async function deleteStoreRecord(storeId) {
  const { error } = await supabaseAdmin
    .from('tienda')
    .delete()
    .eq('id', storeId);

  if (error) throw error;
}
