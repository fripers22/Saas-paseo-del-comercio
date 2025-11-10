/**
 * Servicio para gestión de onboarding
 */

import type { OnboardingStatus, OnboardingResponse } from '../types';

const API_BASE_URL = 'http://localhost:5000';

export const onboardingService = {
  /**
   * Obtener estado de onboarding del usuario actual
   */
  async obtenerEstado(): Promise<OnboardingStatus> {
    const response = await fetch(`${API_BASE_URL}/onboarding/estado`, {
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al obtener estado de onboarding');
    }
    
    const result: OnboardingResponse = await response.json();
    return result.onboarding;
  },

  /**
   * Verificar si el onboarding está completo
   */
  async estaCompleto(): Promise<boolean> {
    try {
      const estado = await this.obtenerEstado();
      return estado.onboarding_completado;
    } catch (error) {
      return false;
    }
  },

  /**
   * Marcar tienda como creada (usado internamente)
   */
  async marcarTiendaCreada(): Promise<OnboardingStatus> {
    const response = await fetch(`${API_BASE_URL}/onboarding/marcar-tienda`, {
      method: 'POST',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al marcar tienda');
    }
    
    const result: OnboardingResponse = await response.json();
    return result.onboarding;
  },

  /**
   * Marcar producto como creado (usado internamente)
   */
  async marcarProductoCreado(): Promise<OnboardingStatus> {
    const response = await fetch(`${API_BASE_URL}/onboarding/marcar-producto`, {
      method: 'POST',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al marcar producto');
    }
    
    const result: OnboardingResponse = await response.json();
    return result.onboarding;
  },

  /**
   * Completar onboarding manualmente
   */
  async completar(): Promise<OnboardingStatus> {
    const response = await fetch(`${API_BASE_URL}/onboarding/completar`, {
      method: 'POST',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al completar onboarding');
    }
    
    const result: OnboardingResponse = await response.json();
    return result.onboarding;
  },

  /**
   * Resetear onboarding (solo para testing)
   */
  async resetear(): Promise<OnboardingStatus> {
    const response = await fetch(`${API_BASE_URL}/onboarding/resetear`, {
      method: 'POST',
      credentials: 'include',
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Error al resetear onboarding');
    }
    
    const result: OnboardingResponse = await response.json();
    return result.onboarding;
  },

  /**
   * Completar todo el onboarding de forma atómica
   * Envía todos los datos desde el cache al backend en una sola transacción
   */
  async completarTodo(data: {
    tienda: any;
    producto: any;
    foto_perfil_base64?: string;
    foto_portada_base64?: string;
    imagenes_producto_base64?: string[];
  }): Promise<{ tienda: any; producto: any }> {
    
      tieneTienda: !!data.tienda,
      tieneProducto: !!data.producto,
      tieneFotoPerfil: !!data.foto_perfil_base64,
      tieneFotoPortada: !!data.foto_portada_base64,
      cantidadImagenesProducto: data.imagenes_producto_base64?.length || 0
    });
    
    const payload = {
      tienda_data: data.tienda,
      producto_data: data.producto,
      foto_perfil_base64: data.foto_perfil_base64,
      foto_portada_base64: data.foto_portada_base64,
      imagenes_producto_base64: data.imagenes_producto_base64 || [],
    };
    
      tienda_data_keys: Object.keys(payload.tienda_data || {}),
      producto_data_keys: Object.keys(payload.producto_data || {}),
      foto_perfil_size: payload.foto_perfil_base64?.length || 0,
      foto_portada_size: payload.foto_portada_base64?.length || 0,
      imagenes_count: payload.imagenes_producto_base64.length
    });
    
    
    try {
      const response = await fetch(`${API_BASE_URL}/onboarding/completar-todo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      
        status: response.status,
        statusText: response.statusText,
        ok: response.ok,
        headers: Object.fromEntries(response.headers.entries())
      });
      
      if (!response.ok) {
        let errorMessage = 'Error al completar onboarding';
        
        try {
          const error = await response.json();
          errorMessage = error.error || errorMessage;
        } catch (parseError) {
          const textError = await response.text();
        }
        
        throw new Error(errorMessage);
      }
      
      const result = await response.json();
      
      
      return {
        tienda: result.tienda,
        producto: result.producto,
      };
    } catch (error) {
      throw error;
    }
  },
};
