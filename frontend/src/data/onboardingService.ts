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
    
    console.log('🚀 [onboardingService] Iniciando completarTodo...');
    console.log('📦 [onboardingService] Datos recibidos:', {
      tienda: !!data.tienda,
      producto: !!data.producto,
      foto_perfil: !!data.foto_perfil_base64,
      foto_portada: !!data.foto_portada_base64,
      imagenes: data.imagenes_producto_base64?.length || 0
    });
    
    const payload = {
      tienda_data: data.tienda,
      producto_data: data.producto,
      foto_perfil_base64: data.foto_perfil_base64,
      foto_portada_base64: data.foto_portada_base64,
      imagenes_producto_base64: data.imagenes_producto_base64 || [],
    };
    
    console.log('📤 [onboardingService] Enviando request a:', `${API_BASE_URL}/onboarding/completar-todo`);
    
    try {
      const response = await fetch(`${API_BASE_URL}/onboarding/completar-todo`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(payload),
      });
      
      console.log('📨 [onboardingService] Response recibida:', {
        status: response.status,
        statusText: response.statusText,
        redirected: response.redirected,
        url: response.url,
        ok: response.ok
      });
      
      // Si hay una redirección a login, la sesión expiró
      if (response.redirected && response.url.includes('/login')) {
        console.error('❌ [onboardingService] Sesión expirada - redirigido a login');
        
        // Limpiar localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('usuario');
        
        // Crear error especial para que el componente pueda manejarlo
        const error = new Error('Tu sesión ha expirado. Redirigiendo al inicio de sesión...');
        (error as any).isSessionExpired = true;
        throw error;
      }
      
      if (!response.ok) {
        let errorMessage = 'Error al completar onboarding';
        
        // Verificar si la respuesta es HTML (redirección) o JSON
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          try {
            const error = await response.json();
            errorMessage = error.error || errorMessage;
          } catch (parseError) {
            // Error parseando JSON, usar mensaje por defecto
          }
        } else {
          // Si es HTML, probablemente es una redirección a login
          errorMessage = 'Sesión expirada o no autenticado. Por favor, inicia sesión nuevamente.';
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
