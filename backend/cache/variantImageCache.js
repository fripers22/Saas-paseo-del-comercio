/**
 * =========================================
 * VARIANT IMAGE CACHE - Servidor (mejorado)
 * =========================================
 * 
 * Cache de imágenes en servidor optimizado por variante.
 * En lugar de cachear por URL completa, cachea por <imageId>:<variant>.
 * Esto permite reutilizar la misma imagen entre diferentes URLs.
 * 
 * Hereda de CacheManager para evitar código repetitivo.
 * 
 * @module backend/cache/VariantImageCache
 * @author Comercio en Santander
 * @created 2026-03-26
 */

import NodeCache from 'node-cache';
import CacheManager from './CacheManager.js';
import { CacheKeyBuilder } from './CacheKeyBuilder.js';

/**
 * Configuración de cache
 * TTL: 4 horas (imágenes no cambian frecuentemente)
 * Check period: 30 min (limpiar entries expiradas)
 * Max keys: 2000 imágenes diferentes
 */
const CACHE_CONFIG = {
  stdTTL: 4 * 60 * 60,  // 4 horas
  checkperiod: 30 * 60, // 30 minutos
  useClones: false,     // No clonar (mejor performance)
  maxKeys: 2000,
};

/**
 * Implementación de cache para imágenes en servidor
 * Optimiza por variante, permitiendo reutilizar entre URLs
 */
class VariantImageCache extends CacheManager {
  constructor() {
    super('VariantImageCache');
    this.nodeCache = new NodeCache(CACHE_CONFIG);
  }
  
  /**
   * Obtiene imagen del cache (implementa CacheManager._get)
   * @protected
   */
  async _get(key) {
    return this.nodeCache.get(key) || null;
  }
  
  /**
   * Guarda imagen en cache (implementa CacheManager._set)
   * @protected
   */
  async _set(key, buffer) {
    if (!Buffer.isBuffer(buffer)) {
      throw new Error('Value debe ser Buffer');
    }
    this.nodeCache.set(key, buffer);
  }
  
  /**
   * Elimina entrada del cache (implementa CacheManager._delete)
   * @protected
   */
  async _delete(key) {
    const deleted = this.nodeCache.del(key);
    return deleted > 0;
  }
  
  /**
   * Retorna estadísticas internas (implementa CacheManager._getStats)
   * @protected
   */
  async _getStats() {
    const keys = this.nodeCache.keys();
    const stats = this.nodeCache.getStats();
    
    // Calcular tamaño total en MB
    const totalSize = keys.reduce((sum, key) => {
      const buffer = this.nodeCache.get(key);
      return sum + (buffer ? buffer.length : 0);
    }, 0);
    
    const sizeInMB = (totalSize / (1024 * 1024)).toFixed(2);
    
    return {
      keys: keys.length,
      totalSize: totalSize,
      sizeInMB: `${sizeInMB}MB`,
      internalHits: stats.hits,
      internalMisses: stats.misses,
      kicker: stats.kicker, // items removed by check period
    };
  }
  
  /**
   * Limpia todo el cache
   */
  async clear() {
    this.nodeCache.flushAll();
    return super.clear();
  }
  
  /**
   * Obtiene imagen usando URL (abstrae la generación de clave)
   * 
   * @param {string} imageUrl - URL de la imagen
   * @returns {Promise<Buffer|null>} Buffer de la imagen o null
   */
  async getImageByUrl(imageUrl) {
    const key = CacheKeyBuilder.buildVariantKey(imageUrl);
    return this.get(key);
  }
  
  /**
   * Guarda imagen usando URL (abstrae la generación de clave)
   * 
   * @param {string} imageUrl - URL de la imagen
   * @param {Buffer} buffer - Buffer de imagen
   * @returns {Promise<boolean>}
   */
  async setImageByUrl(imageUrl, buffer) {
    const key = CacheKeyBuilder.buildVariantKey(imageUrl);
    return this.set(key, buffer);
  }
  
  /**
   * Invalida imagen por URL (puede ser cualquier variante, invalida la base)
   * 
   * @param {string} imageUrl - URL de la imagen a invalidar
   * @returns {Promise<boolean>}
   */
  async invalidateByUrl(imageUrl) {
    const key = CacheKeyBuilder.buildVariantKey(imageUrl);
    return this.delete(key);
  }
  
  /**
   * Invalida todas las imágenes que coincidan con patrón
   * Útil para limpiar cache cuando cambia un lote de imágenes
   * 
   * @param {RegExp|string} pattern - Patrón a buscar en claves
   * @returns {Promise<number>} Cantidad de claves eliminadas
   */
  async invalidateByPattern(pattern) {
    const keys = this.nodeCache.keys();
    const regex = typeof pattern === 'string' 
      ? new RegExp(pattern)
      : pattern;
    
    let count = 0;
    for (const key of keys) {
      if (regex.test(key)) {
        const deleted = await this.delete(key);
        if (deleted) count++;
      }
    }
    
    this.log('INVALIDATE pattern', `removed ${count} entries`);
    return count;
  }
  
  /**
   * Retorna lista de todas las claves en cache
   * Útil para debugging y admin
   * 
   * @returns {Array<string>}
   */
  getAllKeys() {
    return this.nodeCache.keys();
  }
  
  /**
   * Retorna lista de claves con su tamaño
   * Útil para audit y debugging
   * 
   * @returns {Array<{key: string, sizeKB: number}>}
   */
  getKeysWithSize() {
    return this.nodeCache.keys().map(key => {
      const buffer = this.nodeCache.get(key);
      const sizeKB = (buffer ? buffer.length : 0) / 1024;
      return { key, sizeKB: sizeKB.toFixed(2) };
    });
  }
}

// Instancia singleton
let instance = null;

/**
 * Obtiene instancia singleton de VariantImageCache
 * @returns {VariantImageCache}
 */
export function getVariantImageCache() {
  if (!instance) {
    instance = new VariantImageCache();
  }
  return instance;
}

// Exports para compatibilidad con código anterior
export const variantImageCache = getVariantImageCache();

export default getVariantImageCache();
