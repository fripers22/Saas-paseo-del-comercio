import React, { useEffect, useState } from "react";
import DashboardSearchBar from "../components/dashboard/DashboardSearchBar";
import sheinCategories from "../../data/sheinCategories";
import { fetchProductsAndStats, registerProductClick } from "../data/dashboardData";
import "./DashboardProductsPage.css";

const DashboardProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(null);

  return (
    <div className="dashboard-responsive-container">
      <div className="dashboard-products-grid">
        <h2 style={{ marginBottom: '2rem' }}>Productos</h2>
        <DashboardSearchBar
          products={products}
          categories={sheinCategories}
          onSearch={handleSearch}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
  }, []);

  useEffect(() => {
    let filtered = products;
    if (search) {
      const s = search.toLowerCase();
      filtered = filtered.filter(p => {
        return (
          (p.name && p.name.toLowerCase().includes(s)) ||
          (p.description && p.description.toLowerCase().includes(s)) ||
          (p.category && p.category.toLowerCase().includes(s))
        );
      });
    }
    if (category && category.id !== 'todos') {
      filtered = filtered.filter(p => {
        if (!p.category) return false;
        return p.category.toLowerCase() === category.name.toLowerCase();
      });
    }
    setFilteredProducts(filtered);
  }, [products, search, category]);

  const handleSearch = (value, cat) => {
    setSearch(value || "");
    setCategory(cat || null);
  };

  const handleProductClick = async (id) => {
    await registerProductClick(id);
    // Refrescar productos para actualizar stats
    fetchProductsAndStats().then(setProducts);
  };

  return (
    <div style={{ color: '#fff', padding: '2rem', maxWidth: 1100, margin: '0 auto' }}>
      <h2 style={{ marginBottom: '2rem' }}>Productos</h2>
      <DashboardSearchBar
        products={products}
        categories={sheinCategories}
        onSearch={handleSearch}
      />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', justifyContent: 'center' }}>
        {filteredProducts && filteredProducts.length > 0 ? (
          filteredProducts.map(product => {
            // Función para resaltar coincidencias
            const highlight = (text) => {
              if (!search) return text;
              const regex = new RegExp(`(${search})`, 'gi');
              return String(text).split(regex).map((part, i) =>
                regex.test(part) ? <mark key={i} style={{ background: '#ffe066', color: '#232323', padding: 0 }}>{part}</mark> : part
              );
            };
            return (
              <div
                key={product.id}
                style={{ background: '#232323', borderRadius: 16, boxShadow: '0 2px 8px #0002', padding: '1.5rem', minWidth: 260, maxWidth: 320, flex: '1 1 260px', display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative', cursor: 'pointer' }}
                onClick={() => handleProductClick(product.id)}
              >
                <div style={{ width: 120, height: 120, background: '#111', borderRadius: 12, marginBottom: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  <img src={product.image || '/public/assets/IconsButtonsHome/tienda.avif'} alt={product.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                <h3 style={{ color: '#c9a227', fontWeight: 700, fontSize: '1.2rem', marginBottom: '0.5rem', textAlign: 'center' }}>{highlight(product.name)}</h3>
                <div style={{ color: '#1976d2', fontWeight: 700, fontSize: '1.1rem', marginBottom: '0.5rem' }}>{product.price?.toLocaleString('es-CO') ?? 'N/A'}</div>
                <div style={{ color: '#43a047', fontWeight: 600, marginBottom: '0.5rem' }}>Stock: {product.stock ?? 0}</div>
                <div style={{ color: '#888', fontSize: '0.95rem', marginBottom: '1rem', textAlign: 'center' }}>{highlight(product.description ?? '')}</div>
                <div style={{ color: '#b8860b', fontSize: '0.95rem', marginBottom: '0.5rem' }}>{highlight(product.category ?? '')}</div>
                <div style={{ color: '#fff', fontSize: '0.95rem', marginBottom: '0.5rem' }}>Vistas: {product.views ?? 0} | Clicks: {product.clicks ?? 0}</div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: 'auto' }}>
                  <button className="product-action-btn" style={{ background: '#1976d2', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }} onClick={e => { e.stopPropagation(); /* lógica editar */ }}>Editar</button>
                  <button className="product-action-btn" style={{ background: '#d32f2f', color: '#fff', fontWeight: 600, borderRadius: 8, padding: '0.5rem 1.2rem', border: 'none', cursor: 'pointer' }} onClick={e => { e.stopPropagation(); /* lógica eliminar */ }}>Eliminar</button>
                </div>
              </div>
            );
          })
        ) : (
          <div style={{ color: '#bbb', fontSize: '1.1rem', padding: '2rem' }}>No hay productos registrados.</div>
        )}
      </div>
    </div>
  );
};

export default DashboardProductsPage;
