'use client';
import { useUser, useClerk } from '@clerk/nextjs';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from '../../../lib/navigation';
import { useFlexibleTheme } from '../../context/useFlexibleTheme';
import { useStoreVerification } from '../../viewmodel/useStoreVerification';
import CategoryDropdown from './CategoryDropdown/CategoryDropdown';
import { HeaderSearchCenter } from './HeaderSearchCenter';
import { HeaderRightSection } from './HeaderRightSection';
import { HeaderMobileMenuContent } from './HeaderMobileMenuContent';
import {
  getStoredSearchData,
  saveSearchQuery,
  navigateWithTransition
} from './headerSearchUtils';

export function Header({ onNavigate }) {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);
  const [viewedProducts, setViewedProducts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showSearch, setShowSearch] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { isSignedIn } = useUser();
  const { signOut } = useClerk();
  const pathname = usePathname();

  const { hasStore } = useStoreVerification();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const { history, viewed } = getStoredSearchData();
    setSearchHistory(history);
    setViewedProducts(viewed);
  }, []);

  useEffect(() => {
    let resizeTimeout;
    let rafId;

    const updateHeaderHeight = () => {
      rafId = requestAnimationFrame(() => {
        const headerElement = document.querySelector('.site-header');
        if (headerElement) {
          document.documentElement.style.setProperty('--header-height', `${headerElement.offsetHeight}px`);
        }
      });
    };

    const handleResize = () => {
      if (resizeTimeout) clearTimeout(resizeTimeout);
      updateHeaderHeight();
      resizeTimeout = setTimeout(updateHeaderHeight, 150);
    };

    updateHeaderHeight();
    window.addEventListener('resize', handleResize);

    const headerElement = document.querySelector('.site-header');
    let observer;

    if (headerElement) {
      observer = new MutationObserver(updateHeaderHeight);
      observer.observe(headerElement, {
        attributes: true,
        childList: true,
        subtree: true,
        attributeFilter: ['class', 'style']
      });
    }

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

  const navigateTo = (path, closeMenu) => {
    navigateWithTransition({ onNavigate, navigate, path, closeMenu });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    if (!searchQuery.trim()) return;

    const updated = saveSearchQuery(searchQuery);
    setSearchHistory(updated);
    navigateTo(`/filtros?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSuggestions = async (value, shouldNavigate = false) => {
    if (shouldNavigate) {
      navigate(`/filtros?q=${encodeURIComponent(value)}`);
      return;
    }

    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    const response = await fetch('/api/cardsproductos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ limit: 50, offset: 0 })
    });

    const data = await response.json();
    const products = data.data || data.products || [];
    const filtered = products
      .filter((product) => (product.nombre || product.name).toLowerCase().includes(value.toLowerCase()))
      .slice(0, 6);

    setSuggestions(filtered);
  };

  const handleLogoClick = () => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      return;
    }
    navigateTo('/');
  };

  const isCategoryRoute = Boolean(pathname && pathname.startsWith('/plazoleta/'));

  const handleCategoryBackClick = () => {
    if (typeof window !== 'undefined' && window.location.pathname === '/') {
      return;
    }
    navigateTo('/');
  };

  const handleLoginClick = () => {
    navigateTo('/login');
  };

  const toggleMenu = () => {
    setMenuOpen((prev) => !prev);
  };

  const handleCreateStore = () => {
    navigateTo('/crear-tienda', setMenuOpen);
  };

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      await signOut({ redirectUrl: '/' });
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
      window.location.href = '/';
    }
  };

  return (
    <header className="site-header" data-header-theme={theme}>
      <div className="header-container">
        <div className="header-left">
          <div className="header-logo" onClick={handleLogoClick}>
            <img src="/assets/logo/logo.jpeg" alt="Logo Paseo del Comercio" className="header-logo-img" />
            <div className="header-logo-content">
              <h1 className="header-logo-text">Paseo del Comercio</h1>
              <p className="header-logo-subtitle">Centro Comercial Virtual</p>
            </div>
            {mounted && isCategoryRoute && (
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
          <div className="header-categories">
            <CategoryDropdown onNavigate={onNavigate} />
          </div>
        </div>

        <HeaderSearchCenter
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onSearchSubmit={handleSearch}
          showSearch={showSearch}
          setShowSearch={setShowSearch}
          suggestions={suggestions}
          viewedProducts={viewedProducts}
          searchHistory={searchHistory}
          navigate={navigate}
          onSuggestionClick={handleSuggestions}
          onHistoryClick={(item) => {
            setSearchQuery(item);
            navigate(`/filtros?q=${encodeURIComponent(item)}`);
          }}
          toggleTheme={toggleTheme}
          isDark={isDark}
          menuOpen={menuOpen}
          onToggleMenu={toggleMenu}
        />

        <HeaderRightSection
          isSignedIn={isSignedIn}
          hasStore={hasStore}
          onCreateStore={handleCreateStore}
          toggleTheme={toggleTheme}
          isDark={isDark}
          onLogin={handleLoginClick}
          onRegister={handleLoginClick}
        />
      </div>

      {mounted && menuOpen && createPortal(
        <div className="mobile-menu-backdrop" onClick={toggleMenu} />,
        document.body
      )}

      {mounted && createPortal(
        <div className={`mobile-menu ${menuOpen ? 'mobile-menu--open' : ''}`}>
          <HeaderMobileMenuContent
            isSignedIn={isSignedIn}
            hasStore={hasStore}
            isDark={isDark}
            onLogin={handleLoginClick}
            onCreateStore={handleCreateStore}
            onLogout={handleLogout}
            onNavigate={onNavigate}
          />
        </div>,
        document.body
      )}
    </header>
  );
}

export default Header;