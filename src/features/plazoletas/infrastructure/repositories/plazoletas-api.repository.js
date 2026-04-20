import { supabaseAdmin } from '../../../../../backend/supabase/config/supabase.client.config.js';
import * as PlazoletasService from '../../../../../backend/supabase/services/plazoletas.service.js';
import * as PlazoletaModel from '../../../../../backend/supabase/models/plazoleta/Plazoleta.model.js';
import * as ImagenPlazoletaModel from '../../../../../backend/supabase/models/imagenes/ImagenPlazoleta.model.js';
import ImageStorageService from '../../../../../lib/storage/ImageStorageService.js';

const IMAGE_TABLE = 'imagen_plazoleta';

export async function getPlazoletasSummary() {
  return PlazoletasService.getPlazoletasSummary();
}

export async function getPlazoletasWithImages(options) {
  return PlazoletasService.getPlazoletasWithImages(options);
}

export async function createPlazoletaRecord(payload) {
  return PlazoletaModel.createPlazoleta(payload);
}

export async function updatePlazoletaRecord(id, updates) {
  return PlazoletaModel.updatePlazoleta(id, updates);
}

export async function deletePlazoletaRecord(id) {
  return PlazoletaModel.deletePlazoleta(id);
}

export async function insertPlazoletaImages(rows) {
  const { error } = await supabaseAdmin.from(IMAGE_TABLE).insert(rows);
  if (error) throw error;
}

export async function upsertPlazoletaImage(idUbicacion, tipoImagen, row) {
  const { data: existing, error: findError } = await supabaseAdmin
    .from(IMAGE_TABLE)
    .select('id')
    .eq('id_ubicacion', idUbicacion)
    .eq('tipo_imagen', tipoImagen)
    .limit(1);

  if (findError) throw findError;

  if (existing && existing.length > 0) {
    const { error: updateError } = await supabaseAdmin
      .from(IMAGE_TABLE)
      .update(row)
      .eq('id_ubicacion', idUbicacion)
      .eq('tipo_imagen', tipoImagen);

    if (updateError) throw updateError;
    return;
  }

  const { error: insertError } = await supabaseAdmin
    .from(IMAGE_TABLE)
    .insert([{ id_ubicacion: idUbicacion, ...row }]);

  if (insertError) throw insertError;
}

export async function getPlazoletaImages(id) {
  return ImagenPlazoletaModel.getImagenesByPlazoleta(id);
}

export async function deletePlazoletaImages(id) {
  const { error } = await supabaseAdmin
    .from(IMAGE_TABLE)
    .delete()
    .eq('id_ubicacion', id);

  if (error) throw error;
}

export async function deleteStoredImageByUrl(url) {
  try {
    await ImageStorageService.deleteImageByUrl(url);
  } catch {
    // No bloquea el flujo de eliminacion de la plazoleta.
  }
}
