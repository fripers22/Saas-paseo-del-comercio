/**
 * Página de Producto Compartible
 * 
 * Ruta: /producto/[id]
 * 
 * Funcionalidad:
 * - Muestra el producto en modal avanzado automáticamente al cargar
 * - Incluye meta tags para vista previa en WhatsApp, Facebook, Twitter
 * - Al cerrar modal, redirige a la plazoleta del producto
 * - URL compartible corta y profesional
 * 
 * Flujo:
 * 1. Usuario recibe link: /producto/456
 * 2. Página carga → Modal se abre con el producto
 * 3. Usuario ve info completa, reviews, productos relacionados
 * 4. Al cerrar → Redirige a /plazoleta/{categoria}
 * 5. Usuario explora más productos de la categoría
 */

import dynamic from 'next/dynamic';

const ProductPageClient = dynamic(
  () => import('../../src/features/products/view/components/ProductPageClient'),
  { ssr: false }
);

export default function ProductPage({ product, store }) {
  return <ProductPageClient product={product} store={store} />;
}

/**
 * getServerSideProps - Obtiene los datos del producto en el servidor
 * Esto permite:
 * 1. Pre-renderizar meta tags para redes sociales
 * 2. SEO optimizado (Google ve el contenido)
 * 3. Vista previa en WhatsApp/Facebook funciona perfectamente
 */
export async function getServerSideProps({ params }) {
  const { id } = params;

  try {
    // Obtener producto desde nuestra API
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const response = await fetch(`${baseUrl}/api/products/${id}`);
    
    if (!response.ok) {
      console.error(`[ProductPage SSR] Error al obtener producto ${id}:`, response.status);
      return {
        notFound: true, // Retorna página 404
      };
    }

    const data = await response.json();
    const product = data.product;

    if (!product) {
      return {
        notFound: true,
      };
    }

    // Extraer información de la tienda
    const store = product.store || product.tienda || null;

    return {
      props: {
        product,
        store,
      },
    };

  } catch (error) {
    console.error('[ProductPage SSR] Error:', error);
    return {
      notFound: true,
    };
  }
}
