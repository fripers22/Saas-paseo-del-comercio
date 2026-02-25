/**
 * Modal de login para reseñas
 */
import React from 'react';
import { useRouter } from 'next/router';

export function LoginModal({ 
  showLoginModal, 
  setShowLoginModal,
  isDark 
}) {
  const router = useRouter();

  if (!showLoginModal) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 10000
    }}
    onClick={() => setShowLoginModal(false)}
    >
      <div style={{
        backgroundColor: isDark ? '#1f2937' : '#ffffff',
        borderRadius: '16px',
        padding: '32px',
        maxWidth: '400px',
        width: '90%',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
        textAlign: 'center'
      }}
      onClick={(e) => e.stopPropagation()}
      >
        <div style={{
          fontSize: '48px',
          marginBottom: '16px'
        }}>
          🔒
        </div>
        <h3 style={{
          fontSize: '24px',
          fontWeight: 700,
          color: isDark ? '#ffffff' : '#1f2937',
          marginBottom: '12px'
        }}>
          Inicia sesión para continuar
        </h3>
        <p style={{
          fontSize: '16px',
          color: isDark ? '#9ca3af' : '#6b7280',
          marginBottom: '24px',
          lineHeight: '1.5'
        }}>
          Debes estar logueado para poder agregar una reseña a este producto.
        </p>
        <div style={{
          display: 'flex',
          gap: '12px',
          justifyContent: 'center'
        }}>
          <button
            onClick={() => setShowLoginModal(false)}
            style={{
              padding: '12px 24px',
              fontSize: '15px',
              fontWeight: 600,
              border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
              borderRadius: '8px',
              backgroundColor: 'transparent',
              color: isDark ? '#e5e7eb' : '#374151',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.borderColor = '#ef4444';
              e.target.style.color = '#ef4444';
            }}
            onMouseLeave={(e) => {
              e.target.style.borderColor = isDark ? '#374151' : '#d1d5db';
              e.target.style.color = isDark ? '#e5e7eb' : '#374151';
            }}
          >
            Cancelar
          </button>
          <button
            onClick={() => router.push('/login')}
            style={{
              padding: '12px 24px',
              fontSize: '15px',
              fontWeight: 600,
              border: 'none',
              borderRadius: '8px',
              backgroundColor: '#10b981',
              color: '#ffffff',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = '#059669';
              e.target.style.transform = 'translateY(-2px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = '#10b981';
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Iniciar Sesión
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginModal;
