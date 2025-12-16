/**
 * PÁGINA DE PRUEBA - Modal de Productos
 * 
 * Esta página te permite probar el ProductDetailModal con datos reales.
 * 
 * ACCEDER: http://localhost:3000/test-modal-productos
 * 
 * ¡IMPORTANTE! Esta página NO afecta otras vistas, es solo para pruebas.
 */

import React from 'react';
import { useProductModal, ProductDetailModal } from '../src/features/products';
import { modalProducts } from '../src/features/products/data';
import { DebugModal } from '../src/features/products/view/components/ProductDetailModal/DEBUG_MODAL';

export default function TestModalProductos() {
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();
  const [showDebug, setShowDebug] = React.useState(false);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>🧪 Prueba del Modal de Productos</h1>
        <p style={styles.subtitle}>
          Haz clic en cualquier producto para ver el modal en acción
        </p>
        
        {/* BOTÓN DE DEBUG */}
        <button 
          onClick={() => setShowDebug(true)}
          style={{
            padding: '15px 30px',
            background: '#e53935',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '16px',
            fontWeight: 'bold',
            cursor: 'pointer',
            marginTop: '10px'
          }}
        >
          🐛 ABRIR MODAL DE DEBUG (Ver diagnóstico)
        </button>
      </div>

      <div style={styles.grid}>
        {modalProducts.map((product) => (
          <div 
            key={product.id}
            style={styles.card}
            onClick={() => openProductModal(product)}
          >
            <div style={styles.imageContainer}>
              <img 
                src={product.images[0]} 
                alt={product.nombre_producto}
                style={styles.image}
              />
            </div>
            
            <div style={styles.cardContent}>
              <h3 style={styles.productName}>{product.nombre_producto}</h3>
              
              <div style={styles.priceContainer}>
                {product.descuento > 0 && (
                  <span style={styles.originalPrice}>
                    ${product.precio_original.toLocaleString('es-CO')}
                  </span>
                )}
                <span style={styles.currentPrice}>
                  ${product.precio_base.toLocaleString('es-CO')}
                </span>
              </div>

              <div style={styles.badges}>
                <span style={styles.categoryBadge}>{product.categoria}</span>
                {product.descuento > 0 && (
                  <span style={styles.discountBadge}>-{product.descuento}%</span>
                )}
              </div>

              <p style={styles.stock}>
                {product.cantidad > 0 
                  ? `${product.cantidad} disponibles`
                  : 'Sin stock'
                }
              </p>

              <button style={styles.button}>
                Ver Detalles
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL DE DETALLE */}
      <ProductDetailModal
        product={selectedProduct}
        store={{
          id_tienda: 'TIENDA_TEST',
          nombre_tienda: 'Tienda de Prueba',
          telefono: '3001234567',
          direccion: 'Bucaramanga, Santander'
        }}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />

      {/* MODAL DE DEBUG */}
      <DebugModal 
        isOpen={showDebug}
        onClose={() => setShowDebug(false)}
      />

      <div style={styles.footer}>
        <p style={styles.footerText}>
          ℹ️ Esta página es solo para pruebas. El modal es independiente y no afecta otras vistas.
        </p>
        <p style={styles.footerText}>
          📁 Datos de prueba: <code>src/shared/data/ModalProductos.js</code>
        </p>
      </div>
    </div>
  );
}

// Estilos inline para la página de prueba
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
    padding: '20px',
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px',
    paddingTop: '20px',
  },
  title: {
    fontSize: '2.5rem',
    color: '#333',
    marginBottom: '10px',
  },
  subtitle: {
    fontSize: '1.1rem',
    color: '#666',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '24px',
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '0 20px',
  },
  card: {
    backgroundColor: 'white',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    ':hover': {
      transform: 'translateY(-4px)',
      boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
    },
  },
  imageContainer: {
    width: '100%',
    height: '200px',
    overflow: 'hidden',
    backgroundColor: '#f9f9f9',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  cardContent: {
    padding: '16px',
  },
  productName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#333',
    marginBottom: '12px',
    minHeight: '48px',
  },
  priceContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  originalPrice: {
    fontSize: '0.9rem',
    color: '#999',
    textDecoration: 'line-through',
  },
  currentPrice: {
    fontSize: '1.4rem',
    fontWeight: 'bold',
    color: '#2563eb',
  },
  badges: {
    display: 'flex',
    gap: '8px',
    marginBottom: '12px',
    flexWrap: 'wrap',
  },
  categoryBadge: {
    padding: '4px 12px',
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: '500',
  },
  discountBadge: {
    padding: '4px 12px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    borderRadius: '6px',
    fontSize: '0.85rem',
    fontWeight: 'bold',
  },
  stock: {
    fontSize: '0.9rem',
    color: '#666',
    marginBottom: '16px',
  },
  button: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
  },
  footer: {
    marginTop: '60px',
    padding: '20px',
    textAlign: 'center',
    backgroundColor: 'white',
    borderRadius: '12px',
    maxWidth: '800px',
    margin: '60px auto 0',
  },
  footerText: {
    color: '#666',
    marginBottom: '8px',
  },
};
