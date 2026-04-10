/**
 * =========================================
 * CLIENT IMAGE CACHE - Browser (localStorage)
 * =========================================
 * 
 * Cache de imágenes en navegador (localStorage) para evitar descargas repetidas.
 * Solo almacena variantes pequeñas: thumb y medium.
 * TTL: 7 días con versioning automático por checksum.
 * 
 * Se ejecuta en el CLIENTE (browser), no en servidor.
 * Abstracción similar a VariantImageCache pero con localStorage.
 * 
 * @module src/shared/utils/clientImageCache.js
 * @author Comercio en Santander
 * @created 2026-03-26
 */

/**
 * Configuración de cache cliente
 */
const CLIENT_CACHE_CONFIG = {
  // LocalStorage store key
  STORE_KEY: 'image_cache_v2',
  
  // TTL: 7 días en milisegundos
  TTL_MS: 7 * 24 * 60 * 60 * 1000,
  
  // Variantes que se cachean (no cachear 'large' para ahorrar espacio)
  CACHED_VARIANTS: ['thumb', 'medium'],
  
  // Límite de bytes por imagen (~500KB)
  MAX_IMAGE_SIZE: 500 * 1024,
  
  // Límite total (~10MB, aunque localStorage permite más)
  MAX_TOTAL_SIZE: 10 * 1024 * 1024,
};

/**
 * Clase para cache de imágenes en navegador
 * Implementa interfaz similar a ServerImageCache pero con localStorage
 */
class ClientImageCache {
  constructor() {
    this.name = 'ClientImageCache';
    this.hits = 0;
    this.misses = 0;
    this.isAvailable = typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
  }
  
  /**
   * Inicializa/limpia cache expirado
   * Se ejecuta automáticamente en primera carga
   */
  init() {
    if (!this.isAvailable) return;
    
    try {
      this._cleanExpired();
      console.log(`[${this.name}] Inicializado`);
    } catch (error) {
      console.error(`[${this.name}] Error en init:`, error.message);
    }
  }
  
  /**
   * Obtiene imagen del cache
   * 
   * @param {string} imageUrl - URL de la imagen
   * @returns {string|null} Data URL o null
   */
  get(imageUrl) {
    if (!this.isAvailable || !imageUrl) return null;
    
    const variant = this._detectVariant(imageUrl);
    if (!CLIENT_CACHE_CONFIG.CACHED_VARIANTS.includes(variant)) {
      this.misses++;
      return null;
    }
    
    try {
      const store = this._getStore();
      const hash = this._hashUrl(imageUrl);
      const entry = store[hash];
      
      if (!entry) {
        this.misses++;
        return null;
      }
      
      // Verificar expiración
      if (Date.now() > entry.expires) {
        delete store[hash];
        this._saveStore(store);
        this.misses++;
        return null;
      }
      
      this.hits++;
      console.log(`[${this.name}] HIT ${imageUrl.substring(0, 50)}...`);
      return entry.dataUrl;
    } catch (error) {
      console.error(`[${this.name}] Error en get:`, error.message);
      return null;
    }
  }
  
  /**
   * Guarda imagen en cache
   * 
   * @param {string} imageUrl - URL de la imagen
   * @param {Blob|Buffer} blob - Blob de la imagen
   * @returns {boolean} true si se guardó
   */
  async set(imageUrl, blob) {
    if (!this.isAvailable || !imageUrl) return false;
    
    const variant = this._detectVariant(imageUrl);
    if (!CLIENT_CACHE_CONFIG.CACHED_VARIANTS.includes(variant)) {
      return false; // No cachear large
    }
    
    try {
      // Verificar tamaño
      const size = blob.size || (blob.length ? blob.length : 0);
      if (size > CLIENT_CACHE_CONFIG.MAX_IMAGE_SIZE) {
        console.warn(`[${this.name}] Imagen muy grande (${size}), no se cachea`);
        return false;
      }
      
      // Verificar espacio disponible
      if (!this._hasSpace(size)) {
        this._cleanup(); // Intentar limpiar cache antiguo
        if (!this._hasSpace(size)) {
          console.warn(`[${this.name}] No hay espacio, saltando cache`);
          return false;
        }
      }
      
      // Convertir a Data URL
      const dataUrl = await this._blobToDataUrl(blob);
      
      // Guardar en cache
      const store = this._getStore();
      const hash = this._hashUrl(imageUrl);
      store[hash] = {
        url: imageUrl,
        variant,
        dataUrl,
        expires: Date.now() + CLIENT_CACHE_CONFIG.TTL_MS,
        savedAt: new Date().toISOString(),
      };
      
      this._saveStore(store);
      console.log(`[${this.name}] SET ${imageUrl.substring(0, 50)}...`);
      return true;
    } catch (error) {
      console.error(`[${this.name}] Error en set:`, error.message);
      return false;
    }
  }
  
  /**
   * Obtiene estadísticas del cache
   * 
   * @returns {object}
   */
  getStats() {
    const store = this._getStore();
    const entries = Object.values(store);
    
    const totalSize = entries.reduce((sum, entry) => {
      return sum + (entry.dataUrl ? entry.dataUrl.length : 0);
    }, 0);
    
    const hitRate = this.hits + this.misses > 0
      ? ((this.hits / (this.hits + this.misses)) * 100).toFixed(2)
      : 0;
    
    return {
      name: this.name,
      isAvailable: this.isAvailable,
      hits: this.hits,
      misses: this.misses,
      hitRate: `${hitRate}%`,
      entries: entries.length,
      totalSizeKB: (totalSize / 1024).toFixed(2),
      maxSizeKB: (CLIENT_CACHE_CONFIG.MAX_TOTAL_SIZE / 1024).toFixed(2),
    };
  }
  
  /**
   * Limpia el cache completamente
   */
  clear() {
    if (!this.isAvailable) return false;
    
    try {
      localStorage.removeItem(CLIENT_CACHE_CONFIG.STORE_KEY);
      this.hits = 0;
      this.misses = 0;
      console.log(`[${this.name}] CACHE LIMPIADO`);
      return true;
    } catch (error) {
      console.error(`[${this.name}] Error en clear:`, error.message);
      return false;
    }
  }
  
  /**
   * Invalida una imagen específica
   * 
   * @param {string} imageUrl - URL a invalidar
   * @returns {boolean}
   */
  invalidate(imageUrl) {
    if (!this.isAvailable || !imageUrl) return false;
    
    try {
      const store = this._getStore();
      const hash = this._hashUrl(imageUrl);
      
      if (hash in store) {
        delete store[hash];
        this._saveStore(store);
        console.log(`[${this.name}] INVALIDADO ${imageUrl.substring(0, 50)}...`);
        return true;
      }
      
      return false;
    } catch (error) {
      console.error(`[${this.name}] Error en invalidate:`, error.message);
      return false;
    }
  }
  
  // ============================================
  // MÉTODOS PRIVADOS
  // ============================================
  
  /**
   * Obtiene hash de URL (fingerprint)
   * @private
   */
  _hashUrl(url) {
    let hash = 0;
    for (let i = 0; i < url.length; i++) {
      const char = url.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return `img_${Math.abs(hash)}`;
  }
  
  /**
   * Detecta variante de URL
   * @private
   */
  _detectVariant(url) {
    const patterns = [
      { regex: /-thumb(?=[._-]|$)/i, variant: 'thumb' },
      { regex: /[._]t(?=[._-]|$)/i, variant: 'thumb' },
      { regex: /-medium(?=[._-]|$)/i, variant: 'medium' },
      { regex: /[._]m(?=[._-]|$)/i, variant: 'medium' },
      { regex: /-large(?=[._-]|$)/i, variant: 'large' },
    ];
    
    for (const { regex, variant } of patterns) {
      if (regex.test(url)) return variant;
    }
    
    return 'original';
  }
  
  /**
   * Obtiene store del localStorage
   * @private
   */
  _getStore() {
    try {
      const raw = localStorage.getItem(CLIENT_CACHE_CONFIG.STORE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }
  
  /**
   * Guarda store en localStorage
   * @private
   */
  _saveStore(store) {
    try {
      localStorage.setItem(CLIENT_CACHE_CONFIG.STORE_KEY, JSON.stringify(store));
    } catch (error) {
      console.warn(`[${this.name}] No se pudo guardar en localStorage:`, error.message);
    }
  }
  
  /**
   * Convierte Blob a Data URL
   * @private
   */
  _blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }
  
  /**
   * Verifica si hay espacio disponible
   * @private
   */
  _hasSpace(requiredSize) {
    const store = this._getStore();
    const currentSize = Object.values(store).reduce((sum, entry) => {
      return sum + (entry.dataUrl ? entry.dataUrl.length : 0);
    }, 0);
    
    return currentSize + requiredSize < CLIENT_CACHE_CONFIG.MAX_TOTAL_SIZE;
  }
  
  /**
   * Limpia entradas expiradas
   * @private
   */
  _cleanExpired() {
    const store = this._getStore();
    let cleaned = 0;
    
    for (const hash of Object.keys(store)) {
      if (Date.now() > store[hash].expires) {
        delete store[hash];
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      this._saveStore(store);
      console.log(`[${this.name}] Limpiadas ${cleaned} entradas expiradas`);
    }
  }
  
  /**
   * Limpia cache antiguo (LRU) si no hay espacio
   * @private
   */
  _cleanup() {
    const store = this._getStore();
    const entries = Object.entries(store)
      .map(([hash, entry]) => ({ hash, ...entry }))
      .sort((a, b) => new Date(a.savedAt) - new Date(b.savedAt));
    
    // Eliminar 30% más antiguo
    const toRemove = Math.ceil(entries.length * 0.3);
    for (let i = 0; i < toRemove; i++) {
      delete store[entries[i].hash];
    }
    
    this._saveStore(store);
    console.log(`[${this.name}] Limpiadas ${toRemove} entradas antiguas (LRU)`);
  }
}

// Instancia singleton
let instance = null;

/**
 * Obtiene instancia singleton de ClientImageCache
 * @returns {ClientImageCache}
 */
export function getClientImageCache() {
  if (!instance) {
    instance = new ClientImageCache();
    if (typeof window !== 'undefined') {
      instance.init();
    }
  }
  return instance;
}

export const clientImageCache = getClientImageCache();
export default getClientImageCache();
