/**
 * Componente de visualización de precios
 * Muestra precio actual, precio original y descuento
 */
import React from 'react';

export function PriceDisplay({ 
  productPrice, 
  productOriginalPrice, 
  productDiscount, 
  isDark 
}) {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '12px 8px',
      marginBottom: '8px',
      marginTop: '6px',
      gap: '6px'
    }}>
      {/* Precio Anterior */}
      {productOriginalPrice > productPrice && (
        <div style={{ 
          fontSize: '18px', 
          color: '#9ca3af',
          textDecoration: 'line-through',
          fontWeight: 500
        }}>
          ${Number(productOriginalPrice).toLocaleString('es-CO')} COP
        </div>
      )}
      
      {/* Precio Actual y Descuento */}
      <div style={{ 
        display: 'flex', 
        alignItems: 'center', 
        gap: '12px',
        flexWrap: 'wrap',
        justifyContent: 'center'
      }}>
        {/* Precio Actual - Siempre visible */}
        <div style={{
          fontSize: '32px',
          fontWeight: 800,
          color: productPrice > 0 ? (isDark ? '#25D366' : '#10b981') : (isDark ? '#9ca3af' : '#6b7280'),
          fontVariantNumeric: 'tabular-nums',
        }}>
          {productPrice > 0 ? `$${productPrice.toLocaleString('es-CO')} COP` : 'Precio no disponible'}
        </div>

        {/* Badge de Descuento */}
        {productDiscount > 0 && productOriginalPrice > productPrice && (
          <span style={{
            fontSize: '14px',
            fontWeight: 700,
            color: '#ffffff',
            backgroundColor: '#ef4444',
            padding: '6px 12px',
            borderRadius: '6px'
          }}>
            -{productDiscount}%
          </span>
        )}
      </div>
    </div>
  );
}

export default PriceDisplay;
