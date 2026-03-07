'use client';

import React, { useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';

/**
 * Componente para proteger rutas privadas (dashboard, crear tienda)
 * Requiere que el usuario esté logueado (pero NO necesita ser admin)
 * USO: Envolver páginas privadas de vendedor/usuario con este componente
 */
export default function ProtectedRoute({ children }) {
  const { user, isLoaded } = useUser();
  const router = useRouter();

  useEffect(() => {
    console.log('🟢 [ProtectedRoute] useEffect ejecutado');
    console.log('🟢 [ProtectedRoute] isLoaded:', isLoaded);
    console.log('🟢 [ProtectedRoute] user:', user ? 'Usuario presente' : 'NO hay usuario');
    console.log('🟢 [ProtectedRoute] router.asPath:', router.asPath);
    
    if (isLoaded && !user) {
      // No autenticado, redirigir a login
      const redirectUrl = '/login?redirect_url=' + encodeURIComponent(router.asPath);
      console.log('🔴 [ProtectedRoute] Usuario NO autenticado - Redirigiendo a:', redirectUrl);
      router.push(redirectUrl);
    } else if (isLoaded && user) {
      console.log('✅ [ProtectedRoute] Usuario autenticado - Mostrando contenido protegido');
    }
  }, [user, isLoaded, router]);

  // Mostrar loading mientras carga Clerk
  if (!isLoaded) {
    console.log('⏳ [ProtectedRoute] Mostrando pantalla de carga (isLoaded=false)');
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
        <p>Cargando...</p>
        <style jsx>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Si no está autenticado, no mostrar nada (ya redirigió)
  if (!user) {
    console.log('🔴 [ProtectedRoute] Sin usuario - Retornando null');
    return null;
  }

  // Usuario autenticado, mostrar contenido
  console.log('✅ [ProtectedRoute] Render final - Mostrando children');
  return <>{children}</>;
}
