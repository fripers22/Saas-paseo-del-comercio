// pages/filtros.js
'use client';

import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import Header from '../src/shared/components/Header/Header';
import filtrosData from '../src/shared/data/Filtro/index';

export default function FiltrosPage() {
  const router = useRouter();
  const { q } = router.query;
  
  const [productos, setProductos] = useState([]);
  const [productosFiltrados, setProductosFiltrados] = useState([]);
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [filtrosActivos, setFiltrosActivos] = useState({
    categoria: '',
    precioMin: 0,
    precioMax: 1000,
    orden: '',
    marca: ''
  });
  const [rangoPrecio, setRangoPrecio] = useState([0, 1000]);

  // 8 productos de ejemplo
  const productosEjemplo = [
    { id: 1, nombre: "Smartphone Galaxy S23", categoria: "electronica", precio: 899, marca: "samsung", descripcion: "Teléfono inteligente última generación" },
    { id: 2, nombre: "Zapatillas Running Pro", categoria: "deportes", precio: 129, marca: "nike", descripcion: "Zapatillas para running de alto rendimiento" },
    { id: 3, nombre: "Sofá Moderno 3 Plazas", categoria: "hogar", precio: 599, marca: "", descripcion: "Sofá cómodo para sala de estar" },
    { id: 4, nombre: "Laptop Ultrabook Pro", categoria: "electronica", precio: 1299, marca: "apple", descripcion: "Laptop ligera y potente" },
    { id: 5, nombre: "Libro: El Principito", categoria: "libros", precio: 15, marca: "", descripcion: "Clásico de la literatura infantil" },
    { id: 6, nombre: "Camiseta Deportiva Dry-Fit", categoria: "ropa", precio: 35, marca: "adidas", descripcion: "Camiseta técnica para deporte" },
    { id: 7, nombre: "Audífonos Bluetooth", categoria: "electronica", precio: 89, marca: "sony", descripcion: "Audífonos inalámbricos con cancelación de ruido" },
    { id: 8, nombre: "Mesa de Centro Moderna", categoria: "hogar", precio: 249, marca: "", descripcion: "Mesa de centro con diseño contemporáneo" }
  ];

  useEffect(() => {
    setProductos(productosEjemplo);
    setProductosFiltrados(productosEjemplo);
  }, []);

  const aplicarFiltros = () => {
    let resultados = [...productosEjemplo];

    // Extraer string de forma segura para búsqueda
    const busquedaStr = typeof busquedaProducto === 'string' ? busquedaProducto.trim() : String(busquedaProducto || '').trim();
    
    if (busquedaStr) {
      resultados = resultados.filter(producto =>
        producto.nombre.toLowerCase().includes(busquedaStr.toLowerCase())
      );
    }

    resultados = filtrosData.aplicarFiltros(resultados, filtrosActivos);

    if (filtrosActivos.orden) {
      resultados = filtrosData.ordenarProductos(resultados, filtrosActivos.orden);
    }

    setProductosFiltrados(resultados);
  };

  useEffect(() => {
    aplicarFiltros();
  }, [filtrosActivos, busquedaProducto]);

  const handleFiltroChange = (tipo, valor) => {
    setFiltrosActivos(prev => ({ ...prev, [tipo]: valor }));
  };

  const handleRangoPrecioChange = (min, max) => {
    setRangoPrecio([min, max]);
    setFiltrosActivos(prev => ({ ...prev, precioMin: min, precioMax: max }));
  };

  const limpiarFiltros = () => {
    setBusquedaProducto('');
    setFiltrosActivos({ categoria: '', precioMin: 0, precioMax: 1000, orden: '', marca: '' });
    setRangoPrecio([0, 1000]);
  };

  return (
    <div className="filtros-page">
      <Header />
      
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: '300px 1fr', 
        gap: '2rem', 
        maxWidth: '1400px', 
        margin: '2rem auto', 
        padding: '0 1rem' 
      }}>
        
        {/* Sidebar de filtros */}
        <aside style={{ 
          background: 'white', 
          padding: '1.5rem', 
          borderRadius: '12px', 
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
        }}>
          <h2>🔍 Filtros</h2>
          
          {q && <p>Búsqueda: <strong>{q}</strong></p>}
          
          {/* Buscador de productos */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Buscar productos</h3>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                placeholder="Nombre del producto..."
                value={busquedaProducto}
                onChange={(e) => setBusquedaProducto(e.target.value)}
                style={{ 
                  flex: 1, 
                  padding: '0.75rem', 
                  border: '2px solid #e0e0e0', 
                  borderRadius: '8px' 
                }}
              />
            </div>
          </div>
          
          {/* Slider de precio */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Rango de Precio: ${rangoPrecio[0]} - ${rangoPrecio[1]}</h3>
            <div style={{ position: 'relative', height: '30px' }}>
              <input
                type="range"
                min="0"
                max="2000"
                value={rangoPrecio[0]}
                onChange={(e) => handleRangoPrecioChange(Number(e.target.value), rangoPrecio[1])}
                style={{ 
                  position: 'absolute', 
                  width: '100%', 
                  height: '6px',
                  background: 'transparent',
                  pointerEvents: 'none'
                }}
              />
              <input
                type="range"
                min="0"
                max="2000"
                value={rangoPrecio[1]}
                onChange={(e) => handleRangoPrecioChange(rangoPrecio[0], Number(e.target.value))}
                style={{ 
                  position: 'absolute', 
                  width: '100%', 
                  height: '6px',
                  background: 'transparent',
                  pointerEvents: 'none'
                }}
              />
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '0',
                right: '0',
                height: '6px',
                background: '#e0e0e0',
                borderRadius: '3px',
                transform: 'translateY(-50%)'
              }}></div>
            </div>
          </div>
          
          {/* Categorías */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h3>Categorías</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
              {filtrosData.categorias.map(categoria => (
                <button
                  key={categoria.id}
                  onClick={() => handleFiltroChange('categoria', 
                    filtrosActivos.categoria === categoria.valor ? '' : categoria.valor
                  )}
                  style={{ 
                    padding: '0.5rem 1rem',
                    background: filtrosActivos.categoria === categoria.valor ? '#3b82f6' : '#f5f5f5',
                    color: filtrosActivos.categoria === categoria.valor ? 'white' : '#333',
                    border: 'none',
                    borderRadius: '20px',
                    cursor: 'pointer'
                  }}
                >
                  {categoria.nombre}
                </button>
              ))}
            </div>
          </div>
          
          <button 
            onClick={limpiarFiltros}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: '#dc2626',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              marginTop: '1rem'
            }}
          >
            Limpiar Filtros
          </button>
        </aside>
        
        {/* Productos */}
        <section>
          <h1 style={{ marginBottom: '1rem' }}>
            {q ? `Resultados para "${q}"` : 'Productos'}
          </h1>
          <p style={{ color: '#666', marginBottom: '2rem' }}>
            {productosFiltrados.length} productos encontrados
          </p>
          
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', 
            gap: '1.5rem' 
          }}>
            {productosFiltrados.map(producto => (
              <div key={producto.id} style={{ 
                background: 'white', 
                borderRadius: '12px', 
                padding: '1.5rem',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}>
                <h3 style={{ marginBottom: '0.5rem' }}>{producto.nombre}</h3>
                <p style={{ color: '#666', fontSize: '0.9rem', marginBottom: '0.5rem' }}>
                  {producto.descripcion}
                </p>
                <div style={{ 
                  display: 'flex', 
                  justifyContent: 'space-between', 
                  alignItems: 'center',
                  marginTop: '1rem'
                }}>
                  <span style={{ fontWeight: 'bold', color: '#1d4ed8' }}>
                    ${producto.precio}
                  </span>
                  <button 
                    onClick={() => alert(`Agregado: ${producto.nombre}`)}
                    style={{
                      padding: '0.5rem 1rem',
                      background: '#10b981',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    🛒 Agregar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}