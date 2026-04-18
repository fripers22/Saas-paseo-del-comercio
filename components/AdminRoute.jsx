'use client';

import React from 'react';
import { useAdminAuth } from '@/shared/viewmodel/useAdminAuth';

/**
 * Componente para proteger rutas de administrador
 * Verifica que el usuario sea admin antes de renderizar
 * USO: Envolver páginas en /admin/* con este componente
 */
export default function AdminRoute({ children }) {
  const { isAdmin, checking } = useAdminAuth();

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
