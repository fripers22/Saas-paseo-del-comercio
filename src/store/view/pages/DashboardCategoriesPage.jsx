import React from "react";
import { useOutletContext } from "react-router-dom";

const DashboardCategoriesPage = () => {
  const { products } = useOutletContext() || {};
  // Simular categorías a partir de los productos
  const categories = products ? Array.from(
    products.reduce((map, prod) => {
      const cat = prod.category || 'Sin categoría';
      map.set(cat, (map.get(cat) || 0) + 1);
      return map;
    }, new Map()),
    ([name, count]) => ({ name, count })
  ) : [];

  return (
    <div style={{ color: '#fff', padding: '2rem', maxWidth: 900, margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Categorías</h2>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        {categories.length > 0 ? (
          categories.map(cat => (
            <div key={cat.name} style={{ background: '#232323', borderRadius: 16, boxShadow: '0 2px 8px #0002', padding: '1.5rem', minWidth: 220, maxWidth: 320, flex: '1 1 220px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
              <h3 style={{ color: '#c9a227', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem', textAlign: 'center' }}>{cat.name}</h3>
              <div style={{ color: '#1976d2', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>Productos: {cat.count}</div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                <button className="product-action-btn" style={{ background: '#1976d2', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }}>Editar</button>
                <button className="product-action-btn" style={{ background: '#d32f2f', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }}>Eliminar</button>
              </div>
            </div>
          ))
        ) : (
          <div style={{ color: '#bbb', fontSize: '1.1rem', padding: '2rem' }}>No hay categorías registradas.</div>
        )}
      </div>
    </div>
  );
};

export default DashboardCategoriesPage;
