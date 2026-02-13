'use client';

import React, { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';

/**
 * Componente para proteger rutas de administrador
 * Verifica que el usuario sea admin antes de renderizar
 * USO: Envolver páginas en /admin/* con este componente
 */
export default function AdminRoute({ children }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkAdminStatus() {
      if (!isLoaded) return;

      if (!user) {
        // No autenticado, redirigir a login
        router.push('/login?redirect_url=' + encodeURIComponent(router.asPath));
        return;
      }

      try {
        // Verificar si es admin mediante endpoint
        // IMPORTANTE: credentials: 'include' para enviar cookies de Clerk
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
        router.push('/');
      } finally {
        setChecking(false);
      }
    }

    checkAdminStatus();
  }, [user, isLoaded, router]);

  // Mostrar loading mientras verifica
  if (checking) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #3584e4',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite'
        }} />
        <p>Verificando permisos...</p>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Si no es admin, no mostrar nada (ya redirigió)
  if (!isAdmin) {
    return null;
  }

  // Es admin, mostrar contenido
  return <>{children}</>;
}
