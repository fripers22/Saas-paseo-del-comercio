
import React, { useContext, useState } from "react";
import ProductCard from "../../../features/category/view/components/ProductCard";
// CSS importado en _app.jsx
import StarRating from "../../../features/category/view/components/StarRating/StarRating";
import AddProductButton from "./AddProductButton";

// Los productos ahora se reciben por props

const formatPrice = (price) => {
  const formatted = price.toLocaleString("es-CO", { maximumFractionDigits: 0 });
  return `$${formatted} COP`;
};

const ProductActions = ({ onEdit, onDelete }) => (
  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.7rem' }}>
    <button className="product-action-btn" onClick={onEdit}>
      <span role="img" aria-label="Editar">✏️</span> Editar
    </button>
    <button className="product-action-btn" onClick={onDelete} style={{ color: '#d32f2f' }}>
      <span role="img" aria-label="Eliminar">🗑️</span> Eliminar
    </button>
  </div>
);

// Contexto para el filtro de búsqueda
const SearchContext = React.createContext("");

export const SearchProvider = ({ value, children }) => (
  <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
);


const SellerProductsGrid = ({ products, onEditProduct, onDeleteProduct, onProductClick, onCreateProduct }) => {
  const search = useContext(SearchContext);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState(null);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.description.toLowerCase().includes(search.toLowerCase())
  );

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setEditMode(false);
    setEditForm(null);
    if (onProductClick) onProductClick(product);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setEditMode(false);
    setEditForm(null);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setEditMode(true);
    setEditForm({ ...product });
  };

  const handleDelete = (product) => {
    if (window.confirm(`¿Seguro que deseas eliminar ${product.name}?`)) {
      onDeleteProduct(product.id);
      closeModal();
    }
  };

  const handleEditFormChange = e => {
    const { name, value } = e.target;
    setEditForm(f => ({ ...f, [name]: value }));
  };

  const handleEditFormSubmit = e => {
    e.preventDefault();
    if (!editForm.name || !editForm.price || !editForm.image) return;
    onEditProduct(editForm);
    setSelectedProduct(editForm);
    setEditMode(false);
  };

  return (
    <>
      {/* Botón para crear nuevo producto */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '1.5rem',
        padding: '0 0.5rem'
      }}>
        <h2 style={{ 
          margin: 0, 
          fontSize: '1.5rem', 
          color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#f9fafb' : '#232323' 
        }}>Mis Productos</h2>
        <div onClick={() => onCreateProduct && onCreateProduct()}>
          <AddProductButton onClick={() => onCreateProduct && onCreateProduct()} />
        </div>
      </div>
      
      <div className="products-grid" style={{ marginTop: 0 }}>
        {filteredProducts.length === 0 ? (
          <div style={{ 
            color: '#bbb', 
            textAlign: 'center', 
            padding: '2rem 0' 
          }}>
            No se encontraron productos.
          </div>
        ) : (
          filteredProducts.map((product) => (
            <div key={product.id} style={{ position: 'relative' }}>
              <ProductCard
                product={product}
                formatPrice={formatPrice}
                onClick={() => handleProductClick(product)}
              />
              <ProductActions
                onEdit={() => handleEdit(product)}
                onDelete={() => handleDelete(product)}
              />
            </div>
          ))
        )}
      </div>

      {selectedProduct && (
        <div className="product-modal-overlay" onClick={closeModal}>
          <div 
            className="product-modal" 
            onClick={e => e.stopPropagation()}
            style={{
              background: document.documentElement.getAttribute('data-theme') === 'dark' ? '#1f2937' : 'white',
              color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#f9fafb' : 'inherit'
            }}
          >
            <button className="product-modal-close" onClick={closeModal}>&times;</button>
            {editMode ? (
              <form onSubmit={handleEditFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <h2 style={{
                  color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#f9fafb' : 'inherit'
                }}>Editar producto</h2>
                <input name="name" placeholder="Nombre" value={editForm.name} onChange={handleEditFormChange} />
                <input name="price" type="number" placeholder="Precio" value={editForm.price} onChange={handleEditFormChange} />
                <input name="image" placeholder="URL de imagen" value={editForm.image} onChange={handleEditFormChange} />
                <textarea name="description" placeholder="Descripción" value={editForm.description} onChange={handleEditFormChange} />
                <button type="submit" className="product-action-btn" style={{ background: '#1976d2', color: '#fff' }}>
                  Guardar cambios
                </button>
              </form>
            ) : (
              <>
                <img src={selectedProduct.image} alt={selectedProduct.name} style={{ width: '100%', borderRadius: '12px', marginBottom: '1rem' }} />
                <h2 style={{ 
                  margin: '0 0 0.5rem 0', 
                  fontSize: '2rem', 
                  color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#f9fafb' : '#232323'
                }}>{selectedProduct.name}</h2>
                <div style={{ fontWeight: 700, fontSize: '1.2rem', color: '#1976d2', marginBottom: '0.5rem' }}>{formatPrice(selectedProduct.price)}</div>
                <StarRating rating={selectedProduct.rating} />
                <div style={{ 
                  color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#d1d5db' : '#888', 
                  marginBottom: '1rem' 
                }}>{selectedProduct.reviewCount} reseñas</div>
                <p style={{ 
                  fontSize: '1.1rem', 
                  color: document.documentElement.getAttribute('data-theme') === 'dark' ? '#e5e7eb' : '#444', 
                  marginBottom: '1.5rem' 
                }}>{selectedProduct.description}</p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                  <button className="product-action-btn" onClick={() => setEditMode(true)}>
                    <span role="img" aria-label="Editar">✏️</span> Editar
                  </button>
                  <button className="product-action-btn" style={{ color: '#d32f2f' }} onClick={() => handleDelete(selectedProduct)}>
                    <span role="img" aria-label="Eliminar">🗑️</span> Eliminar
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SellerProductsGrid;
