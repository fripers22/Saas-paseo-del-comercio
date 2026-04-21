/**
 * Product Repository
 * ÚNICA capa con acceso a Supabase para productos
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { Product } from '../../domain/Product';

export class ProductRepository {
  /**
   * Crear producto
   */
  async create(product) {
    try {
      const { data, error } = await supabaseClient
        .from('productos')
        .insert([
          {
            nombre: product.name,
            descripcion: product.description,
            precio: product.price,
            cantidad: product.stock,
            tienda_id: product.storeId,
            categoria: product.category,
            imagen: product.image,
            imagenes: product.images,
            estado: product.status
          }
        ])
        .select()
        .single();

      if (error) throw error;
      return this._mapToProduct(data);
    } catch (error) {
      console.error('❌ Error en ProductRepository.create:', error);
      throw error;
    }
  }

  /**
   * Obtener producto por ID
   */
  async getById(productId) {
    try {
      const { data, error } = await supabaseClient
        .from('productos')
        .select('*')
        .eq('id', productId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data ? this._mapToProduct(data) : null;
    } catch (error) {
      console.error('❌ Error en ProductRepository.getById:', error);
      throw error;
    }
  }

  /**
   * Obtener productos por tienda
   */
  async getByStoreId(storeId) {
    try {
      const { data, error } = await supabaseClient
        .from('productos')
        .select('*')
        .eq('tienda_id', storeId)
        .eq('estado', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []).map(p => this._mapToProduct(p));
    } catch (error) {
      console.error('❌ Error en ProductRepository.getByStoreId:', error);
      throw error;
    }
  }

  /**
   * Actualizar producto
   */
  async update(productId, product) {
    try {
      const { data, error } = await supabaseClient
        .from('productos')
        .update({
          nombre: product.name,
          descripcion: product.description,
          precio: product.price,
          cantidad: product.stock,
          categoria: product.category,
          imagen: product.image,
          imagenes: product.images,
          estado: product.status
        })
        .eq('id', productId)
        .select()
        .single();

      if (error) throw error;
      return this._mapToProduct(data);
    } catch (error) {
      console.error('❌ Error en ProductRepository.update:', error);
      throw error;
    }
  }

  /**
   * Eliminar producto
   */
  async delete(productId) {
    try {
      const { error } = await supabaseClient
        .from('productos')
        .delete()
        .eq('id', productId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('❌ Error en ProductRepository.delete:', error);
      throw error;
    }
  }

  /**
   * Mapeo Supabase → Domain
   */
  _mapToProduct(data) {
    return new Product({
      id: data.id,
      name: data.nombre,
      description: data.descripcion,
      price: data.precio,
      stock: data.cantidad,
      storeId: data.tienda_id,
      category: data.categoria,
      image: data.imagen,
      images: data.imagenes || [],
      status: data.estado,
      createdAt: data.created_at
    });
  }
}

export const productRepository = new ProductRepository();
export default ProductRepository;
