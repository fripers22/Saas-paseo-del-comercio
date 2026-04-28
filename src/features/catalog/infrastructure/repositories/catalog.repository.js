/**
 * Catalog Repository
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { Catalog } from '../../domain/Catalog';

export class CatalogRepository {
  async getByStoreId(storeId) {
    try {
      // Obtener productos de la tienda
      const { data, error } = await supabaseClient
        .from('productos')
        .select('*')
        .eq('tienda_id', storeId)
        .eq('estado', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;

      return new Catalog({
        storeId,
        products: data || [],
        featuredProducts: (data || []).slice(0, 5) // Top 5 featured
      });
    } catch (error) {
      console.error('❌ Error en CatalogRepository.getByStoreId:', error);
      throw error;
    }
  }
}

export const catalogRepository = new CatalogRepository();
export default CatalogRepository;
