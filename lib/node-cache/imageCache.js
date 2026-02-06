/**
 * imageCache.js
 * 
 * Sistema de caché en memoria para imágenes usando Node-Cache
 * Almacena imágenes en RAM para servir rápidamente a múltiples usuarios
 * 
 * AISLAMIENTO: Este módulo NO interactúa con la base de datos Supabase
 * Solo maneja archivos estáticos del filesystem
 */

import NodeCache from 'node-cache';
import fs from 'fs';
import path from 'path';

// Configuración del cache
const CACHE_CONFIG = {
  stdTTL: 3600,              // Tiempo de vida: 1 hora (3600 segundos)
  checkperiod: 600,          // Verificar expiración cada 10 minutos
  useClones: false,          // No clonar objetos (mejor performance)
  maxKeys: 20,               // Máximo 20 entradas (suficiente para 6 imágenes + extras)
};

// Instancia única de cache (Singleton)
const imageCache = new NodeCache(CACHE_CONFIG);

/**
 * Obtiene una imagen desde el cache o del filesystem
 * 
 * @param {string} relativePath - Ruta relativa desde la raíz del proyecto
 * @returns {Promise<Buffer>} - Buffer de la imagen
 * @throws {Error} - Si la imagen no existe o hay error de lectura
 */
export const getCachedImage = async (relativePath) => {
  try {
    // Intentar obtener del cache primero
    const cached = imageCache.get(relativePath);
    
    if (cached) {
      console.log(`[ImageCache] Cache HIT: ${relativePath}`);
      return cached;
    }

    // Si no está en cache, leer desde filesystem
    console.log(`[ImageCache] Cache MISS: ${relativePath}`);
    
    // Construir ruta absoluta de forma segura
    const absolutePath = path.join(process.cwd(), relativePath);
    
    // Verificar que el archivo existe
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`Imagen no encontrada: ${relativePath}`);
    }

    // Leer imagen como buffer
    const imageBuffer = await fs.promises.readFile(absolutePath);
    
    // Guardar en cache para futuros requests
    imageCache.set(relativePath, imageBuffer);
    
    console.log(`[ImageCache] Imagen cacheada: ${relativePath} (${imageBuffer.length} bytes)`);
    
    return imageBuffer;
    
  } catch (error) {
    console.error(`[ImageCache] Error obteniendo imagen: ${relativePath}`, error.message);
    throw error;
  }
};

/**
 * Invalida (elimina) una entrada del cache
 * Útil si se actualiza una imagen y necesitas forzar recarga
 * 
 * @param {string} relativePath - Ruta de la imagen a invalidar
 * @returns {boolean} - true si se eliminó, false si no existía
 */
export const invalidateCache = (relativePath) => {
  const deleted = imageCache.del(relativePath);
  
  if (deleted) {
    console.log(`[ImageCache] Cache invalidado: ${relativePath}`);
  }
  
  return deleted > 0;
};

/**
 * Limpia todo el cache
 * Útil para testing o mantenimiento
 */
export const clearCache = () => {
  imageCache.flushAll();
  console.log('[ImageCache] Cache completamente limpiado');
};

/**
 * Obtiene estadísticas del cache
 * @returns {Object} - Objeto con stats del cache
 */
export const getCacheStats = () => {
  const stats = imageCache.getStats();
  return {
    keys: imageCache.keys().length,
    hits: stats.hits,
    misses: stats.misses,
    hitRate: stats.hits / (stats.hits + stats.misses) || 0,
  };
};

/**
 * Precalienta el cache con imágenes específicas
 * Carga imágenes en cache antes de que sean solicitadas
 * 
 * @param {Array<string>} imagePaths - Array de rutas a precargar
 */
export const warmupCache = async (imagePaths) => {
  console.log(`[ImageCache] Precalentando cache con ${imagePaths.length} imágenes...`);
  
  const promises = imagePaths.map(path => 
    getCachedImage(path).catch(err => 
      console.error(`[ImageCache] Error precalentando ${path}:`, err.message)
    )
  );
  
  await Promise.all(promises);
  console.log('[ImageCache] Precalentamiento completado');
};

// Exportar instancia de cache por si se necesita acceso directo
export default imageCache;
