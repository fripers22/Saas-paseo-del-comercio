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

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useTracking } from '../../src/shared/hooks/useTracking';

const Header = dynamic(() => import('../../src/shared/components/Header'), { ssr: false });
const ProductDetailModal = dynamic(
  () => import('../../src/features/products').then(mod => ({ default: mod.ProductDetailModal })),
  { ssr: false }
);

export default function ProductPage({ product, store }) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { trackShare } = useTracking();

  // ✅ TRACKING PASIVO: Detectar cuando un usuario entra directamente a la URL
  // Esto indica que el producto fue compartido (por URL copiada de la barra de navegación)
  useEffect(() => {
    // Solo trackear si llegamos a esta página desde una fuente externa
    // (no desde navegación interna de la app)
    const referrer = document.referrer;
    const isExternalShare = !referrer || !referrer.includes(window.location.hostname);
    
    // Trackear como compartido si:
    // 1. No hay referrer (URL pegada directamente)
    // 2. Viene de otro sitio (WhatsApp, Facebook, etc.)
    if (isExternalShare && product?.id && store?.id) {
      // Trackear después de un breve delay para asegurar que el producto cargó
      const timer = setTimeout(() => {
        trackShare(product.id, store.id);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [product?.id, store?.id, trackShare]);

  // Si no hay producto (error en SSR), mostrar loading
  if (router.isFallback || !product) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column',
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '100vh',
        gap: '1rem'
      }}>
        <div className="loading-spinner"></div>
        <p>Cargando producto...</p>
      </div>
    );
  }

  // Formatear precio para meta tags
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Manejar cierre del modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setIsLoading(true);
    
    // ✅ PRIORIDAD 1: Redirigir a la plazoleta usando el SLUG (soluciona problema de URLs compartidas)
    const plazoletaSlug = product.plazoleta?.slug;
    
    if (plazoletaSlug) {
      router.push(`/plazoleta/${plazoletaSlug}`);
      return;
    }
    
    // PRIORIDAD 2: Redirigir a la tienda del producto (más confiable que categoryId)
    const storeId = store?.id || product.storeId || product.tienda_id;
    
    if (storeId) {
      router.push(`/tienda/${storeId}`);
    } else {
      // Último fallback: ir al inicio
      router.push('/');
    }
  };

  // URLs para meta tags
  const productUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'https://paseodelcomercio.com'}/producto/${product.id}`;
  const imageUrl = product.image || product.imagenes?.[0]?.url || '/assets/placeholder-product.png';
  const productName = product.name || product.nombre_producto || 'Producto';
  const productDescription = product.description || product.descripcion || 'Descubre este increíble producto';
  const productPrice = product.price || product.precio_base || 0;

  return (
    <>
      <Head>
        {/* Título y descripción básica */}
        <title>{`${productName} - Paseo del Comercio`}</title>
        <meta name="description" content={productDescription} />

        {/* Open Graph para Facebook y WhatsApp */}
        <meta property="og:type" content="product" />
        <meta property="og:title" content={productName} />
        <meta property="og:description" content={productDescription} />
        <meta property="og:image" content={imageUrl} />
        <meta property="og:image:secure_url" content={imageUrl} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:url" content={productUrl} />
        <meta property="og:site_name" content="Paseo del Comercio en Santander" />
        <meta property="og:locale" content="es_CO" />
        
        {/* Información de precio para Facebook */}
        <meta property="product:price:amount" content={productPrice} />
        <meta property="product:price:currency" content="COP" />
        
        {/* Información de la tienda */}
        {store?.name && <meta property="product:retailer" content={store.name} />}
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={productName} />
        <meta name="twitter:description" content={productDescription} />
        <meta name="twitter:image" content={imageUrl} />
        
        {/* Meta tags adicionales para SEO */}
        <meta name="robots" content="index, follow" />
        <meta name="keywords" content={`${productName}, ${store?.name || 'tienda'}, Paseo del Comercio, Santander, comprar online`} />
        
        {/* Canonical URL */}
        <link rel="canonical" href={productUrl} />
      </Head>

      {/* Header de la aplicación */}
      <Header />

      {/* Modal avanzado del producto que se abre automáticamente */}
      <ProductDetailModal 
        product={product}
        store={store}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

      {/* Loading state cuando está redirigiendo */}
      {isLoading && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}>
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '10px',
            textAlign: 'center',
          }}>
            <div className="loading-spinner"></div>
            <p style={{ marginTop: '1rem' }}>Redirigiendo a la plazoleta...</p>
          </div>
        </div>
      )}
    </>
  );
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
