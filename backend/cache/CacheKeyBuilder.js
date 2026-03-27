/**
 * =========================================
 * CACHE KEY BUILDER - Abstracción centralizada
 * =========================================
 * 
 * Generador consistente de claves de cache para evitar duplicación.
 * Usado por variantImageCache (servidor) y clientImageCache (cliente).
 * 
 * @module backend/cache/CacheKeyBuilder
 * @author Comercio en Santander
 * @created 2026-03-26
 */

import { STORAGE_PROVIDER, PROVIDER_CONFIGS } from '../../lib/storage/config.js';

/**
 * Normaliza una URL eliminando parámetros de query innecesarios
 * @private
 */
function normalizeUrl(url) {
  if (!url || typeof url !== 'string') return url;
  
  try {
    const parsed = new URL(url);
    // Mantener solo parámetros necesarios (signed, token, etc)
    const keepParams = ['signed', 'token', 'access_token', 'x-id'];
    const newUrl = new URL(parsed.origin + parsed.pathname);
    
    keepParams.forEach(param => {
      const value = parsed.searchParams.get(param);
      if (value) newUrl.searchParams.set(param, value);
    });
    
    return newUrl.toString();
  } catch {
    return url.split('?')[0]; // Fallback: solo pathname
  }
}

/**
 * Extrae el ID del objeto storage desde una URL
 * @private
 */
function extractObjectId(url) {
  try {
    const parsed = new URL(url);
    const pathParts = parsed.pathname.split('/').filter(Boolean);
    
    if (pathParts.length === 0) return null;
    
    // Para R2: bucket/key → devuelve key sin bucket
    if (STORAGE_PROVIDER === 'cloudflare-r2') {
      const config = PROVIDER_CONFIGS['cloudflare-r2'] || {};
      if (pathParts[0] === config.bucketName) {
        return pathParts.slice(1).join('/');
      }
    }
    
    return pathParts.join('/');
  } catch {
    return null;
  }
}

/**
 * Detecta la variante (thumb, medium, large) en una URL
 * Busca patrones: -thumb, -medium, -large, _t, _m, _l
 * @private
 */
function detectVariant(url) {
  if (!url) return 'original';
  
  // Buscar sufijos comunes
  const variantPatterns = [
    { regex: /-thumb(?=[._-]|$)/i, variant: 'thumb' },
    { regex: /[._]t(?=[._-]|$)/i, variant: 'thumb' },
    { regex: /-medium(?=[._-]|$)/i, variant: 'medium' },
    { regex: /[._]m(?=[._-]|$)/i, variant: 'medium' },
    { regex: /-large(?=[._-]|$)/i, variant: 'large' },
    { regex: /[._]l(?=[._-]|$)/i, variant: 'large' },
  ];
  
  for (const { regex, variant } of variantPatterns) {
    if (regex.test(url)) return variant;
  }
  
  return 'original';
}

/**
 * Clase para generar claves de cache consistentes
 */
export class CacheKeyBuilder {
  /**
   * Construye una clave de cache para variantes (reutilizable entre URLs)
   * Patrón: "r2-object:bucket/imageId:variant"
   * 
   * @param {string} url - URL de la imagen
   * @returns {string} Clave única para cache
   */
  static buildVariantKey(url) {
    if (!url || typeof url !== 'string') return null;
    
    const normalized = normalizeUrl(url);
    const objectId = extractObjectId(normalized);
    
    if (!objectId) return normalized; // Fallback
    
    const variant = detectVariant(normalized);
    const provider = STORAGE_PROVIDER === 'cloudflare-r2' 
      ? (PROVIDER_CONFIGS['cloudflare-r2']?.bucketName || 'storage')
      : 'storage';
    
    return `r2-object:${provider}/${objectId}:${variant}`;
  }
  
  /**
   * Construye una clave simple para cache por URL completa
   * Usado como fallback o para URLs que no son variantes
   * 
   * @param {string} url - URL de la imagen
   * @returns {string} Clave normalizada
   */
  static buildSimpleKey(url) {
    if (!url || typeof url !== 'string') return url;
    
    const normalized = normalizeUrl(url);
    
    try {
      const parsed = new URL(normalized);
      return `${parsed.protocol}//${parsed.hostname}${parsed.pathname}`;
    } catch {
      return normalized;
    }
  }
  
  /**
   * Construye clave para cache con versión (usado con checksum)
   * Patrón: "image:url:version"
   * 
   * @param {string} url - URL de la imagen
   * @param {string} version - Checksum o versión
   * @returns {string} Clave versionada
   */
  static buildVersionedKey(url, version) {
    const baseKey = this.buildVariantKey(url) || this.buildSimpleKey(url);
    return version ? `${baseKey}:v${version}` : baseKey;
  }
  
  /**
   * Extrae la variante desde una clave de cache
   * 
   * @param {string} cacheKey - Clave generada por buildVariantKey
   * @returns {string} Variante detectada (thumb|medium|large|original)
   */
  static extractVariantFromKey(cacheKey) {
    if (!cacheKey || typeof cacheKey !== 'string') return 'original';
    
    const match = cacheKey.match(/:(\w+)$/);
    return match ? match[1] : 'original';
  }
  
  /**
   * Detecta si una URL es de R2 pública (sin firma)
   * 
   * @param {string} url - URL de la imagen
   * @returns {boolean} true si es R2 pública
   */
  static isPublicR2Url(url) {
    try {
      const parsed = new URL(url);
      return parsed.hostname.endsWith('.r2.dev') && !parsed.searchParams.has('signed');
    } catch {
      return false;
    }
  }
  
  /**
   * Detecta si una URL está firmada (tiene parámetros de seguridad)
   * 
   * @param {string} url - URL de la imagen
   * @returns {boolean} true si está firmada
   */
  static isSignedUrl(url) {
    try {
      const parsed = new URL(url);
      return /signed|token|access_token|x-id|signature/.test(parsed.search);
    } catch {
      return false;
    }
  }
}

export default CacheKeyBuilder;
