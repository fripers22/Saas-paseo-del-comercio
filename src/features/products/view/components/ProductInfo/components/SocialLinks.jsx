/**
 * Botones de redes sociales de la tienda
 */
import React from 'react';

export function SocialLinks({ 
  storeRedesSociales,
  productId,
  storeId,
  trackInstagram,
  trackFacebook,
  isDark
}) {
  return (
    <div style={{
      display: 'flex',
      gap: '16px',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '8px 0'
    }}>
      {/* Botón Instagram */}
      {storeRedesSociales?.instagram && (
        <a
          href={(() => {
            const ig = storeRedesSociales.instagram;
            if (ig.startsWith('http://') || ig.startsWith('https://')) {
              return ig;
            }
            return `https://instagram.com/${ig.replace('@', '')}`;
          })()}
          onClick={() => {
            trackInstagram(productId, storeId);
          }}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            border: 'none',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <img 
            src="/assets/redes_sociales/instagram.png" 
            alt="Instagram" 
            style={{ width: '100%', height: '100%', borderRadius: '50%' }} 
          />
        </a>
      )}

      {/* Botón Facebook */}
      {storeRedesSociales?.facebook && (
        <a
          href={(() => {
            const fb = storeRedesSociales.facebook;
            if (fb.startsWith('http://') || fb.startsWith('https://')) {
              return fb;
            }
            return `https://facebook.com/${fb}`;
          })()}
          onClick={() => {
            trackFacebook(productId, storeId);
          }}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            border: 'none',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <img 
            src="/assets/redes_sociales/facebook.png" 
            alt="Facebook" 
            style={{ width: '100%', height: '100%', borderRadius: '50%' }} 
          />
        </a>
      )}

      {/* Botón TikTok */}
      {storeRedesSociales?.tiktok && (
        <a
          href={(() => {
            const tk = storeRedesSociales.tiktok;
            if (tk.startsWith('http://') || tk.startsWith('https://')) {
              return tk;
            }
            return `https://tiktok.com/@${tk.replace('@', '')}`;
          })()}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            background: 'transparent',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
            cursor: 'pointer',
            border: 'none',
            padding: 0
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.15)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <img 
            src="/assets/redes_sociales/tiktok.png" 
            alt="TikTok" 
            style={{ width: '100%', height: '100%', borderRadius: '50%' }} 
          />
        </a>
      )}
    </div>
  );
}

export default SocialLinks;
