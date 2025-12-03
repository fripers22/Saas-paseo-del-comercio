import React from "react";
import "./SearchResultsModal.css";

export default function SearchResultsModal({ open, query, results, onClose, onSearchSubmit }) {
  if (!open) return null;

  return (
    <div className="search-results-root" role="dialog" aria-modal="true" aria-labelledby="searchResultsTitle">
      <div className="search-results-overlay" onClick={onClose} aria-hidden="true" />
      <div className="search-results-container">
        <div className="search-results-header" aria-labelledby="searchResultsTitle">
          <div className="search-results-actions">
            <form
              className="search-results-form"
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const nextQuery = String(formData.get('modalQuery') || '').trim();
                if (nextQuery && typeof onSearchSubmit === 'function') {
                  onSearchSubmit(nextQuery);
                }
              }}
            >
              <input
                name="modalQuery"
                defaultValue={query}
                className="search-results-input"
                placeholder="Buscar en resultados..."
                aria-label="Buscar"
              />
              <button type="submit" className="search-results-submit">Buscar</button>
            </form>
            <button className="search-results-close" onClick={onClose} aria-label="Cerrar resultados">×</button>
          </div>
        </div>

        <div className="search-results-columns">
          <section className="search-results-section">
            <h3 className="search-results-sectionTitle">Productos</h3>
            <ul className="search-results-list">
              {results.products.map((p, i) => (
                <li key={`prod-${i}`} className="search-results-item">
                  <span className="search-results-itemName">{p.name}</span>
                  <span className="search-results-itemMeta">Precio: {p.price}</span>
                  <span className="search-results-itemMeta">Tienda: {p.store}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="search-results-section">
            <h3 className="search-results-sectionTitle">Tiendas</h3>
            <ul className="search-results-list">
              {results.stores.map((s, i) => (
                <li key={`store-${i}`} className="search-results-item">
                  <span className="search-results-itemName">{s.name}</span>
                  <span className="search-results-itemMeta">Piso: {s.floor}</span>
                  <span className="search-results-itemMeta">Categoría: {s.category}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="search-results-section">
            <h3 className="search-results-sectionTitle">Plazas</h3>
            <ul className="search-results-list">
              {results.plazas.map((z, i) => (
                <li key={`plaza-${i}`} className="search-results-item">
                  <span className="search-results-itemName">{z.name}</span>
                  <span className="search-results-itemMeta">Locales: {z.storeCount}</span>
                  <span className="search-results-itemMeta">Piso: {z.floor}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
