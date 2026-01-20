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
import { 
  VALIDATION_LIMITS, 
  validateStringLength, 
  validateNumberRange, 
  validateArrayLength,
  sanitizeString 
} from '../config/validation.limits.js';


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
        valor: car.valor
      })),
      customDetails: caracteristicas.map(car => ({
        id: car.id,
        title: car.nombre,
        description: car.valor,
        label: car.nombre,
        value: car.valor,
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
        content: etq.nombre,
        icono: etq.icono,
        color: etq.color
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
// FUNCIÓN: CREAR PRODUCTO COMPLETO
// =========================================

/**
 * Crear un producto completo con todas sus relaciones
 * Inserta en: producto, imagenes_productos, etiquetas_producto, caracteristicas
 * 
 * @param {Object} productData - Datos del producto
 * @param {Array} imagenes - Array de objetos con info de imágenes
 * @param {Array} etiquetas - Array de objetos con etiquetas
 * @param {Array} caracteristicas - Array de objetos con características
 * @returns {Promise<Object>} Producto creado con su ID
 */
export async function createProductComplete(productData, imagenes = [], etiquetas = [], caracteristicas = []) {
  console.log('\n🔵 ========== INICIO createProductComplete ========== ');
  console.log('📦 productData recibido:', JSON.stringify(productData, null, 2));
  console.log('🖼️  imagenes recibidas:', imagenes.length, 'items');
  console.log('🏷️  etiquetas recibidas:', etiquetas.length, 'items');
  console.log('⚙️  caracteristicas recibidas:', caracteristicas.length, 'items');
  
  if (imagenes.length > 0) {
    console.log('📸 Detalle imágenes:', JSON.stringify(imagenes, null, 2));
  }
  if (etiquetas.length > 0) {
    console.log('🏷️  Detalle etiquetas:', JSON.stringify(etiquetas, null, 2));
  }
  if (caracteristicas.length > 0) {
    console.log('⚙️  Detalle características:', JSON.stringify(caracteristicas, null, 2));
  }
  
  try {
    // 1. Validar datos requeridos básicos
    if (!productData.tienda_id) {
      throw new Error('tienda_id es requerido');
    }
    if (!productData.categoria_id) {
      throw new Error('categoria_id es requerido');
    }
    
    // 2. Validar y sanitizar nombre
    const nombreValidation = validateStringLength(
      productData.nombre,
      'Nombre del producto',
      VALIDATION_LIMITS.PRODUCT_NAME.min,
      VALIDATION_LIMITS.PRODUCT_NAME.max
    );
    if (!nombreValidation.valid) {
      throw new Error(nombreValidation.error);
    }
    
    // 3. Validar y sanitizar descripción
    const descripcionValidation = validateStringLength(
      productData.descripcion || '',
      'Descripción',
      VALIDATION_LIMITS.PRODUCT_DESCRIPTION.min,
      VALIDATION_LIMITS.PRODUCT_DESCRIPTION.max
    );
    if (!descripcionValidation.valid) {
      throw new Error(descripcionValidation.error);
    }
    
    // 4. Validar precio
    const precioValidation = validateNumberRange(
      productData.precio_base,
      'Precio',
      VALIDATION_LIMITS.PRODUCT_PRICE.min,
      VALIDATION_LIMITS.PRODUCT_PRICE.max
    );
    if (!precioValidation.valid) {
      throw new Error(precioValidation.error);
    }
    
    // 5. Validar cantidad
    const cantidadValidation = validateNumberRange(
      productData.cantidad,
      'Cantidad',
      VALIDATION_LIMITS.PRODUCT_QUANTITY.min,
      VALIDATION_LIMITS.PRODUCT_QUANTITY.max
    );
    if (!cantidadValidation.valid) {
      throw new Error(cantidadValidation.error);
    }
    
    // 6. Validar arrays de imágenes
    const imagenesValidation = validateArrayLength(
      imagenes,
      'imágenes',
      VALIDATION_LIMITS.IMAGES.min,
      VALIDATION_LIMITS.IMAGES.max
    );
    if (!imagenesValidation.valid) {
      throw new Error(imagenesValidation.error);
    }
    
    // 7. Validar arrays de etiquetas
    const etiquetasValidation = validateArrayLength(
      etiquetas,
      'etiquetas',
      VALIDATION_LIMITS.TAGS.min,
      VALIDATION_LIMITS.TAGS.max
    );
    if (!etiquetasValidation.valid) {
      throw new Error(etiquetasValidation.error);
    }
    
    // 8. Validar cada etiqueta
    for (let i = 0; i < etiquetas.length; i++) {
      const etq = etiquetas[i];
      const nombreEtqValidation = validateStringLength(
        etq.nombre || etq.content,
        `Etiqueta #${i + 1}`,
        1,
        VALIDATION_LIMITS.TAGS.nameMax
      );
      if (!nombreEtqValidation.valid) {
        throw new Error(nombreEtqValidation.error);
      }
    }
    
    // 9. Validar arrays de características
    const caracteristicasValidation = validateArrayLength(
      caracteristicas,
      'características',
      VALIDATION_LIMITS.DETAILS.min,
      VALIDATION_LIMITS.DETAILS.max
    );
    if (!caracteristicasValidation.valid) {
      throw new Error(caracteristicasValidation.error);
    }
    
    // 10. Validar cada característica
    for (let i = 0; i < caracteristicas.length; i++) {
      const car = caracteristicas[i];
      const nombreCarValidation = validateStringLength(
        car.nombre || car.title,
        `Nombre de característica #${i + 1}`,
        1,
        VALIDATION_LIMITS.DETAILS.nameMax
      );
      if (!nombreCarValidation.valid) {
        throw new Error(nombreCarValidation.error);
      }
      
      const valorCarValidation = validateStringLength(
        car.valor || car.description,
        `Valor de característica #${i + 1}`,
        1,
        VALIDATION_LIMITS.DETAILS.valueMax
      );
      if (!valorCarValidation.valid) {
        throw new Error(valorCarValidation.error);
      }
    }

    // 11. Preparar objeto producto para inserción (con sanitización)
    // 11. Preparar objeto producto para inserción (con sanitización)
    const fechaCreacion = new Date().toISOString();
    const productoInsert = {
      tienda_id: productData.tienda_id,
      categoria_id: productData.categoria_id,
      nombre: sanitizeString(nombreValidation.value),
      descripcion: sanitizeString(descripcionValidation.value),
      precio_base: precioValidation.value,
      cantidad: cantidadValidation.value,
      calificacion_promedio: 0,
      total_valoracion: 0,
      estado_producto: productData.estado_producto || 'publicado',
      fecha_creacion: fechaCreacion,
      fecha_actualizacion: fechaCreacion
    };

    // 12. Insertar producto base
    const { data: productoCreado, error: errorProducto } = await supabaseAdmin
      .from('producto')
      .insert([productoInsert])
      .select()
      .single();

    if (errorProducto) {
      console.error('Error al insertar producto:', errorProducto);
      throw new Error(`Error al crear producto: ${errorProducto.message}`);
    }

    const productoId = productoCreado.id;
    console.log(`✅ Producto creado con ID: ${productoId}`);

    // 13. Insertar imágenes (si existen)
    if (imagenes && imagenes.length > 0) {
      console.log('\n📸 Preparando inserción de imágenes...');
      const imagenesInsert = imagenes.map((img, index) => {
        const imagenData = {
          id_producto: productoId,
          url_imagen: img.url_imagen || img.url || img.publicUrl,
          tipo_imagen: img.tipo_imagen || (index === 0 ? 'principal' : 'galeria'),
          orden: img.orden !== undefined ? img.orden : index + 1,
          alt_text: img.alt_text || `Imagen del producto ${productoCreado.nombre}`,
          activa: img.activa !== undefined ? img.activa : true,
          fecha_creacion: fechaCreacion
        };
        console.log(`  📷 Imagen ${index + 1}:`, JSON.stringify(imagenData, null, 2));
        return imagenData;
      });

      console.log('🔄 Insertando en imagen_productos...');
      const { data: imagenesData, error: errorImagenes } = await supabaseAdmin
        .from('imagen_productos')
        .insert(imagenesInsert)
        .select();

      if (errorImagenes) {
        console.error('❌ Error al insertar imágenes:', JSON.stringify(errorImagenes, null, 2));
        console.error('❌ Detalles del error:', errorImagenes.message || errorImagenes);
        console.warn('⚠️ Algunas imágenes no se pudieron insertar');
      } else {
        console.log(`✅ ${imagenesInsert.length} imágenes insertadas exitosamente`);
        console.log('✅ Datos insertados:', JSON.stringify(imagenesData, null, 2));
      }
    } else {
      console.log('ℹ️  No hay imágenes para insertar');
    }

    // 14. Insertar etiquetas (si existen)
    if (etiquetas && etiquetas.length > 0) {
      console.log('\n🏷️  Preparando inserción de etiquetas...');
      const etiquetasInsert = etiquetas.map((etq, index) => {
        const etiquetaData = {
          producto_id: productoId,
          nombre: sanitizeString(etq.nombre || etq.content).substring(0, VALIDATION_LIMITS.TAGS.nameMax),
          icono: etq.icono || null,
          color: sanitizeString(etq.color || '#4CAF50').substring(0, VALIDATION_LIMITS.TAGS.colorMax),
          fecha_creacion: fechaCreacion
        };
        console.log(`  🏷️  Etiqueta ${index + 1}:`, JSON.stringify(etiquetaData, null, 2));
        return etiquetaData;
      });

      console.log('🔄 Insertando en etiquetas_producto...');
      const { data: etiquetasData, error: errorEtiquetas } = await supabaseAdmin
        .from('etiqueta_producto')
        .insert(etiquetasInsert)
        .select();

      if (errorEtiquetas) {
        console.error('❌ Error al insertar etiquetas:', JSON.stringify(errorEtiquetas, null, 2));
        console.error('❌ Detalles del error:', errorEtiquetas.message || errorEtiquetas);
        console.warn('⚠️ Algunas etiquetas no se pudieron insertar');
      } else {
        console.log(`✅ ${etiquetasInsert.length} etiquetas insertadas exitosamente`);
        console.log('✅ Datos insertados:', JSON.stringify(etiquetasData, null, 2));
      }
    } else {
      console.log('ℹ️  No hay etiquetas para insertar');
    }

    // 15. Insertar características (si existen)
    if (caracteristicas && caracteristicas.length > 0) {
      console.log('\n⚙️  Preparando inserción de características...');
      const caracteristicasInsert = caracteristicas.map((car, index) => {
        const caracteristicaData = {
          producto_id: productoId,
          nombre: sanitizeString(car.nombre || car.title).substring(0, VALIDATION_LIMITS.DETAILS.nameMax),
          valor: sanitizeString(car.valor || car.description).substring(0, VALIDATION_LIMITS.DETAILS.valueMax),
          fecha_creacion: fechaCreacion
        };
        console.log(`  ⚙️  Característica ${index + 1}:`, JSON.stringify(caracteristicaData, null, 2));
        return caracteristicaData;
      });

      console.log('🔄 Insertando en caracteristicas...');
      const { data: caracteristicasData, error: errorCaracteristicas } = await supabaseAdmin
        .from('caracteristicas')
        .insert(caracteristicasInsert)
        .select();

      if (errorCaracteristicas) {
        console.error('❌ Error al insertar características:', JSON.stringify(errorCaracteristicas, null, 2));
        console.error('❌ Detalles del error:', errorCaracteristicas.message || errorCaracteristicas);
        console.warn('⚠️ Algunas características no se pudieron insertar');
      } else {
        console.log(`✅ ${caracteristicasInsert.length} características insertadas exitosamente`);
        console.log('✅ Datos insertados:', JSON.stringify(caracteristicasData, null, 2));
      }
    } else {
      console.log('ℹ️  No hay características para insertar');
    }

    // 16. Retornar producto completo
    console.log('\n✅ ========== FIN createProductComplete ==========\n');
    return {
      success: true,
      producto: productoCreado,
      id: productoId,
      message: 'Producto creado exitosamente'
    };

  } catch (error) {
    console.error('❌ Error en createProductComplete:', error);
    throw error;
  }
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  fetchComplete: fetchProductComplete,
  createComplete: createProductComplete,
};

