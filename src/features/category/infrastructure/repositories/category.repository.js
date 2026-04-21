/**
 * Category Repository
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { Category } from '../../domain/Category';

export class CategoryRepository {
  async getByStoreId(storeId) {
    try {
      const { data, error } = await supabaseClient
        .from('categorias')
        .select('*')
        .eq('tienda_id', storeId)
        .eq('estado', 'active')
        .order('nombre', { ascending: true });

      if (error) throw error;
      return (data || []).map(c => this._mapToCategory(c));
    } catch (error) {
      console.error('❌ Error en CategoryRepository.getByStoreId:', error);
      throw error;
    }
  }

  async create(category) {
    try {
      const { data, error } = await supabaseClient
        .from('categorias')
        .insert([{
          nombre: category.name,
          descripcion: category.description,
          icono: category.icon,
          tienda_id: category.storeId,
          estado: category.status
        }])
        .select()
        .single();

      if (error) throw error;
      return this._mapToCategory(data);
    } catch (error) {
      console.error('❌ Error en CategoryRepository.create:', error);
      throw error;
    }
  }

  _mapToCategory(data) {
    return new Category({
      id: data.id,
      name: data.nombre,
      description: data.descripcion,
      icon: data.icono,
      storeId: data.tienda_id,
      status: data.estado
    });
  }
}

export const categoryRepository = new CategoryRepository();
export default CategoryRepository;
