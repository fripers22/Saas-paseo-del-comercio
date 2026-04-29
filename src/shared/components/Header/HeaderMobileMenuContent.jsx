import { UserButton } from '@clerk/nextjs';
import CategoryDropdown from './CategoryDropdown/CategoryDropdown';
import { NotificationBell } from '../Notifications';

export function HeaderMobileMenuContent({
  isSignedIn,
  hasStore,
  isDark,
  onLogin,
  onCreateStore,
  onLogout,
  onNavigate
}) {
  return (
    <>
      {!isSignedIn ? (
        <>
          <div className="mobile-menu-item">
            <button className="mobile-menu-auth-btn mobile-menu-auth-btn--login" onClick={onLogin}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Iniciar Sesión</span>
            </button>
          </div>

          <div className="mobile-menu-item">
            <button className="mobile-menu-auth-btn mobile-menu-auth-btn--register" onClick={onLogin}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <line x1="19" y1="8" x2="19" y2="14" />
                <line x1="22" y1="11" x2="16" y2="11" />
              </svg>
              <span>Soy Emprendedor</span>
            </button>
          </div>
        </>
      ) : (
        <div className="mobile-menu-item mobile-user-photo-section">
          <div className="mobile-user-button-wrapper mobile-user-pulse">
            <UserButton
              appearance={{
                baseTheme: isDark ? 'dark' : 'light',
                elements: {
                  userButtonAvatarBox: { width: '60px', height: '60px' },
                  userButtonPopoverFooter: { display: 'none' },
                  userButtonPopoverActionButton: {
                    fontSize: '20px',
                    padding: '16px 20px',
                    fontWeight: '500'
                  },
                  userButtonPopoverActionButtonText: {
                    color: isDark ? '#f9fafb' : '#111827'
                  },
                  userButtonPopoverActionButtonIcon: {
                    width: '28px',
                    height: '28px',
                    color: isDark ? '#f59e0b' : '#8b5cf6'
                  },
                  userPreviewMainIdentifier: {
                    fontSize: '18px',
                    fontWeight: '600',
                    color: isDark ? '#ffffff' : '#111827'
                  },
                  userPreviewSecondaryIdentifier: {
                    fontSize: '16px',
                    color: isDark ? '#d1d5db' : '#4b5563'
                  },
                  userButtonPopoverContent: {
                    backgroundColor: isDark ? '#1a1a1a' : '#ffffff',
                    borderColor: isDark ? '#d4af37' : '#8b5cf6'
                  },
                  userButtonPopoverActionButton__manageAccount: {
                    display: 'none'
                  }
                }
              }}
            />
          </div>
        </div>
      )}

      <div className="mobile-menu-action-buttons">
        <div className="mobile-menu-action-btn-wrapper">
          <NotificationBell inMobileMenu={true} />
        </div>
      </div>

      {isSignedIn && hasStore === true && (
        <div className="mobile-menu-item mobile-menu-item--lowered">
          <button className="mobile-menu-admin-panel-btn" onClick={() => {
            window.location.href = '/dashboard';
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            <span>Panel de Administración (Tienda)</span>
          </button>
        </div>
      )}

      <div className="mobile-menu-item mobile-menu-item--lowered">
        <CategoryDropdown inMobileMenu={true} onNavigate={onNavigate} />
      </div>

      {isSignedIn && hasStore === false && (
        <div className="mobile-menu-item mobile-menu-item--lowered">
          <button className="mobile-menu-create-store-btn" onClick={onCreateStore}>
            <span>Crear Mi Tienda</span>
          </button>
        </div>
      )}

      {isSignedIn && (
        <div className="mobile-menu-item mobile-menu-item--lowered">
          <button className="mobile-menu-logout-btn" onClick={onLogout}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            <span>Cerrar Sesión</span>
          </button>
        </div>
      )}
    </>
  );
}
