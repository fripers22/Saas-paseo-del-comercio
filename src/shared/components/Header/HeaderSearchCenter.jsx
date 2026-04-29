import { resolveImageSrc } from './headerSearchUtils';

export function HeaderSearchCenter({
  searchQuery,
  setSearchQuery,
  onSearchSubmit,
  showSearch,
  setShowSearch,
  suggestions,
  viewedProducts,
  searchHistory,
  navigate,
  onSuggestionClick,
  onHistoryClick,
  toggleTheme,
  isDark,
  menuOpen,
  onToggleMenu
}) {
  const handleSearchChange = async (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    await onSuggestionClick(value);
  };

  return (
    <div className="header-center">
      <div className="header-search-wrapper">
        <div className="header-search">
          <form onSubmit={onSearchSubmit} className="search-form">
            <input
              type="search"
              inputMode="search"
              className="search-input"
              placeholder="Buscar tiendas, productos o servicios..."
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowSearch(true)}
              onBlur={() => setTimeout(() => setShowSearch(false), 200)}
              autoComplete="off"
            />
            <button type="submit" className="search-btn" aria-label="Buscar">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </button>
          </form>

          {showSearch && (
            <div className="search-history-dropdown">
              {suggestions.length > 0 && (
                <>
                  <div className="search-section-title">Sugerencias</div>
                  {suggestions.map((product) => (
                    <div
                      key={product.id}
                      className="search-suggestion-item"
                      onClick={() => onSuggestionClick(product.nombre || product.name, true)}
                    >
                      <img src={resolveImageSrc(product.imagen || product.image)} alt="" />
                      <span>{product.nombre || product.name}</span>
                    </div>
                  ))}
                </>
              )}

              {viewedProducts.length > 0 && (
                <>
                  <div className="search-section-title">Vistos recientemente</div>
                  <div className="viewed-products-row">
                    {viewedProducts.slice(0, 4).map((product) => (
                      <div
                        key={product.id}
                        className="viewed-product-item"
                        onClick={() => navigate(`/filtros?q=${encodeURIComponent(product.nombre)}`)}
                      >
                        <img src={resolveImageSrc(product.imagen || product.image)} alt={product.nombre} />
                        <div>
                          <div className="viewed-product-name">{product.nombre}</div>
                          <div className="viewed-product-price">${product.precio}</div>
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
                      key={`${item}-${index}`}
                      className="search-history-item"
                      onClick={() => onHistoryClick(item)}
                    >
                      🔍 {item}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </div>

        <button
          className="mobile-theme-toggle-btn"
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
        </button>

        <button
          className="mobile-menu-btn"
          onClick={onToggleMenu}
          aria-label="Abrir menú"
          aria-expanded={menuOpen}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            {menuOpen ? (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            ) : (
              <>
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}
