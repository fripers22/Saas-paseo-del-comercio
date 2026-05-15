import { UserButton } from '@clerk/nextjs';
import { NotificationBell } from '../Notifications';

export function HeaderRightSection({
  isSignedIn,
  hasStore,
  onCreateStore,
  toggleTheme,
  isDark,
  onLogin,
  onRegister
}) {
  return (
    <div className="header-right">
      {isSignedIn && <NotificationBell />}

      {isSignedIn && hasStore === false && (
        <button className="create-store-btn" onClick={onCreateStore} title="Crear mi tienda">
          <span>Crear Tienda</span>
        </button>
      )}

      <button
        className="theme-toggle-btn"
        onClick={toggleTheme}
        aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
        title={isDark ? 'Modo Día' : 'Modo Noche'}
      >
        <div className="theme-toggle-icon">
          {isDark ? (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          ) : (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </div>
        <span>{isDark ? 'Día' : 'Noche'}</span>
      </button>

      <div className="header-auth">
        {!isSignedIn ? (
          <>
            <button className="auth-btn auth-btn--login" onClick={onLogin}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Iniciar Sesión</span>
            </button>

            <button className="auth-btn auth-btn--register" onClick={onRegister}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
              <span className="auth-btn-text">Soy Emprendedor</span>
            </button>
          </>
        ) : (
          <div className="header-user">
            <UserButton
              afterSignOutUrl="/"
              appearance={{
                baseTheme: isDark ? 'dark' : 'light',
                variables: {
                  colorBackground: isDark ? '#0f1115' : '#ffffff',
                  colorText: isDark ? '#f9fafb' : '#111827',
                  colorPrimary: isDark ? '#f59e0b' : '#8b5cf6',
                  colorNeutral: isDark ? '#d1d5db' : '#4b5563'
                },
                elements: {
                  userButtonAvatarBox: {
                    width: '40px',
                    height: '40px',
                    borderRadius: '9999px',
                    border: isDark ? '2px solid #d4af37' : '2px solid #8b5cf6'
                  },
                  userButtonPopoverCard: {
                    width: '320px',
                    maxWidth: '92vw'
                  },
                  userButtonPopoverFooter: {
                    display: 'none'
                  },
                  userButtonPopoverContent: {
                    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
                    borderColor: isDark ? '#d4af37' : '#8b5cf6'
                  },
                  userButtonPopoverActionButton: {
                    color: isDark ? '#f9fafb' : '#111827',
                    borderRadius: '10px'
                  },
                  userButtonPopoverActionButtonText: {
                    color: isDark ? '#f9fafb' : '#111827'
                  },
                  userButtonPopoverActionButtonIcon: {
                    color: isDark ? '#f59e0b' : '#8b5cf6'
                  },
                  userPreviewMainIdentifier: {
                    color: isDark ? '#ffffff' : '#111827'
                  },
                  userPreviewSecondaryIdentifier: {
                    color: isDark ? '#d1d5db' : '#4b5563'
                  }
                }
              }}
              signOutOptions={{
                redirectUrl: '/'
              }}
            >
              {hasStore === true && (
                <UserButton.MenuItems>
                  <UserButton.Action
                    label="Panel de Administración (Tienda)"
                    labelIcon={
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>
                    }
                    onClick={() => {
                      window.location.href = '/dashboard';
                    }}
                  />
                </UserButton.MenuItems>
              )}
            </UserButton>
          </div>
        )}
      </div>
    </div>
  );
}
