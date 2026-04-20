import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';

const DAY_NAME_TO_NUMBER = {
  Lunes: 1,
  Martes: 2,
  Miercoles: 3,
  Miecoles: 3,
  Miércoles: 3,
  Jueves: 4,
  Viernes: 5,
  Sabado: 6,
  Sábado: 6,
  Domingo: 7
};

function resolveTagIcon(tag = {}) {
  if (typeof tag.icon === 'string') return tag.icon;
  if (typeof tag.icono === 'string') return tag.icono;
  if (tag.icon?.id) return tag.icon.id;
  if (tag.icono?.id) return tag.icono.id;
  return null;
}

export async function updateStoreRecord(storeId, storeData) {
  const { data, error } = await supabaseAdmin
    .from('tienda')
    .update({
      nombre_tienda: storeData.nombre_tienda,
      descripcion: storeData.descripcion,
      email_contacto: storeData.email_contacto,
      telefono_contacto: storeData.telefono_contacto,
      direccion: storeData.direccion,
      redes_sociales: storeData.redes_sociales
    })
    .eq('id', storeId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function replaceStoreTagRecords(storeId, tags) {
  if (tags === undefined) return null;

  await supabaseAdmin.from('etiqueta_tienda').delete().eq('tienda_id', storeId);
  if (!Array.isArray(tags) || tags.length === 0) return [];

  const payload = tags.map((tag) => ({
    tienda_id: storeId,
    nombre: tag.text || tag.nombre,
    icono: resolveTagIcon(tag),
    color: tag.color
  }));

  const { data, error } = await supabaseAdmin
    .from('etiqueta_tienda')
    .insert(payload)
    .select('*');

  if (error) throw error;
  return data ?? [];
}

export async function replaceStoreScheduleRecords(storeId, businessDays) {
  if (businessDays === undefined) return null;

  await supabaseAdmin.from('horario').delete().eq('tienda_id', storeId);
  if (!Array.isArray(businessDays) || businessDays.length === 0) return [];

  const payload = businessDays.map((day) => ({
    tienda_id: storeId,
    dia_semana: DAY_NAME_TO_NUMBER[day.label],
    apertura: day.openTime,
    cierre: day.closeTime,
    cerrado: day.closed || !day.selected
  }));

  const { data, error } = await supabaseAdmin
    .from('horario')
    .insert(payload)
    .select('*');

  if (error) throw error;
  return data ?? [];
}

export async function getCurrentStoreLogoRecord(storeId) {
  const { data, error } = await supabaseAdmin
    .from('imagen_tienda')
    .select('*')
    .eq('tienda_id', storeId)
    .eq('tipo_imagen', 'logo')
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function updateStoreLogoRecord(imageId, updatePayload) {
  const { data, error } = await supabaseAdmin
    .from('imagen_tienda')
    .update(updatePayload)
    .eq('id_imagen', imageId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

export async function createStoreLogoRecord(storeId, logoPayload) {
  const { data, error } = await supabaseAdmin
    .from('imagen_tienda')
    .insert({ tienda_id: storeId, tipo_imagen: 'logo', activa: true, ...logoPayload })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}
