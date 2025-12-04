import React from "react";
import { useOutletContext } from "react-router-dom";

const DashboardProductsPage = () => {
  const { products } = useOutletContext() || {};

  return (
    <div style={{ color: '#fff', padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Productos</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        {products && products.length > 0 ? (
          products.map(product => (
            <div key={product.id} style={{ background: '#232323', borderRadius: 16, boxShadow: '0 2px 8px #0002', padding: '1.5rem', minWidth: 260, maxWidth: 320, flex: '1 1 260px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <div style={{ width: 120, height: 120, background: '#111', borderRadius: 12, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                <img src={product.image || '/public/assets/IconsButtonsHome/tienda.avif'} alt={product.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
              </div>
              <h3 style={{ color: '#c9a227', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem', textAlign: 'center' }}>{product.name}</h3>
              <div style={{ color: '#1976d2', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>${product.price?.toLocaleString('es-CO') ?? 'N/A'}</div>
              <div style={{ color: '#43a047', fontWeight: 600, marginBottom: '0.5rem' }}>Stock: {product.stock ?? 0}</div>
              <div style={{ color: '#888', fontSize: '0.95rem', marginBottom: '1rem', textAlign: 'center' }}>{product.description ?? ''}</div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                <button className="product-action-btn" style={{ background: '#1976d2', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }}>Editar</button>
                <button className="product-action-btn" style={{ background: '#d32f2f', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }}>Eliminar</button>
              </div>
            </div>
          ))
        ) : (
          <div style={{ color: '#bbb', fontSize: '1.1rem', padding: '2rem' }}>No hay productos registrados.</div>
        )}
      </div>
    </div>
  );
};

export default DashboardProductsPage;
