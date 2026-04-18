'use client';

import { useLogout } from '@/shared/viewmodel/useLogout';

export default function LogoutButton({ isDark = false }) {
  const { logout, isLoading } = useLogout();

  return (
    <button
      onClick={handleLogout}
      disabled={isLoading}
      style={{
        background: 'transparent',
        border: 'none',
        color: isDark ? '#d4af37' : '#8b5cf6',
        cursor: 'pointer',
        padding: '8px 16px',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        transition: 'all 0.2s ease',
        opacity: isLoading ? 0.7 : 1
      }}
      onMouseEnter={(e) => {
        e.target.style.background = isDark ? 'rgba(212, 175, 55, 0.1)' : 'rgba(139, 92, 246, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.target.style.background = 'transparent';
      }}
    >
      {isLoading ? (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="spinner">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeOpacity="0.25" fill="none" />
            <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeLinecap="round" />
          </svg>
          Cerrando...
        </>
      ) : (
        <>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          Cerrar Sesión
        </>
      )}
    </button>
  );
}l