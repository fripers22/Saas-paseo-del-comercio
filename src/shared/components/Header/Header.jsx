'use client';
import { useUser, UserButton, useClerk } from "@clerk/nextjs";
import { useRouter, usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from '../../../lib/navigation';
import { useFlexibleTheme } from '../../context/useFlexibleTheme';
import CategoryDropdown from './CategoryDropdown/CategoryDropdown';
import filtrosData from '../../data/Filtro/index.js';
import { NotificationBell } from '../Notifications';
import { safeLogout } from '../../utils/clerk-error-handler';
import { toProxyUrl } from '../../utils/imageProxy';

const resolveImageSrc = (value) => {
  if (!value) return '';
  if (typeof value === 'string') return toProxyUrl(value);
  if (typeof value === 'object') {
    const candidate = value.url_thumb || value.url_medium || value.url_large || value.url_imagen || '';
    return candidate ? toProxyUrl(candidate) : '';
  }
  return '';
};

export function Header({ onNavigate }) {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);
  const [viewedProducts, setViewedProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hasStore, setHasStore] = useState(null); // null = no verificado, true = tiene tienda, false = no tiene
  const [checkingStore, setCheckingStore] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const { isSignedIn, isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const pathname = usePathname();

  // Montar componente en cliente para evitar SSR issues
  useEffect(() => {
    setMounted(true);
  }, []);

useEffect(() => {
  const history = JSON.parse(localStorage.getItem('search_history')) || [];
  const viewed = JSON.parse(localStorage.getItem('viewed_products')) || [];

  setSearchHistory(history.slice(0, 4));
  setViewedProducts(viewed.slice(0, 4));
}, []);

// Calcular dinámicamente la altura del header para posicionar el menú móvil
useEffect(() => {
  let resizeTimeout;
  let rafId;

  const updateHeaderHeight = () => {
    // Usar requestAnimationFrame para esperar al siguiente frame de renderizado
    rafId = requestAnimationFrame(() => {
      const headerElement = document.querySelector('.site-header');
      if (headerElement) {
        const height = headerElement.offsetHeight;
        document.documentElement.style.setProperty('--header-height', `${height}px`);
      }
    });
  };

  // Debounce para resize: esperar a que termine de redimensionar
  const handleResize = () => {
    if (resizeTimeout) {
      clearTimeout(resizeTimeout);
    }
    
    // Actualizar inmediatamente (con RAF)
    updateHeaderHeight();
    
    // Y después de 150ms para asegurar que el layout se estabilizó
    resizeTimeout = setTimeout(() => {
      updateHeaderHeight();
    }, 150);
  };

  // Ejecutar inmediatamente
  updateHeaderHeight();

  // Ejecutar en resize con debounce
  window.addEventListener('resize', handleResize);
  
  // Observer para detectar cambios en el header (cambios de clase, estructura, etc.)
  const headerElement = document.querySelector('.site-header');
  let observer;
  
  if (headerElement) {
    observer = new MutationObserver(() => {
      updateHeaderHeight();
    });
    
    observer.observe(headerElement, {
      attributes: true,
      childList: true,
      subtree: true,
      attributeFilter: ['class', 'style']
    });
  }

  // Ejecutar con un pequeño delay para asegurar que el DOM esté listo
  const timeoutId = setTimeout(updateHeaderHeight, 100);

  return () => {
    window.removeEventListener('resize', handleResize);
    if (resizeTimeout) clearTimeout(resizeTimeout);
    if (rafId) cancelAnimationFrame(rafId);
    if (timeoutId) clearTimeout(timeoutId);
    if (observer) observer.disconnect();
  };
}, []);




  const navigate = useNavigate();
  const { theme, toggleTheme, isDark } = useFlexibleTheme();

  // Verificar si el usuario tiene tienda registrada
  useEffect(() => {
    const checkUserStore = async () => {
      if (!isLoaded || !isSignedIn || !user) {
        setCheckingStore(false);
        return;
      }

      try {
        const response = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setHasStore(true);
        } else {
          setHasStore(false);
        }
      } catch (error) {
        console.error('Error al verificar tienda del usuario:', error);
        setHasStore(false);
      } finally {
        setCheckingStore(false);
      }
    };

    checkUserStore();
  }, [isLoaded, isSignedIn, user]);

  // Verificar si el usuario actual es administrador
  useEffect(() => {
    const checkAdminRole = async () => {
      if (!isLoaded || !isSignedIn) {
        setIsAdmin(false);
        return;
      }

      try {
        const response = await fetch('/api/usuarios/is-admin', {
          method: 'GET',
          credentials: 'include',
        });
        const result = await response.json();
        setIsAdmin(Boolean(result?.success && result?.isAdmin));
      } catch {
        setIsAdmin(false);
      }
    };

    checkAdminRole();
  }, [isLoaded, isSignedIn]);

const handleSearch = (e) => {
  e.preventDefault();
  if (searchQuery.trim()) {
    const key = 'search_history';
const history = JSON.parse(localStorage.getItem(key)) || [];
const updated = [
  searchQuery.trim(),
  ...history.filter(q => q !== searchQuery.trim())
].slice(0, 4);

localStorage.setItem(key, JSON.stringify(updated));
setSearchHistory(updated);


    // Codificar el texto para URL
    const queryCodificado = encodeURIComponent(searchQuery.trim());
    
    // Redirigir a la nueva vista de filtros con el query de búsqueda
    // Usa el mismo patrón de navegación que usas en otras funciones
    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = `/filtros?q=${queryCodificado}`;
      }, 150);
    } else {
      // Si estás usando React Router o Next.js navigation
      navigate(`/filtros?q=${queryCodificado}`);
    }
  }
};

  const handleLogoClick = () => {
    // No navegar si ya estamos en home
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      return;
    }
    
    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = '/';
      }, 150);
    } else {
      navigate('/');
    }
  };

  const isCategoryRoute = Boolean(pathname && pathname.startsWith('/plazoleta/'));

  const handleCategoryBackClick = () => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      return;
    }

    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = '/';
      }, 150);
    } else {
      navigate('/');
    }
  };

  const navigateWithTransition = (targetUrl) => {
    const normalizedTarget = String(targetUrl || '/login').replace(/^\/+/g, '/');

    try {
      if (typeof window !== 'undefined') {
        const hasEntrepreneurIntent = normalizedTarget.includes('entrepreneur=1')
          || normalizedTarget.includes('redirect_url=/dashboard');
        if (hasEntrepreneurIntent) {
          window.sessionStorage.setItem('postLoginEntrepreneurIntent', '1');
        }
      }
    } catch {
      // Ignorar errores de storage en navegación.
    }

    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = normalizedTarget;
      }, 150);
    } else {
      navigate(normalizedTarget);
    }
  };

  const handleLoginClick = () => {
    const redirectTarget = '/login?redirect_url=/dashboard&entrepreneur=1';
    navigateWithTransition(redirectTarget);
  };

  const handleEntrepreneurClick = () => {
    const redirectTarget = '/login?redirect_url=/dashboard&entrepreneur=1';
    navigateWithTransition(redirectTarget);
  };

  const handleRegisterClick = () => {
    setMenuOpen(false);
    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = '/registro';
      }, 150);
    } else {
      navigate('/registro');
    }
  };

  const toggleMenu = () => {
    const newMenuState = !menuOpen;
    setMenuOpen(newMenuState);
    
    // Si se está cerrando el menú móvil, asegurarse de que el dropdown de categorías también se cierre
    // Esto se maneja automáticamente porque el CategoryDropdown se desmonta cuando menuOpen = false
  };

  const handleThemeToggle = () => {
    toggleTheme();
  };

  const handleCreateStore = () => {
    setMenuOpen(false);
    
    // SIEMPRE usar window.location.href para navegación directa
    window.location.href = '/crear-tienda';
  };

  const handleAdminVerificationPanel = () => {
    setMenuOpen(false);
    window.location.href = '/admin/verificacion-emprendimientos';
  };

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      // Usar signOut de Clerk directamente (más confiable que safeLogout)
      await signOut({ redirectUrl: "/" });
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      // Fallback: redirigir manualmente
      window.location.href = '/';
    }
  };

    // Función para manejar el clic en Filtros
  const handleFiltrosClick = () => {
    setMenuOpen(false); // Cierra el menú móvil si está abierto
    
    // Usa el mismo patrón de navegación que las otras funciones
    if (onNavigate) {
      onNavigate();
      setTimeout(() => {
        window.location.href = '/filtros'; // O la ruta que quieras usar
      }, 150);
    } else {
      navigate('/filtros'); // O la ruta que quieras usar
    }
  };



  return (
    <header className="site-header" data-header-theme={theme}>
      <div className="header-container">
        {/* Contenedor Izquierdo: Logo + Categorías */}
        <div className="header-left">
          {/* Logo */}
          <div className="header-logo" onClick={handleLogoClick}>
            <img 
              src="/assets/logo/logo.jpeg" 
              alt="Logo Paseo del Comercio" 
              className="header-logo-img"
            />
            <div className="header-logo-content">
              <h1 className="header-logo-text">Paseo del Comercio</h1>
              <p className="header-logo-subtitle">Centro Comercial Virtual</p>
            </div>
            {isCategoryRoute && (
              <button
                type="button"
                className="header-back-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCategoryBackClick();
                }}
                aria-label="Volver al inicio"
                title="Volver"
              >
                ←
              </button>
            )}
          </div>

          {/* Desplegable de categorías */}
          <div className="header-categories">
            <CategoryDropdown onNavigate={onNavigate} />
          </div>
        </div>

        {/* Contenedor Central: Búsqueda */}
        <div className="header-center">
          {/* Contenedor de búsqueda con botón de menú para móviles */}
          <div className="header-search-wrapper">
            {/* Barra de búsqueda */}
            <div className="header-search">
              <form onSubmit={handleSearch} className="search-form">
                <input
                  type="search"
                  inputMode="search"
                  className="search-input"
                  placeholder="Buscar tiendas, productos o servicios..."
                  value={searchQuery}
                  onChange={async (e) => {
  const value = e.target.value;
  setSearchQuery(value);

  if (value.length < 2) {
    setSuggestions([]);
    return;
  }

  // Consultar productos reales
  const resp = await fetch('/api/cardsproductos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ limit: 50, offset: 0 })
  });

  const data = await resp.json();
  const productos = (data.data || data.products || []);

  const filtrados = productos
    .filter(p =>
      (p.nombre || p.name)
        .toLowerCase()
        .includes(value.toLowerCase())
    )
    .slice(0, 6);

  setSuggestions(filtrados);
}}

                  onFocus={() => setShowSearch(true)}
                  onBlur={() => setTimeout(() => setShowSearch(false), 200)}
                  autoComplete="off"
                />
                <button type="submit" className="search-btn" aria-label="Buscar">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="8"/>
                    <path d="m21 21-4.35-4.35"/>
                  </svg>
                </button>
              </form>
              
{showSearch && (
  <div className="search-history-dropdown">

{viewedProducts.length > 0 && (
  <>
  {suggestions.length > 0 && (
  <>
    <div className="search-section-title">Sugerencias</div>
    {suggestions.map((prod) => (
      <div
        key={prod.id}
        className="search-suggestion-item"
        onClick={() =>
          navigate(`/filtros?q=${encodeURIComponent(prod.nombre || prod.name)}`)
        }
      >
        <img src={resolveImageSrc(prod.imagen || prod.image)} alt="" />
        <span>{prod.nombre || prod.name}</span>
      </div>
    ))}
  </>
)}

    <div className="search-section-title">Vistos recientemente</div>

    <div className="viewed-products-row">
      {viewedProducts.slice(0, 4).map((prod) => (


          
          <div
            key={prod.id}
            className="viewed-product-item"


            onClick={() => navigate(`/filtros?q=${encodeURIComponent(prod.nombre)}`)}
          >
            <img src={resolveImageSrc(prod.imagen || prod.image)} alt={prod.nombre} />
            <div>
              <div className="viewed-product-name">{prod.nombre}</div>
              <div className="viewed-product-price">${prod.precio}</div>
            </div>
          </div>

        ))}
        </div>
      </>
    )}

    {searchHistory.length > 0 && (
      <>
        <div className="search-section-title">Búsquedas recientes</div>
        {searchHistory.map((item, index) => (
          <div
            key={index}
            className="search-history-item"
            onClick={() => {
              setSearchQuery(item);
              navigate(`/filtros?q=${encodeURIComponent(item)}`);
            }}
          >
            🔍 {item}
          </div>
        ))}
      </>
    )}

  </div>
)}

            </div>

            {/* Botón de cambio de tema (solo móviles) */}
            <button
              className="mobile-theme-toggle-btn"
              onClick={toggleTheme}
              aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
              title={isDark ? 'Modo Día' : 'Modo Noche'}
            >
              <div className="theme-toggle-icon">
                {isDark ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="5"/>
                    <line x1="12" y1="1" x2="12" y2="3"/>
                    <line x1="12" y1="21" x2="12" y2="23"/>
                    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                    <line x1="1" y1="12" x2="3" y2="12"/>
                    <line x1="21" y1="12" x2="23" y2="12"/>
                    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                  </svg>
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                  </svg>
                )}
              </div>
            </button>

            {/* Botón de menú hamburguesa (solo visible en móviles) */}
            <button
              className="mobile-menu-btn"
              onClick={toggleMenu}
              aria-label="Abrir menú"
              aria-expanded={menuOpen}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {menuOpen ? (
                  // Icono X cuando está abierto
                  <>
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </>
                ) : (
                  // Icono hamburguesa cuando está cerrado
                  <>
                    <line x1="3" y1="12" x2="21" y2="12"/>
                    <line x1="3" y1="6" x2="21" y2="6"/>
                    <line x1="3" y1="18" x2="21" y2="18"/>
                  </>
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Contenedor Derecho: Tema + Auth */}
        <div className="header-right">
          
          {/* Campana de notificaciones - Solo si está autenticado */}
          {isSignedIn && <NotificationBell />}
                    
          {/* Botón Crear Tienda - Solo si el usuario está autenticado y NO tiene tienda */}
          {isSignedIn && hasStore === false && (
            <button 
              className="create-store-btn" 
              onClick={handleCreateStore}
              title="Crear mi tienda"
            >
              <span>Crear Tienda</span>
            </button>
          )}

          {/* Panel de Verificación - Solo administradores */}
          {isSignedIn && isAdmin && (
            <button
              className="create-store-btn"
              onClick={handleAdminVerificationPanel}
              title="Panel de verificación legal"
            >
              <span>Panel Verificaciones</span>
            </button>
          )}

          {/* Botón de cambio de tema */}
          <button 
            className="theme-toggle-btn" 
            onClick={toggleTheme}
            aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
            title={isDark ? 'Modo Día' : 'Modo Noche'}
          >
            <div className="theme-toggle-icon">
              {isDark ? (
                // Icono de Sol (modo día)
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="5"/>
                  <line x1="12" y1="1" x2="12" y2="3"/>
                  <line x1="12" y1="21" x2="12" y2="23"/>
                  <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                  <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                  <line x1="1" y1="12" x2="3" y2="12"/>
                  <line x1="21" y1="12" x2="23" y2="12"/>
                  <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                  <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                </svg>
              ) : (
                // Icono de Luna (modo noche)
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                </svg>
              )}
            </div>
            <span>{isDark ? 'Día' : 'Noche'}</span>
          </button>

          {/* Botones de autenticación */}
<div className="header-auth">
  {!isSignedIn ? (
    <>
      <button className="auth-btn auth-btn--login" onClick={handleLoginClick}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
          <circle cx="12" cy="7" r="4"/>
        </svg>
        <span>Iniciar Sesión</span>
      </button>

      <button className="auth-btn auth-btn--register" onClick={handleEntrepreneurClick}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
          <circle cx="9" cy="7" r="4"/>
          <line x1="19" y1="8" x2="19" y2="14"/>
          <line x1="22" y1="11" x2="16" y2="11"/>
        </svg>
        <span className="auth-btn-text">Soy Emprendedor</span>
      </button>
    </>
  ) : (
    <div className="header-user">
       <UserButton
        afterSignOutUrl="/"
        appearance={{
          baseTheme: isDark ? "dark" : "light",
          variables: {
            colorBackground: isDark ? "#0f1115" : "#ffffff",
            colorText: isDark ? "#f9fafb" : "#111827",
            colorPrimary: isDark ? "#f59e0b" : "#8b5cf6",
            colorNeutral: isDark ? "#d1d5db" : "#4b5563",
          },
          elements: {
            userButtonAvatarBox: {
              width: "40px",
              height: "40px",
              borderRadius: "9999px",
              border: isDark ? "2px solid #d4af37" : "2px solid #8b5cf6",
            },
            userButtonPopoverCard: {
              width: "320px",
              maxWidth: "92vw",
            },
            userButtonPopoverFooter: {
              display: "none",
            },
            userButtonPopoverContent: {
              backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
              borderColor: isDark ? "#d4af37" : "#8b5cf6",
            },
            userButtonPopoverActionButton: {
              color: isDark ? "#f9fafb" : "#111827",
              borderRadius: "10px",
            },
            userButtonPopoverActionButtonText: {
              color: isDark ? "#f9fafb" : "#111827",
            },
            userButtonPopoverActionButtonIcon: {
              color: isDark ? "#f59e0b" : "#8b5cf6",
            },
            userPreviewMainIdentifier: {
              color: isDark ? "#ffffff" : "#111827",
            },
            userPreviewSecondaryIdentifier: {
              color: isDark ? "#d1d5db" : "#4b5563",
            },
          },
        }}
        signOutOptions={{
          redirectUrl: "/",
        }}
      >
        {hasStore === true && (
          <UserButton.MenuItems>
            <UserButton.Action
              label="Panel de Administración (Tienda)"
              labelIcon={
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                </svg>
              }
              onClick={() => window.location.href = '/dashboard'}
            />
          </UserButton.MenuItems>
        )}
      </UserButton>
    </div>
  )}
</div>



        </div>
      </div>

      {/* Backdrop para menú móvil - PORTAL */}
      {mounted && menuOpen && createPortal(
        <div className="mobile-menu-backdrop" onClick={toggleMenu} />,
        document.body
      )}

      {/* Menú desplegable para móviles - PORTAL */}
      {mounted && createPortal(
        <div className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`}>
          {/* Botones de autenticación O Foto del Usuario Logueado */}
          {!isSignedIn ? (
            <>
              <div className="mobile-menu-item">
                <button className="mobile-menu-auth-btn mobile-menu-auth-btn--login" onClick={handleLoginClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                    <circle cx="12" cy="7" r="4"/>
                  </svg>
                  <span>Iniciar Sesión</span>
                </button>
              </div>

              <div className="mobile-menu-item">
                <button className="mobile-menu-auth-btn mobile-menu-auth-btn--register" onClick={handleEntrepreneurClick}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <line x1="19" y1="8" x2="19" y2="14"/>
                    <line x1="22" y1="11" x2="16" y2="11"/>
                  </svg>
                  <span>Soy Emprendedor</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="mobile-menu-item mobile-user-photo-section">
                <div className="mobile-user-button-wrapper mobile-user-pulse">
                  <UserButton 
                    appearance={{ 
                      baseTheme: isDark ? "dark" : "light",
                      elements: { 
                        userButtonAvatarBox: { width: '60px', height: '60px' },
                        userButtonPopoverFooter: { display: 'none' },
                        userButtonPopoverActionButton: {
                          fontSize: '20px',
                          padding: '16px 20px',
                          fontWeight: '500',
                        },
                        userButtonPopoverActionButtonText: {
                          color: isDark ? '#f9fafb' : '#111827',
                        },
                        userButtonPopoverActionButtonIcon: {
                          width: '28px',
                          height: '28px',
                          color: isDark ? '#f59e0b' : '#8b5cf6',
                        },
                        userPreviewMainIdentifier: {
                          fontSize: '18px',
                          fontWeight: '600',
                          color: isDark ? '#ffffff' : '#111827',
                        },
                        userPreviewSecondaryIdentifier: {
                          fontSize: '16px',
                          color: isDark ? '#d1d5db' : '#4b5563',
                        },
                        userButtonPopoverContent: {
                          backgroundColor: isDark ? "#1a1a1a" : "#ffffff",
                          borderColor: isDark ? "#d4af37" : "#8b5cf6",
                        },
                        // Ocultar botón "Administrar cuenta" en móvil
                        userButtonPopoverActionButton__manageAccount: {
                          display: 'none',
                        }
                      } 
                    }} 
                  />
                </div>
              </div>
            </>
          )}

          {/* Botones de acciones circulares (Notificaciones y Tema) - Para todos los usuarios */}
          <div className="mobile-menu-action-buttons">
            <div className="mobile-menu-action-btn-wrapper">
              <NotificationBell inMobileMenu={true} />
            </div>
          </div>

          {/* Panel de Administración (Tienda) - Solo en móvil si tiene tienda */}
          {isSignedIn && hasStore === true && (
            <div className="mobile-menu-item mobile-menu-item--lowered">
              <button 
                className="mobile-menu-admin-panel-btn" 
                onClick={() => window.location.href = '/dashboard'}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="3" width="7" height="7"/>
                  <rect x="14" y="3" width="7" height="7"/>
                  <rect x="14" y="14" width="7" height="7"/>
                  <rect x="3" y="14" width="7" height="7"/>
                </svg>
                <span>Panel de Administración (Tienda)</span>
              </button>
            </div>
          )}

          {/* Panel de Verificación Legal - Solo en móvil si es admin */}
          {isSignedIn && isAdmin && (
            <div className="mobile-menu-item mobile-menu-item--lowered">
              <button
                className="mobile-menu-admin-panel-btn"
                onClick={handleAdminVerificationPanel}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 12l2 2 4-4"/>
                  <path d="M21 12c.55 0 1-.45 1-1V9c0-.55-.45-1-1-1h-1.26a8 8 0 0 0-1.2-2.89l.9-.9a1 1 0 0 0 0-1.41l-1.41-1.41a1 1 0 0 0-1.41 0l-.9.9A8 8 0 0 0 13 2.26V1c0-.55-.45-1-1-1h-2c-.55 0-1 .45-1 1v1.26a8 8 0 0 0-2.89 1.2l-.9-.9a1 1 0 0 0-1.41 0L2.39 2.98a1 1 0 0 0 0 1.41l.9.9A8 8 0 0 0 2.26 8H1c-.55 0-1 .45-1 1v2c0 .55.45 1 1 1h1.26a8 8 0 0 0 1.2 2.89l-.9.9a1 1 0 0 0 0 1.41l1.41 1.41a1 1 0 0 0 1.41 0l.9-.9A8 8 0 0 0 9 21.74V23c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-1.26a8 8 0 0 0 2.89-1.2l.9.9a1 1 0 0 0 1.41 0l1.41-1.41a1 1 0 0 0 0-1.41l-.9-.9A8 8 0 0 0 21.74 13H23c.55 0 1-.45 1-1v-2c0-.55-.45-1-1-1h-1.26"/>
                </svg>
                <span>Panel Verificaciones</span>
              </button>
            </div>
          )}

          {/* Categorías */}
          <div className="mobile-menu-item mobile-menu-item--lowered">
            <CategoryDropdown inMobileMenu={true} />
          </div>

          {/* Botón Crear Tienda - Solo si está autenticado y no tiene tienda */}
          {isSignedIn && hasStore === false && (
            <div className="mobile-menu-item mobile-menu-item--lowered">
              <button className="mobile-menu-create-store-btn" onClick={handleCreateStore}>
                <span>Crear Mi Tienda</span>
              </button>
            </div>
          )}

          {/* Botón Cerrar Sesión - Solo si está autenticado */}
          {isSignedIn && (
            <div className="mobile-menu-item mobile-menu-item--lowered">
              <button className="mobile-menu-logout-btn" onClick={handleLogout}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
                  <polyline points="16 17 21 12 16 7"/>
                  <line x1="21" y1="12" x2="9" y2="12"/>
                </svg>
                <span>Cerrar Sesión</span>
              </button>
            </div>
          )}

          </div>,
        document.body
      )}
    </header>
  );
}

export default Header;