/**
 * useLogout - Hook de viewmodel para manejo de logout
 * 
 * Responsabilidades:
 * - Limpiar localStorage de la app
 * - Llamar a endpoint de logout personalizado
 * - Ejecutar signOut de Clerk
 * - Manejar estados de carga y errores
 * 
 * NO hace:
 * - Lógica de negocio (solo orquesta UI)
 * - Acceso directo a Supabase
 * 
 * @created Activity #11 - TAREA-02 Sprint 2
 */

import { useState } from 'react';
import { useClerk } from '@clerk/nextjs';

export function useLogout() {
  const { signOut } = useClerk();
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Limpia localStorage de datos específicos de la app
   */
  const clearAppStorage = () => {
    const keysToRemove = [
      'mock_organization',
      'mock_organization_members',
      'mock_notifications',
      'mock_organization_images',
      'mock_current_user'
    ];
    
    keysToRemove.forEach(key => {
      localStorage.removeItem(key);
    });
  };

  /**
   * Llama al endpoint de logout personalizado
   * No bloquea si falla (el logout de Clerk es suficiente)
   */
  const callLogoutEndpoint = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        }
      });
    } catch (apiError) {
      console.log('API logout opcional falló:', apiError);
      // No propagar error - no es crítico
    }
  };

  /**
   * Ejecuta el proceso completo de logout
   */
  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Paso 1: Limpiar datos locales
      clearAppStorage();
      
      // Paso 2: Llamar a endpoint personalizado (opcional)
      await callLogoutEndpoint();
      
      // Paso 3: Logout de Clerk con redirección
      await signOut({ 
        redirectUrl: '/',
        session: true 
      });
      
    } catch (error) {
      console.error('Error en logout:', error);
      
      // Fallback: redirección manual si Clerk falla
      setTimeout(() => {
        window.location.href = '/';
      }, 100);
      
    } finally {
      setIsLoading(false);
    }
  };

  return {
    logout,
    isLoading
  };
}
