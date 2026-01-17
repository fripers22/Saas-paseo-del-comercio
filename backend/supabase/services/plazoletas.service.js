/**
 * =========================================
 * SERVICIO: PLAZOLETAS
 * =========================================
 * 
 * Servicios de negocio para la gestión de plazoletas/ubicaciones
 * y sus imágenes asociadas.
 * 
 * @module backend/services/plazoletas.service
 * @description Lógica de negocio para plazoletas con imágenes
 * @author Comercio en Santander
 * @created 2026-01-15
 */

import { supabaseClient } from '../config/supabase.client.config.js';
import * as PlazoletaModel from '../models/plazoleta/Plazoleta.model.js';
import * as ImagenPlazoletaModel from '../models/imagenes/ImagenPlazoleta.model.js';

// =========================================
// SERVICIOS DE CONSULTA
// =========================================

/**
 * Obtener todas las plazoletas con sus imágenes activas
 * @param {Object} options - Opciones de filtrado
 * @param {boolean} options.includeImages - Incluir imágenes (default: true)
 * @param {boolean} options.onlyActive - Solo imágenes activas (default: true)
 * @param {string} options.tipoUbicacion - Filtrar por tipo de ubicación
 * @returns {Promise<Array>} Array de plazoletas con imágenes
 */
export async function getPlazoletasWithImages(options = {}) {
  console.log('\n🔷 [SERVICE] getPlazoletasWithImages - INICIO');
  console.log('🔷 [SERVICE] Opciones recibidas:', options);
  
  try {
    const {
      includeImages = true,
      onlyActive = true,
      tipoUbicacion = null,
    } = options;

    console.log('🔷 [SERVICE] Parámetros procesados:', { includeImages, onlyActive, tipoUbicacion });

    // 1. Obtener todas las plazoletas
    const filters = {};
    if (tipoUbicacion) {
      filters.tipo_ubicacion = tipoUbicacion;
    }

    console.log('🔷 [SERVICE] Obteniendo plazoletas con filtros:', filters);
    const plazoletas = await PlazoletaModel.getAllPlazoletas(filters);
    console.log('✅ [SERVICE] Plazoletas obtenidas desde DB:', plazoletas.length);

    if (!includeImages) {
      return plazoletas;
    }

    // 2. Para cada plazoleta, obtener sus imágenes
    console.log('🔷 [SERVICE] Procesando imágenes para cada plazoleta...');
    const plazoletasConImagenes = await Promise.all(
      plazoletas.map(async (plazoleta) => {
        console.log(`  🔸 Procesando plazoleta: ${plazoleta.nombre} (ID: ${plazoleta.id})`);
        try {
          // Obtener todas las imágenes de la plazoleta
          const imagenes = await ImagenPlazoletaModel.getImagenesByPlazoleta(plazoleta.id);
          console.log(`    📷 Imágenes encontradas para plazoleta ${plazoleta.id}:`, imagenes?.length || 0);
          if (imagenes && imagenes.length > 0) {
            imagenes.forEach((img, idx) => {
              console.log(`      Imagen ${idx + 1}:`, {
                id: img.id,
                tipo: img.tipo_imagen,
                url: img.url_imagen,
                activa: img.activa,
                orden: img.orden
              });
            });
          }

          // Filtrar solo imágenes activas si se solicita
          let imagenesFiltradas = imagenes || [];
          if (onlyActive) {
            imagenesFiltradas = imagenesFiltradas.filter(img => img.activa === true);
            console.log(`    ✔️ Imágenes activas: ${imagenesFiltradas.length}`);
          }

          // Ordenar por campo 'orden'
          imagenesFiltradas.sort((a, b) => (a.orden || 0) - (b.orden || 0));

          // Identificar imagen principal (primera imagen activa con orden más bajo)
          const imagenPrincipal = imagenesFiltradas.find(img => img.tipo_imagen === 'principal') 
            || imagenesFiltradas[0] 
            || null;
          console.log(`    🖼️ Imagen principal:`, imagenPrincipal ? 
            { id: imagenPrincipal.id, tipo: imagenPrincipal.tipo_imagen, url: imagenPrincipal.url_imagen } : 
            'NO ENCONTRADA');

          // Identificar imagen de fondo (tipo_imagen='detalle' o segunda imagen)
          const imagenFondo = imagenesFiltradas.find(img => img.tipo_imagen === 'detalle')
            || imagenesFiltradas[1]
            || imagenPrincipal;
          console.log(`    🎨 Imagen fondo:`, imagenFondo ? 
            { id: imagenFondo.id, tipo: imagenFondo.tipo_imagen, url: imagenFondo.url_imagen } : 
            'NO ENCONTRADA');

          // Identificar imagen de fondo para sección de productos
          const imagenProductosFondo = imagenesFiltradas.find(img => img.tipo_imagen === 'plazoleta_productos_fondo')
            || null;
          console.log(`    🛍️ Imagen productos fondo:`, imagenProductosFondo ? 
            { id: imagenProductosFondo.id, url: imagenProductosFondo.url_imagen } : 
            'NO ENCONTRADA');

          return {
            ...plazoleta,
            categoriaPrincipalId: plazoleta.categoria_principal_id,
            categoria: plazoleta.categoria ? {
              id: plazoleta.categoria.id,
              nombre: plazoleta.categoria.nombre,
              descripcion: plazoleta.categoria.descripcion
            } : null,
            imagenes: imagenesFiltradas,
            imagen_principal: imagenPrincipal,
            imagen_fondo: imagenFondo,
            imagen_productos_fondo: imagenProductosFondo,
            url_imagen: imagenPrincipal?.url_imagen || null,
            backgroundImage: imagenFondo?.url_imagen || null,
            productsBackgroundImage: imagenProductosFondo?.url_imagen || null,
            alt_text: imagenPrincipal?.alt_text || plazoleta.nombre,
          };
        } catch (error) {
          console.error(`⚠️ Error al obtener imágenes para plazoleta ${plazoleta.id}:`, error);
          // Retornar plazoleta sin imágenes en caso de error
          return {
            ...plazoleta,
            categoriaPrincipalId: plazoleta.categoria_principal_id,
            categoria: plazoleta.categoria || null,
            imagenes: [],
            imagen_principal: null,
            imagen_fondo: null,
            url_imagen: null,
            backgroundImage: null,
            alt_text: plazoleta.nombre,
          };
        }
      })
    );

    console.log('✅ [SERVICE] Procesamiento completo. Plazoletas con imágenes:', plazoletasConImagenes.length);
    console.log('🔷 [SERVICE] getPlazoletasWithImages - FIN\n');
    
    return plazoletasConImagenes;
  } catch (error) {
    console.error('❌ [SERVICE] Error en getPlazoletasWithImages:', error);
    throw error;
  }
}

/**
 * Obtener una plazoleta específica con sus imágenes
 * @param {number} plazoletaId - ID de la plazoleta
 * @returns {Promise<Object>} Plazoleta con sus imágenes
 */
export async function getPlazoletaByIdWithImages(plazoletaId) {
  try {
    // 1. Obtener plazoleta
    const plazoleta = await PlazoletaModel.getPlazoletaById(plazoletaId);
    
    if (!plazoleta) {
      throw new Error(`Plazoleta con ID ${plazoletaId} no encontrada`);
    }

    // 2. Obtener imágenes
    const imagenes = await ImagenPlazoletaModel.getImagenesByPlazoleta(plazoletaId);
    
    // Filtrar solo activas y ordenar
    const imagenesActivas = (imagenes || [])
      .filter(img => img.activa === true)
      .sort((a, b) => (a.orden || 0) - (b.orden || 0));

    // Identificar imagen principal y fondo
    const imagenPrincipal = imagenesActivas.find(img => img.tipo_imagen === 'principal') 
      || imagenesActivas[0] 
      || null;

    const imagenFondo = imagenesActivas.find(img => img.tipo_imagen === 'fondo')
      || imagenesActivas[1]
      || imagenPrincipal;

    const imagenProductosFondo = imagenesActivas.find(img => img.tipo_imagen === 'plazoleta_productos_fondo')
      || null;

    return {
      ...plazoleta,
      imagenes: imagenesActivas,
      imagen_principal: imagenPrincipal,
      imagen_fondo: imagenFondo,
      imagen_productos_fondo: imagenProductosFondo,
      url_imagen: imagenPrincipal?.url_imagen || null,
      backgroundImage: imagenFondo?.url_imagen || null,
      productsBackgroundImage: imagenProductosFondo?.url_imagen || null,
      alt_text: imagenPrincipal?.alt_text || plazoleta.nombre,
    };
  } catch (error) {
    console.error('❌ Error en getPlazoletaByIdWithImages:', error);
    throw error;
  }
}

/**
 * Obtener resumen de plazoletas (sin imágenes completas)
 * Útil para listados rápidos
 * @returns {Promise<Array>} Array de plazoletas con URLs básicas
 */
export async function getPlazoletasSummary() {
  try {
    const plazoletas = await getPlazoletasWithImages({
      includeImages: true,
      onlyActive: true,
    });

    // Mapear a formato simplificado
    return plazoletas.map(p => ({
      id: p.id,
      nombre: p.nombre,
      descripcion: p.descripcion,
      tipo_ubicacion: p.tipo_ubicacion,
      url_imagen: p.url_imagen,
      backgroundImage: p.backgroundImage,
      alt_text: p.alt_text,
      total_imagenes: p.imagenes?.length || 0,
    }));
  } catch (error) {
    console.error('❌ Error en getPlazoletasSummary:', error);
    throw error;
  }
}

/**
 * Obtener plazoletas agrupadas por tipo de ubicación
 * @returns {Promise<Object>} Objeto con plazoletas agrupadas por tipo
 */
export async function getPlazoletasByTipo() {
  try {
    const plazoletas = await getPlazoletasWithImages();
    
    const agrupadas = plazoletas.reduce((acc, plazoleta) => {
      const tipo = plazoleta.tipo_ubicacion || 'sin_tipo';
      if (!acc[tipo]) {
        acc[tipo] = [];
      }
      acc[tipo].push(plazoleta);
      return acc;
    }, {});

    return agrupadas;
  } catch (error) {
    console.error('❌ Error en getPlazoletasByTipo:', error);
    throw error;
  }
}

// =========================================
// EXPORTACIÓN
// =========================================

export default {
  getPlazoletasWithImages,
  getPlazoletaByIdWithImages,
  getPlazoletasSummary,
  getPlazoletasByTipo,
};
