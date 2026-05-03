/**
 * =========================================
 * CACHE MANAGER - Clase base abstracta
 * =========================================
 * 
 * Abstracción para operaciones comunes de cache.
 * Heredada por implementaciones de cache de cliente y utilidades compartidas.
 * Evita código repetitivo y asegura interfaz consistente.
 * 
 * @module backend/cache/CacheManager
 * @author Comercio en Santander
 * @created 2026-03-26
 */

const COLORS = {
  RED: '\x1b[31m',
  GREEN: '\x1b[32m',
  YELLOW: '\x1b[33m',
  BLUE: '\x1b[34m',
  RESET: '\x1b[0m',
};

/**
 * Clase base para implementaciones de cache
 * 
 * Subclases deben implementar:
 * - _get(key): Promise|any → obtiene valor del storage
 * - _set(key, value): Promise|void → guarda valor en storage
 * - _delete(key): Promise|boolean → elimina entrada
 * - _getStats(): Promise|object → retorna estadísticas internas
 */
export class CacheManager {
  constructor(name = 'Cache') {
    this.name = name;
    this.hits = 0;
    this.misses = 0;
  }
  
  /**
   * Obtiene un valor del cache (implementar en subclase)
   * @protected
   * @abstract
   */
  async _get(key) {
    throw new Error('_get() debe implementarse en subclase');
  }
  
  /**
   * Guarda un valor en cache (implementar en subclase)
   * @protected
   * @abstract
   */
  async _set(key, value) {
    throw new Error('_set() debe implementarse en subclase');
  }
  
  /**
   * Elimina una entrada del cache (implementar en subclase)
   * @protected
   * @abstract
   */
  async _delete(key) {
    throw new Error('_delete() debe implementarse en subclase');
  }
  
  /**
   * Retorna estadísticas internas del cache (implementar en subclase)
   * @protected
   * @abstract
   */
  async _getStats() {
    throw new Error('_getStats() debe implementarse en subclase');
  }
  
  /**
   * API pública: obtiene valor con tracking de hit/miss
   * @param {string} key - Clave a buscar
   * @returns {Promise<any|null>} Valor o null si no existe
   */
  async get(key) {
    if (!key) return null;
    
    try {
      const value = await this._get(key);
      
      if (value !== null && value !== undefined) {
        this.hits++;
        this.log('HIT', key, `(${this.name})`);
        return value;
      }
      
      this.misses++;
      this.log('MISS', key, `(${this.name})`);
      return null;
    } catch (error) {
      this.error('Error en get()', error);
      return null;
    }
  }
  
  /**
   * API pública: guarda valor o ejecuta función si no existe (get-or-set)
   * @param {string} key - Clave
   * @param {Function|any} valueOrFn - Valor directo o async function
   * @param {object} options - { ttl?: number, compress?: boolean }
   * @returns {Promise<any>} Valor guardado
   */
  async getOrSet(key, valueOrFn, options = {}) {
    if (!key) return null;
    
    // Intentar obtener del cache
    const cached = await this._get(key);
    if (cached !== null && cached !== undefined) {
      this.hits++;
      this.log('HIT (cached)', key);
      return cached;
    }
    
    // Cache miss: calcular o esperar función
    this.misses++;
    this.log('MISS, calculating...', key);
    
    try {
      const value = typeof valueOrFn === 'function' 
        ? await valueOrFn()
        : valueOrFn;
      
      await this._set(key, value, options);
      return value;
    } catch (error) {
      this.error('Error en getOrSet()', error);
      return null;
    }
  }
  
  /**
   * API pública: guarda un valor
   * @param {string} key - Clave
   * @param {any} value - Valor
   * @param {object} options - Opciones específicas del cache
   * @returns {Promise<boolean>} true si se guardó exitosamente
   */
  async set(key, value) {
    if (!key) return false;
    
    try {
      await this._set(key, value);
      this.log('SET', key);
      return true;
    } catch (error) {
      this.error('Error en set()', error);
      return false;
    }
  }
  
  /**
   * API pública: elimina una entrada
   * @param {string} key - Clave a eliminar
   * @returns {Promise<boolean>} true si se eliminó
   */
  async delete(key) {
    if (!key) return false;
    
    try {
      const deleted = await this._delete(key);
      if (deleted) {
        this.log('DELETE', key);
      }
      return deleted;
    } catch (error) {
      this.error('Error en delete()', error);
      return false;
    }
  }
  
  /**
   * API pública: limpia todo el cache
   * @returns {Promise<boolean>}
   */
  async clear() {
    this.log('CLEAR ALL');
    this.hits = 0;
    this.misses = 0;
    return true;
  }
  
  /**
   * API pública: retorna estadísticas de uso
   * @returns {Promise<object>} Stats con hit rate, tamaño, etc
   */
  async getStats() {
    const hitRate = this.hits + this.misses > 0
      ? ((this.hits / (this.hits + this.misses)) * 100).toFixed(2)
      : 0;
    
    const internalStats = await this._getStats();
    
    return {
      name: this.name,
      hits: this.hits,
      misses: this.misses,
      hitRate: `${hitRate}%`,
      ...internalStats,
    };
  }
  
  /**
   * Log con formato consistente (protegido)
   * @protected
   */
  log(prefix, message = '', extra = '') {
    const timestamp = new Date().toISOString().slice(11, 19);
    console.log(
      `${COLORS.BLUE}[${timestamp}]${COLORS.RESET} ` +
      `${COLORS.GREEN}[${this.name}]${COLORS.RESET} ` +
      `${prefix} ${message} ${extra}`
    );
  }
  
  /**
   * Error log con formato consistente (protegido)
   * @protected
   */
  error(prefix, error) {
    console.error(
      `${COLORS.RED}[${this.name}]${COLORS.RESET} ` +
      `${prefix}:`,
      error.message || error
    );
  }
  
  /**
   * Calcula tasa de hit rate
   * @returns {number} Porcentaje de hits (0-100)
   */
  getHitRate() {
    const total = this.hits + this.misses;
    return total > 0 ? (this.hits / total) * 100 : 0;
  }
}

export default CacheManager;
