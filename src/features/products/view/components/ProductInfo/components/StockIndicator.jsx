/**
 * Indicador de stock del producto
 * Muestra disponibilidad con iconos y colores semánticos
 */
import React from 'react';

export function StockIndicator({ 
  productStock, 
  isOutOfStock, 
  isLowStock,
  isDark 
}) {
  const getStockColor = () => {
    if (productStock === null) return isDark ? '#9ca3af' : '#6b7280';
    if (isOutOfStock) return '#ef4444';
    if (isLowStock) return '#f59e0b';
    return '#22c55e';
  };

  const getStockIcon = () => {
    if (productStock === null) return 'ℹ️';
    if (isOutOfStock) return '❌';
    if (isLowStock) return '⚠️';
    return '✓';
  };

  const getStockText = () => {
    if (productStock === null) return 'Stock no disponible';
    if (isOutOfStock) return 'Producto agotado';
    if (isLowStock) return `¡Últimas ${productStock} unidades!`;
    return `${productStock.toLocaleString('es-ES')} unidades disponibles`;
  };

  return (
    <>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        marginBottom: '20px',
        fontWeight: 600,
        fontSize: '15px',
        width: '100%',
        color: getStockColor()
      }}>
        {/* Icono animado */}
        <span style={{
          fontSize: '20px',
          display: 'flex',
          alignItems: 'center',
          animation: isLowStock && productStock !== null ? 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite' : 'none'
        }}>
          {getStockIcon()}
        </span>
        
        {/* Texto del stock */}
        <span>{getStockText()}</span>
      </div>
      
      {/* Animación para stock bajo */}
      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </>
  );
}

export default StockIndicator;
