'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useTracking } from '../../../../shared/hooks/useTracking';

const Header = dynamic(() => import('../../../../shared/components/Header'), { ssr: false });
const ProductDetailModal = dynamic(
  () => import('../../index').then(mod => ({ default: mod.ProductDetailModal })),
  { ssr: false }
);

export default function ProductPageClient({ product, store }) {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const { trackShare } = useTracking();

  // ✅ TRACKING PASIVO: Detectar cuando un usuario entra directamente a la URL
  useEffect(() => {
    const referrer = document.referrer;
    const isExternalShare = !referrer || !referrer.includes(window.location.hostname);
    
    if (isExternalShare && product?.id && store?.id) {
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
    
    const plazoletaSlug = product.plazoleta?.slug;
    
    if (plazoletaSlug) {
      router.push(`/plazoleta/${plazoletaSlug}`);
      return;
    }
    
    const storeId = store?.id || product.storeId || product.tienda_id;
    
    if (storeId) {
      router.push(`/tienda/${storeId}`);
    } else {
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
        <title>{`${productName} - Paseo del Comercio`}</title>
        <meta name="description" content={productDescription} />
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
        <meta property="product:price:amount" content={productPrice} />
        <meta property="product:price:currency" content="COP" />
        {store?.name && <meta property="product:retailer" content={store.name} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={productName} />
        <meta name="twitter:description" content={productDescription} />
        <meta name="twitter:image" content={imageUrl} />
        <meta name="robots" content="index, follow" />
        <meta name="keywords" content={`${productName}, ${store?.name || 'tienda'}, Paseo del Comercio, Santander, comprar online`} />
        <link rel="canonical" href={productUrl} />
      </Head>

      <Header />

      <ProductDetailModal 
        product={product}
        store={store}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />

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
