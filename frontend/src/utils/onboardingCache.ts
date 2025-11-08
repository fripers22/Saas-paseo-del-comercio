/**
 * Sistema de caché para datos de onboarding
 * Almacena temporalmente datos de tienda y producto en localStorage
 * hasta que el usuario complete todo el proceso
 */

import type { TiendaFormData, ProductoFormData } from '../types';

const CACHE_KEY = 'pasaje_onboarding_data';
const MAX_CACHE_AGE_DAYS = 7; // Días antes de considerar el cache obsoleto

export interface OnboardingCacheData {
  tienda: {
    data: Partial<TiendaFormData>;
    fotoPerfil?: string; // base64
    fotoPortada?: string; // base64
  } | null;
  producto: {
    data: Partial<ProductoFormData>;
    imagenes?: string[]; // array de base64
  } | null;
  pasoActual: number;
  timestamp: number;
}

/**
 * Sistema de caché de onboarding
 */
export const onboardingCache = {
  /**
   * Guardar datos de tienda en cache
   */
  saveTienda(data: Partial<TiendaFormData>, fotoPerfil?: string, fotoPortada?: string): void {
    try {
      const currentData = this.getData();
      const newData: OnboardingCacheData = {
        ...currentData,
        tienda: {
          data,
          fotoPerfil,
          fotoPortada,
        },
        timestamp: Date.now(),
      };
      
      localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
      console.log('✅ [Cache] Datos de tienda guardados', data);
    } catch (error) {
      console.error('❌ [Cache] Error guardando tienda:', error);
    }
  },

  /**
   * Guardar datos de producto en cache
   */
  saveProducto(data: Partial<ProductoFormData>, imagenes?: string[]): void {
    try {
      const currentData = this.getData();
      const newData: OnboardingCacheData = {
        ...currentData,
        producto: {
          data,
          imagenes,
        },
        timestamp: Date.now(),
      };
      
      localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
      console.log('✅ [Cache] Datos de producto guardados', data);
    } catch (error) {
      console.error('❌ [Cache] Error guardando producto:', error);
    }
  },

  /**
   * Guardar paso actual
   */
  savePaso(paso: number): void {
    try {
      const currentData = this.getData();
      const newData: OnboardingCacheData = {
        ...currentData,
        pasoActual: paso,
        timestamp: Date.now(),
      };
      
      localStorage.setItem(CACHE_KEY, JSON.stringify(newData));
      console.log('✅ [Cache] Paso guardado:', paso);
    } catch (error) {
      console.error('❌ [Cache] Error guardando paso:', error);
    }
  },

  /**
   * Obtener todos los datos del cache
   */
  getData(): OnboardingCacheData {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      
      if (!cached) {
        return this.getEmptyData();
      }
      
      const data: OnboardingCacheData = JSON.parse(cached);
      
      // Verificar si el cache es muy antiguo
      if (this.isCacheExpired(data.timestamp)) {
        console.warn('⚠️ [Cache] Cache expirado, limpiando...');
        this.clear();
        return this.getEmptyData();
      }
      
      console.log('📥 [Cache] Datos recuperados', data);
      return data;
    } catch (error) {
      console.error('❌ [Cache] Error leyendo cache:', error);
      return this.getEmptyData();
    }
  },

  /**
   * Obtener solo datos de tienda
   */
  getTienda(): OnboardingCacheData['tienda'] {
    const data = this.getData();
    return data.tienda;
  },

  /**
   * Obtener solo datos de producto
   */
  getProducto(): OnboardingCacheData['producto'] {
    const data = this.getData();
    return data.producto;
  },

  /**
   * Obtener paso actual
   */
  getPaso(): number {
    const data = this.getData();
    return data.pasoActual;
  },

  /**
   * Verificar si hay datos en cache
   */
  hasData(): boolean {
    const data = this.getData();
    return !!(data.tienda || data.producto);
  },

  /**
   * Verificar si hay datos de tienda
   */
  hasTienda(): boolean {
    const data = this.getData();
    return !!data.tienda;
  },

  /**
   * Verificar si hay datos de producto
   */
  hasProducto(): boolean {
    const data = this.getData();
    return !!data.producto;
  },

  /**
   * Limpiar todo el cache
   */
  clear(): void {
    try {
      localStorage.removeItem(CACHE_KEY);
      console.log('🧹 [Cache] Cache limpiado');
    } catch (error) {
      console.error('❌ [Cache] Error limpiando cache:', error);
    }
  },

  /**
   * Obtener edad del cache en días
   */
  getCacheAge(): number {
    const data = this.getData();
    if (!data.timestamp) return 0;
    
    const ageMs = Date.now() - data.timestamp;
    return Math.floor(ageMs / (1000 * 60 * 60 * 24));
  },

  /**
   * Verificar si el cache está expirado
   */
  isCacheExpired(timestamp: number): boolean {
    if (!timestamp) return true;
    
    const ageMs = Date.now() - timestamp;
    const ageDays = ageMs / (1000 * 60 * 60 * 24);
    
    return ageDays > MAX_CACHE_AGE_DAYS;
  },

  /**
   * Obtener estructura de datos vacía
   */
  getEmptyData(): OnboardingCacheData {
    return {
      tienda: null,
      producto: null,
      pasoActual: 1,
      timestamp: Date.now(),
    };
  },

  /**
   * Verificar si el cache es válido y reciente
   */
  isValid(): boolean {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return false;
      
      const data: OnboardingCacheData = JSON.parse(cached);
      return !this.isCacheExpired(data.timestamp);
    } catch {
      return false;
    }
  },
};
