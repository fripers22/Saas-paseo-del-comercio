/**
 * Product Actions Component
 * 
 * Botones de acción para el producto.
 * Funcionalidades: Comprar, Contactar vendedor, Compartir
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.product - Objeto producto
 * @param {Object} props.store - Información de la tienda (opcional)
 * @param {Function} props.onClose - Función para cerrar el modal
 */

import React, { useState } from 'react';
// CSS importado en _app.jsx

export function ProductActions({ product, store, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!product) {
    return (
      <div className="product-actions">
        <button className="product-action-btn product-action-btn--primary" disabled>
          🛒 Comprar Ahora
        </button>
        <button className="product-action-btn product-action-btn--secondary" disabled>
          💬 Contactar Vendedor
        </button>
      </div>
    );
  }

  const { nombre_producto, precio_base, cantidad, estado, id_tienda } = product;
  
  // Determinar si el producto está disponible
  const isAvailable = cantidad > 0 && estado === 'PUBLICADO';

  // Función para manejar compra
  const handleBuy = () => {
    if (!isAvailable) {
      alert('😔 Este producto no está disponible actualmente.');
      return;
    }
    
    // Simulación de compra (en producción, aquí iría la lógica real)
    alert(`🛒 ¡Funcionalidad de compra para "${nombre_producto}"!\n\nPrecio: ${formatPrice(precio_base)}\n\n✨ En producción, aquí se abrirá el proceso de checkout.`);
  };

  // Función para contactar vendedor
  const handleContact = () => {
    const message = `Hola! Estoy interesado en el producto: ${nombre_producto}`;
    const whatsappNumber = store?.whatsapp || '573001234567'; // Número por defecto
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    // Abrir WhatsApp
    window.open(whatsappUrl, '_blank');
  };

  // Función para compartir producto
  const handleShare = async () => {
    const shareData = {
      title: nombre_producto,
      text: `Mira este producto: ${nombre_producto}`,
      url: window.location.href
    };

    try {
      // Intentar usar Web Share API
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        // Fallback: copiar al portapapeles
        await navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.log('Error al compartir:', err);
    }
  };

  // Formatear precio
  const formatPrice = (price) => {
    if (!price) return '$0';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="product-actions">
      {/* Botón principal de compra */}
      <button 
        className="product-action-btn product-action-btn--primary"
        onClick={handleBuy}
        disabled={!isAvailable}
      >
        {isAvailable ? '🛒 Comprar Ahora' : '❌ No Disponible'}
      </button>

      {/* Botón de contactar vendedor */}
      <button 
        className="product-action-btn product-action-btn--secondary"
        onClick={handleContact}
      >
        💬 Contactar Vendedor
      </button>

      {/* Opciones secundarias */}
      <div className="product-actions-secondary">
        {/* Botón de compartir */}
        <button 
          className="product-action-icon-btn"
          onClick={handleShare}
          title="Compartir producto"
        >
          {copied ? '✅ Copiado' : '📤 Compartir'}
        </button>

        {/* Botón de agregar a favoritos (simulado) */}
        <button 
          className="product-action-icon-btn"
          onClick={() => alert('❤️ Funcionalidad de favoritos próximamente')}
          title="Agregar a favoritos"
        >
          ❤️ Favoritos
        </button>
      </div>

      {/* Información de la tienda */}
      {id_tienda && (
        <div style={{
          marginTop: '20px',
          padding: '16px',
          backgroundColor: '#f8f9fa',
          borderRadius: '10px',
          fontSize: '13px',
          color: '#6b7280'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ fontSize: '16px' }}>🏪</span>
            <span style={{ fontWeight: 600, color: '#374151' }}>
              Vendido por: {store?.name || `Tienda ${id_tienda.slice(0, 8)}`}
            </span>
          </div>
          <p style={{ margin: 0, fontSize: '12px' }}>
            Producto verificado en Paseo del Comercio
          </p>
        </div>
      )}
    </div>
  );
}

export default ProductActions;
