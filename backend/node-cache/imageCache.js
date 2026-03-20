/**
 * imageCache.js
 * 
 * Sistema unificado de caché en memoria para todas las imágenes
 * Almacena tanto imágenes locales (filesystem) como remotas (storage externo)
 * en un único cache con Node-Cache para consistencia y mantenibilidad
 * 
 * Características:
 * - TTL automático de 1 hora
 * - Limpieza automática cada 10 minutos
 * - Máximo 500 imágenes por defecto (local + remoto)
 * - HIT/MISS logging para debugging
 * - Invalidación manual disponible si necesario
 */

import NodeCache from 'node-cache';
import fs from 'fs';
import path from 'path';

const LOG_COLORS = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  orange: '\x1b[33m'
};

// Configuración unificada del cache
const CACHE_CONFIG = {
  stdTTL: 3600,              // Tiempo de vida: 1 hora (3600 segundos)
  checkperiod: 600,          // Verificar expiración cada 10 minutos
  useClones: false,          // No clonar objetos (mejor performance)
  maxKeys: 800,              // Máximo 800 imágenes (~160MB RAM) para reducir presión de memoria
};

// Instancia única de cache (Singleton)
// Compartida entre: imágenes locales y remotas
const imageCache = new NodeCache(CACHE_CONFIG);

/**
 * Obtiene una imagen desde el cache o del filesystem
 * 
 * @param {string} relativePath - Ruta relativa desde la raíz del proyecto
 * @returns {Promise<Buffer>} - Buffer de la imagen
 * @throws {Error} - Si la imagen no existe o hay error de lectura
 */
export const getCachedImageWithStatus = async (relativePath) => {
  try {
    // Intentar obtener del cache primero
    const cached = imageCache.get(relativePath);
    
    if (cached) {
      console.log(LOG_COLORS.orange + `[ImageCache] HIT EN CACHE (Local): ${relativePath}` + LOG_COLORS.reset);
      return { buffer: cached, cacheStatus: 'HIT' };
    }

    console.log(LOG_COLORS.red + `[ImageCache] PRIMERA CARGA (Local): ${relativePath}` + LOG_COLORS.reset);

    // Si no está en cache, leer desde filesystem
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

    console.log(LOG_COLORS.green + `[ImageCache] GUARDADO EN CACHE (Local): ${relativePath}` + LOG_COLORS.reset);
    
    return { buffer: imageBuffer, cacheStatus: 'MISS' };
    
  } catch (error) {
    console.error(`[ImageCache] Error obteniendo imagen: ${relativePath}`, error.message);
    throw error;
  }
};

export const getCachedImage = async (relativePath) => {
  const { buffer } = await getCachedImageWithStatus(relativePath);
  return buffer;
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

  return deleted > 0;
};

/**
 * Limpia todo el cache
 * Útil para testing o mantenimiento
 */
export const clearCache = () => {
  imageCache.flushAll();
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
  const promises = imagePaths.map(path => 
    getCachedImage(path).catch(err => 
      console.error(`[ImageCache] Error precalentando ${path}:`, err.message)
    )
  );
  
  await Promise.all(promises);
};

/**
 * Obtiene la instancia de Node-Cache
 * Usada por proxy.js para almacenar imágenes remotas
 * 
 * @returns {NodeCache} - Instancia del cache
 */
export const getCache = () => {
  return imageCache;
};

// Exportar instancia de cache por si se necesita acceso directo
export default imageCache;
