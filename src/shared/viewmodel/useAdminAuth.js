/**
 * useAdminAuth - Hook de viewmodel para verificación de permisos admin
 * 
 * Responsabilidades:
 * - Verificar si el usuario actual es administrador
 * - Manejar redirecciones de seguridad
 * - Exponer estados de carga y verificación
 * 
 * NO hace:
 * - Lógica de negocio (solo llama a /api/usuarios/is-admin)
 * - Acceso directo a Supabase
 * 
 * @created Activity #11 - TAREA-02 Sprint 2
 */

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';

export function useAdminAuth() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAdminStatus() {
      if (!isLoaded) return;

      // Usuario no autenticado
      if (!user) {
        router.push('/login?redirect_url=' + encodeURIComponent(router.asPath));
        return;
      }

      try {
        // Verificar permisos mediante endpoint
        const response = await fetch('/api/usuarios/is-admin', {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          }
        });
        
        const data = await response.json();

        if (data.success && data.isAdmin) {
          setIsAdmin(true);
        } else {
          // No es admin, redirigir a home
          router.push('/');
        }
      } catch (error) {
        console.error('Error al verificar permisos de admin:', error);
        router.push('/');
      } finally {
        setChecking(false);
      }
    }

    checkAdminStatus();
  }, [user, isLoaded, router]);

  return {
    isAdmin,
    checking
  };
}
