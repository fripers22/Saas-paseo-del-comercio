/**
 * Tarjeta de información de la tienda con redes sociales
 */
import React from 'react';
import { useRouter } from 'next/router';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import SocialLinks from './SocialLinks';

export function StoreCard({ 
  storeName,
  storeLogo,
  storeId,
  storeRedesSociales,
  productId,
  isDesktop,
  showSocial,
  setShowSocial,
  trackInstagram,
  trackFacebook,
  isDark
}) {
  const router = useRouter();

  return (
    <div 
      className="product-store-social-container"
      style={{
        marginTop: '0px',
        backgroundColor: 'transparent',
        border: 'none',
        borderRadius: '12px',
        padding: '20px',
        boxShadow: 'none'
      }}
      onMouseEnter={() => {
        if (isDesktop) {
          setShowSocial(true);
        }
      }}
      onMouseLeave={() => {
        if (isDesktop) {
          setShowSocial(false);
        }
      }}
    >
      {/* Header con Logo y Nombre de Tienda - Clickeable */}
      <div 
        onClick={() => {
          if (storeId) {
            router.push(`/tienda/${storeId}`);
          } else {
            console.error('[ProductInfo] ❌ No hay ID de tienda disponible');
          }
        }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          marginBottom: '20px',
          paddingBottom: '16px',
          borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
          cursor: 'pointer',
          transition: 'transform 0.2s ease, background-color 0.2s ease',
          borderRadius: '8px',
          padding: '8px',
          margin: '0 -8px 20px -8px',
          backgroundColor: isDark ? '#7c3aed' : '#8b5cf6'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.backgroundColor = isDark ? '#6d28d9' : '#7c3aed';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'scale(1)';
          e.currentTarget.style.backgroundColor = isDark ? '#7c3aed' : '#8b5cf6';
        }}
      >
        {/* Contenedor cuadrado con logo circular */}
        <div style={{
          width: '60px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'transparent',
          borderRadius: '50%',
          padding: '0'
        }}>
          <div style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            padding: '0'
          }}>
            {/* Logo de la Tienda */}
            {storeLogo ? (
              <img 
                src={selectBestImageUrl(storeLogo, 'thumb')}
                alt={storeName}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '50%'
                }}
                onError={(e) => {
                  console.error('[ProductInfo] Error al cargar logo de tienda:', storeLogo);
                  // Ocultar imagen y mostrar fallback
                  e.target.style.display = 'none';
                  const parent = e.target.parentElement;
                  if (parent && !parent.querySelector('.store-logo-fallback')) {
                    const fallback = document.createElement('div');
                    fallback.className = 'store-logo-fallback';
                    fallback.style.cssText = `
                      width: 100%;
                      height: 100%;
                      display: flex;
                      align-items: center;
                      justifyContent: center;
                      fontSize: 20px;
                      fontWeight: bold;
                      color: #8b5cf6;
                    `;
                    fallback.textContent = storeName.charAt(0).toUpperCase();
                    parent.appendChild(fallback);
                  }
                }}
              />
            ) : (
              <div 
                className="store-logo-fallback"
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '20px',
                  fontWeight: 'bold',
                  color: '#8b5cf6',
                  borderRadius: '50%',
                  backgroundColor: isDark ? 'rgba(139, 92, 246, 0.1)' : 'rgba(139, 92, 246, 0.1)'
                }}
              >
                {storeName.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </div>
        
        {/* Nombre de la Tienda */}
        <div style={{ flex: 1, overflow: 'hidden' }}>
          <h3 style={{
            margin: 0,
            fontSize: '20px',
            fontWeight: 800,
            color: '#ffffff',
            fontFamily: '"Poppins", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
            letterSpacing: '-0.02em',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }}>
            {storeName.length > 9 ? `${storeName.substring(0, 9)}...` : storeName}
          </h3>
        </div>
        
        {/* Placeholder Tienda */}
        <div style={{
          fontSize: '13px',
          fontWeight: 600,
          color: 'rgba(255, 255, 255, 0.7)',
          backgroundColor: 'rgba(255, 255, 255, 0.1)',
          padding: '6px 12px',
          borderRadius: '6px',
          marginRight: '8px'
        }}>
          Tienda
        </div>
      </div>

      {/* Texto Síguenos en redes sociales */}
      <div style={{
        height: isDesktop ? '120px' : 'auto',
        overflow: 'hidden',
        paddingBottom: '16px'
      }}>
        <p style={{
          margin: 0,
          fontSize: '13px',
          color: isDark ? '#9ca3af' : '#6b7280',
          textAlign: 'center',
          marginBottom: '12px'
        }}>
          Síguenos en redes sociales
        </p>

        {/* Botones de Redes Sociales */}
        <SocialLinks
          storeRedesSociales={storeRedesSociales}
          productId={productId}
          storeId={storeId}
          trackInstagram={trackInstagram}
          trackFacebook={trackFacebook}
          isDark={isDark}
        />
      </div>
    </div>
  );
}

export default StoreCard;
