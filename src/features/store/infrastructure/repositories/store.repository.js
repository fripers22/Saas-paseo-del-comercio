/**
 * Store Repository
 * ÚNICA capa que accede a Supabase
 * Encapsula la persistencia de datos de tienda
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { Store } from '../../domain/Store';

export class StoreRepository {
  /**
   * Crear tienda en Supabase
   */
  async create(store) {
    try {
      const { data, error } = await supabaseClient
        .from('tiendas')
        .insert([
          {
            nombre: store.name,
            descripcion: store.description,
            usuario_id: store.userId,
            logo: store.logo,
            banner: store.banner,
            pais: store.country,
            estado: store.status
          }
        ])
        .select()
        .single();

      if (error) throw error;

      return this._mapToStore(data);
    } catch (error) {
      console.error('❌ Error en StoreRepository.create:', error);
      throw error;
    }
  }

  /**
   * Obtener tienda por ID en Supabase
   */
  async getById(storeId) {
    try {
      const { data, error } = await supabaseClient
        .from('tiendas')
        .select('*')
        .eq('id', storeId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data ? this._mapToStore(data) : null;
    } catch (error) {
      console.error('❌ Error en StoreRepository.getById:', error);
      throw error;
    }
  }

  /**
   * Obtener tienda del usuario
   */
  async getByUserId(userId) {
    try {
      const { data, error } = await supabaseClient
        .from('tiendas')
        .select('*')
        .eq('usuario_id', userId)
        .eq('estado', 'active')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data ? this._mapToStore(data) : null;
    } catch (error) {
      console.error('❌ Error en StoreRepository.getByUserId:', error);
      throw error;
    }
  }

  /**
   * Actualizar tienda
   */
  async update(storeId, store) {
    try {
      const { data, error } = await supabaseClient
        .from('tiendas')
        .update({
          nombre: store.name,
          descripcion: store.description,
          logo: store.logo,
          banner: store.banner,
          pais: store.country,
          estado: store.status
        })
        .eq('id', storeId)
        .select()
        .single();

      if (error) throw error;

      return this._mapToStore(data);
    } catch (error) {
      console.error('❌ Error en StoreRepository.update:', error);
      throw error;
    }
  }

  /**
   * Eliminar tienda
   */
  async delete(storeId) {
    try {
      const { error } = await supabaseClient
        .from('tiendas')
        .delete()
        .eq('id', storeId);

      if (error) throw error;

      return true;
    } catch (error) {
      console.error('❌ Error en StoreRepository.delete:', error);
      throw error;
    }
  }

  /**
   * Mapeo de datos Supabase → Domain Store
   */
  _mapToStore(data) {
    return new Store({
      id: data.id,
      name: data.nombre,
      description: data.descripcion,
      userId: data.usuario_id,
      logo: data.logo,
      banner: data.banner,
      country: data.pais,
      status: data.estado,
      createdAt: data.created_at
    });
  }
}

export const storeRepository = new StoreRepository();
export default StoreRepository;
