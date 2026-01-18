/**
 * =========================================
 * SERVICIO: GESTIÓN DE PRODUCTOS
 * =========================================
 * 
 * Servicio simplificado para obtener productos completos
 * con todas sus relaciones (imágenes, características, etiquetas, valoraciones)
 * 
 * @module backend/services/products.service
 * @description Servicio de productos con relaciones completas
 * @author Comercio en Santander
 * @created 2026-01-14
 * @updated 2026-01-14 - Simplificado para solo fetchProductComplete
 */

import { supabaseAdmin } from '../config/supabase.client.config.js';
import { getImagenesByProducto } from '../models/imagenes/ImagenProductos.model.js';
import { getCaracteristicasByProducto } from '../models/producto/Caracteristicas.model.js';
import { getEtiquetasByProducto } from '../models/etiquetas/EtiquetaProducto.model.js';
import { getValoracionesByProducto } from '../models/valoraciones/ValoracionProducto.model.js';
import { getStoreById } from '../models/tienda/Store.model.js';


// =========================================
// FUNCIÓN PRINCIPAL: PRODUCTO COMPLETO
// =========================================

/**
 * Obtener un producto COMPLETO con TODAS sus relaciones
 * Incluye: imágenes, características, etiquetas, valoraciones
 * 
 * @param {number} productId - ID del producto
 * @returns {Promise<Object>} Producto completo con todas sus relaciones
 */
export async function fetchProductComplete(productId) {
  try {
    // 1. Obtener producto base
    const { data: producto, error } = await supabaseAdmin
      .from('producto')
      .select('*')
      .eq('id', productId)
      .single();

    if (error || !producto) {
      throw new Error(`Producto con ID ${productId} no encontrado`);
    }

    // 2. Obtener todas las relaciones en paralelo (incluyendo tienda)
    const [imagenes, caracteristicas, etiquetas, valoraciones, tienda] = await Promise.all([
      getImagenesByProducto(productId),
      getCaracteristicasByProducto(productId),
      getEtiquetasByProducto(productId),
      getValoracionesByProducto(productId),
      producto.tienda_id ? getStoreById(producto.tienda_id) : Promise.resolve(null)
    ]);

    // 3. Mapear a formato camelCase para frontend (con compatibilidad snake_case)
    const productComplete = {
      // IDs y metadata
      id: producto.id,
      categoryId: producto.categoria_id,
      storeId: producto.tienda_id,
      
      // Información básica (camelCase)
      name: producto.nombre,
      description: producto.descripcion,
      price: producto.precio_base,
      stock: producto.cantidad,
      rating: producto.calificacion_promedio || 0,
      reviewCount: producto.total_valoracion || 0,
      status: producto.estado_producto,
      
      // Información básica (snake_case para compatibilidad)
      nombre_producto: producto.nombre,
      descripcion: producto.descripcion,
      precio_base: producto.precio_base,
      cantidad: producto.cantidad,
      calificacion_promedio: producto.calificacion_promedio || 0,
      total_valoraciones: producto.total_valoracion || 0,
      estado: producto.estado_producto || 'PUBLICADO',
      categoria: producto.categoria_id,
      
      // Campos adicionales
      precio_original: null,
      descuento: 0,
      originalPrice: null,
      discount: 0,
      detalles_adicionales: null,
      
      // Fechas
      createdAt: producto.fecha_creacion,
      updatedAt: producto.fecha_actualizacion,
      
      // RELACIONES - Imágenes
      images: imagenes
        .filter(img => img.activa)
        .sort((a, b) => a.orden - b.orden)
        .map(img => img.url_imagen),
      image: imagenes.find(img => img.activa && img.orden === 1)?.url_imagen || 
             imagenes.find(img => img.activa)?.url_imagen || 
             null,
      
      // RELACIONES - Características técnicas
      caracteristicas: caracteristicas.map(car => ({
        id: car.id,
        nombre: car.nombre,
        valor: car.valor,
        unidad: car.unidad
      })),
      customDetails: caracteristicas.map(car => ({
        id: car.id,
        title: car.nombre,
        description: car.unidad ? `${car.valor} ${car.unidad}` : car.valor,
        label: car.nombre,
        value: car.unidad ? `${car.valor} ${car.unidad}` : car.valor,
        iconType: 'default'
      })),
      
      // RELACIONES - Etiquetas/Tags
      etiquetas: etiquetas.map(etq => ({
        id: etq.id,
        nombre: etq.nombre,
        icono: etq.icono,
        color: etq.color
      })),
      simpleTags: etiquetas.map(etq => ({
        id: etq.id,
        content: `${etq.icono || ''} ${etq.nombre}`.trim()
      })),
      
      // RELACIONES - Valoraciones/Reviews
      valoraciones: valoraciones
        .filter(val => val.estado_valoracion === 'publicado')
        .map(val => ({
          id: val.id,
          usuarioId: val.usuario_id,
          calificacion: val.calificacion,
          comentario: val.comentario,
          fecha: val.fecha_creacion
        })),
      
      // RELACIÓN - Tienda
      tienda: tienda ? {
        id: tienda.id,
        nombre: tienda.nombre_tienda,
        nombre_tienda: tienda.nombre_tienda,
        descripcion: tienda.descripcion,
        logo: null, // TODO: Obtener del modelo de imágenes de tienda cuando esté disponible
        redes_sociales: tienda.redes_sociales
      } : null
    };

    return productComplete;
  } catch (error) {
    console.error(`❌ Error en fetchProductComplete(${productId}):`, error);
    throw new Error(`No se pudo obtener el producto completo: ${error.message}`);
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  fetchComplete: fetchProductComplete,
};

