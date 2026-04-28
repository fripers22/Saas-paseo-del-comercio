import { supabaseAdmin } from '../../supabase/config/supabase.client.config.js';

export async function listActivePlazoletaImageUrls(limit = 10) {
  const { data, error } = await supabaseAdmin
    .from('imagen_plazoleta')
    .select('url_imagen')
    .eq('activa', true)
    .not('url_imagen', 'is', null)
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data || []).map((item) => item.url_imagen).filter(Boolean);
}
