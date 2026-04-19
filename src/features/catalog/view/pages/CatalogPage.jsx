/**
 * CatalogPage Component
 * Página de catálogo público (mínimo funcional)
 */

import { useFetchCatalogViewModel } from '../../viewmodel/useFetchCatalogViewModel';
import React from 'react';

export default function CatalogPage({ storeId }) {
  const { catalog, loading, error } = useFetchCatalogViewModel(storeId);

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Cargando catálogo...</div>;
  if (error) return <div style={{ padding: '2rem', color: 'red' }}>Error: {error}</div>;
  if (!catalog) return <div style={{ padding: '2rem' }}>No hay catálogo disponible</div>;

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Catálogo ({catalog.getProductCount()} productos)</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem' }}>
        {catalog.products.map(product => (
          <div key={product.id} style={{ 
            border: '1px solid #ddd', 
            padding: '1rem', 
            borderRadius: '8px',
            textAlign: 'center'
          }}>
            <h3>{product.nombre}</h3>
            <p>${product.precio}</p>
            <small>Stock: {product.cantidad}</small>
          </div>
        ))}
      </div>
    </div>
  );
}
