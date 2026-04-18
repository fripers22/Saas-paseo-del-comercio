/**
 * Dashboard Repository
 * Acceso a datos aggregados de múltiples tablas
 */

import { supabaseClient } from '../../../../../backend/supabase/config/supabase.client.config.js';
import { DashboardStats, StoreInfo } from '../../domain/DashboardEntities';

export class DashboardRepository {
  /**
   * Obtener estadísticas por tienda
   * Agregación de datos: productos, ventas, vistas
   */
  async getStatsByStoreId(storeId) {
    try {
      // Obtener productos
      const { data: products, error: productsError } = await supabaseClient
        .from('productos')
        .select('id, cantidad, precio, vistas, ventas')
        .eq('tienda_id', storeId);

      if (productsError) throw productsError;

      // Calcular estadísticas
      const stats = new DashboardStats({
        totalProducts: products?.length || 0,
        totalViews: products?.reduce((sum, p) => sum + (p.vistas || 0), 0) || 0,
        totalSales: products?.reduce((sum, p) => sum + (p.ventas || 0), 0) || 0,
        totalRevenue: products?.reduce((sum, p) => sum + ((p.precio || 0) * (p.ventas || 0)), 0) || 0
      });

      return stats;
    } catch (error) {
      console.error('❌ Error en DashboardRepository.getStatsByStoreId:', error);
      throw error;
    }
  }

  /**
   * Obtener info de tienda para dashboard
   */
  async getStoreInfoByStoreId(storeId) {
    try {
      const { data, error } = await supabaseClient
        .from('tiendas')
        .select('id, nombre, usuario_id, (select count(*) from productos where tienda_id = tiendas.id)')
        .eq('id', storeId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;

      return data ? new StoreInfo({
        storeId: data.id,
        storeName: data.nombre,
        owner: data.usuario_id,
        productsCount: data.count || 0
      }) : null;
    } catch (error) {
      console.error('❌ Error en DashboardRepository.getStoreInfoByStoreId:', error);
      throw error;
    }
  }
}

export const dashboardRepository = new DashboardRepository();
export default DashboardRepository;
