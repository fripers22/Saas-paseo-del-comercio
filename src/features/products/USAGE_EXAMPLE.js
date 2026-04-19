/**
 * ============================================
 * EJEMPLO DE USO - MODAL DE PRODUCTOS
 * ============================================
 * 
 * Este archivo muestra cómo integrar el ProductDetailModal
 * en cualquier vista de tu aplicación.
 */

import React from 'react';
import { useProductModal, ProductDetailModal } from '@/features/products';
import { modalProducts } from '@/features/products/data';

/**
 * EJEMPLO 1: Uso básico en una vista de categoría
 */
export function CategoryViewExample() {
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();

  return (
    <div className="category-view">
      <h1>Productos de la Categoría</h1>
      
      <div className="products-grid">
        {modalProducts.map((product) => (
          <div 
            key={product.id}
            className="product-card"
            onClick={() => openProductModal(product)}
          >
            <img src={product.images[0]} alt={product.nombre_producto} />
            <h3>{product.nombre_producto}</h3>
            <p>${product.precio_base.toLocaleString('es-CO')}</p>
          </div>
        ))}
      </div>

      {/* Modal de detalle de producto */}
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />
    </div>
  );
}

/**
 * EJEMPLO 2: Uso con información de tienda
 */
export function StoreViewExample() {
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();

  const storeInfo = {
    id_tienda: 'TIENDA001',
    nombre_tienda: 'TechStore Santander',
    telefono: '3001234567',
    direccion: 'Calle 35 #10-42, Bucaramanga'
  };

  return (
    <div className="store-view">
      <h1>Productos de {storeInfo.nombre_tienda}</h1>
      
      <div className="products-list">
        {modalProducts.map((product) => (
          <button 
            key={product.id}
            onClick={() => openProductModal(product)}
            className="product-item"
          >
            Ver detalles de {product.nombre_producto}
          </button>
        ))}
      </div>

      {/* Modal con información de la tienda */}
      <ProductDetailModal
        product={selectedProduct}
        store={storeInfo}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />
    </div>
  );
}

/**
 * EJEMPLO 3: Abrir modal programáticamente
 */
export function SearchResultsExample() {
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();

  const handleProductClick = (productId) => {
    // Buscar producto por ID
    const product = modalProducts.find(p => p.id === productId);
    
    if (product) {
      openProductModal(product);
    }
  };

  return (
    <div>
      <button onClick={() => handleProductClick('PROD001')}>
        Ver Laptop HP Pavilion
      </button>
      
      <ProductDetailModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />
    </div>
  );
}

/**
 * ============================================
 * INTEGRACIÓN CON SUPABASE (FUTURO)
 * ============================================
 * 
 * Cuando migres a Supabase, el flujo será:
 */

/*
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useProductModal, ProductDetailModal } from '@/features/products';

export function SupabaseIntegrationExample() {
  const [products, setProducts] = useState([]);
  const { isModalOpen, selectedProduct, openProductModal, closeProductModal } = useProductModal();

  useEffect(() => {
    const fetchProducts = async () => {
      const { data, error } = await supabase
        .fromTable('productos')
        .select(`
          *,
          imagenes_productos (url),
          etiquetas_productos (contenido),
          detalles_personalizados (*)
        `);

      if (!error) {
        setProducts(data);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div>
      {products.map((product) => (
        <div key={product.id} onClick={() => openProductModal(product)}>
          {product.nombre_producto}
        </div>
      ))}

      <ProductDetailModal
        product={selectedProduct}
        isOpen={isModalOpen}
        onClose={closeProductModal}
      />
    </div>
  );
}
*/

/**
 * ============================================
 * NOTAS IMPORTANTES
 * ============================================
 * 
 * 1. DATOS QUEMADOS:
 *    - Los productos de ejemplo están en: src/shared/data/ModalProductos.js
 *    - Contienen la MISMA estructura que pide el formulario de CreateProductPage
 * 
 * 2. HOOK useProductModal:
 *    - Maneja el estado del modal (abierto/cerrado)
 *    - Guarda el producto seleccionado
 *    - Proporciona funciones openProductModal() y closeProductModal()
 * 
 * 3. COMPONENTES DEL MODAL:
 *    - ProductDetailModal: Contenedor principal del modal
 *    - ProductGallery: Carrusel de imágenes
 *    - ProductInfo: Información completa del producto
 *    - ProductActions: Botones de acción (comprar, contactar, compartir)
 * 
 * 4. PROPS DEL MODAL:
 *    - product (requerido): Objeto con los datos del producto
 *    - isOpen (requerido): Boolean para mostrar/ocultar modal
 *    - onClose (requerido): Función para cerrar el modal
 *    - store (opcional): Información de la tienda para contacto
 * 
 * 5. NO AFECTA OTRAS VISTAS:
 *    - Este modal es completamente independiente
 *    - No modifica CategoryPage, StorePage, ni ninguna vista existente
 *    - Solo integras donde lo necesites
 * 
 * 6. MIGRACIÓN A SUPABASE:
 *    - Reemplaza modalProducts con datos de Supabase
 *    - La estructura de datos es compatible
 *    - Solo cambia la fuente de datos, no el modal
 */
