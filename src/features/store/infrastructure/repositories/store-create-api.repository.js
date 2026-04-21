import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

function resolveTagIcon(tag = {}) {
  if (typeof tag.icono === 'string') return tag.icono;
  if (typeof tag.icon === 'string') return tag.icon;
  if (tag.icono?.id) return tag.icono.id;
  if (tag.icon?.id) return tag.icon.id;
  return tag.icono || tag.icon || null;
}

export async function createStoreRecord(storeData) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .insert(storeData)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserRoleForStoreOwner(userId, roleId = 5) {
  const { error } = await supabaseAdmin
    .from('usuario')
    .update({ roles_id: roleId })
    .eq('id', userId);

  if (error) throw error;
}

export async function createStoreImageRecords(storeId, images = []) {
  const created = [];

  for (const image of images) {
    const { data, error } = await supabaseAdmin
      .from('imagen_tienda')
      .insert({ ...image, tienda_id: storeId })
      .select('*')
      .single();

    if (error) throw error;
    created.push(data);
  }

  return created;
}

export async function createStoreTagRecords(storeId, tags = []) {
  const created = [];

  for (const tag of tags) {
    const payload = {
      tienda_id: storeId,
      nombre: tag.nombre,
      color: tag.color,
      icono: resolveTagIcon(tag)
    };

    const { data, error } = await supabaseAdmin
      .from('etiqueta_tienda')
      .insert(payload)
      .select('*')
      .single();

    if (error) throw error;
    created.push(data);
  }

  return created;
}

export async function createStoreScheduleRecords(storeId, schedules = []) {
  const created = [];

  for (const schedule of schedules) {
    const { data, error } = await supabaseAdmin
      .from('horario')
      .insert({ ...schedule, tienda_id: storeId })
      .select('*')
      .single();

    if (error) throw error;
    created.push(data);
  }

  return created;
}

export async function rollbackCreatedStoreData(storeId) {
  await supabaseAdmin.from('horario').delete().eq('tienda_id', storeId);
  await supabaseAdmin.from('etiqueta_tienda').delete().eq('tienda_id', storeId);
  await supabaseAdmin.from('imagen_tienda').delete().eq('tienda_id', storeId);
  await supabaseAdmin.from('tienda').delete().eq('id', storeId);
}
