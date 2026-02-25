/**
 * Botón para compartir producto
 */
import React from 'react';

export function ShareButton({ 
  productId, 
  storeId, 
  trackShare,
  copied,
  setCopied,
  isDark 
}) {
  const handleClick = async () => {
    // Trackear compartir producto
    trackShare(productId, storeId);

    // Generar URL única del producto para compartir
    const productUrl = `${window.location.origin}/producto/${productId}`;
    try {
      // Método moderno usando Clipboard API
      await navigator.clipboard.writeText(productUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback para navegadores que no soportan Clipboard API
      const textArea = document.createElement("textarea");
      textArea.value = productUrl;
      document.body.appendChild(textArea);
      textArea.select();
      document.execCommand("copy");
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <button
      style={{
        width: '100%',
        padding: '4px 0',
        marginBottom: '4px',
        backgroundColor: 'transparent',
        color: isDark ? '#60a5fa' : '#3b82f6',
        border: 'none',
        borderRadius: '0',
        fontSize: '15px',
        fontWeight: 500,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.3s ease',
        textDecoration: 'none'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.textDecoration = 'underline';
        e.currentTarget.style.color = isDark ? '#93c5fd' : '#2563eb';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.textDecoration = 'none';
        e.currentTarget.style.color = isDark ? '#60a5fa' : '#3b82f6';
      }}
      onClick={handleClick}
    >
      <span>{copied ? 'Enlace copiado' : 'Compartir producto'}</span>
    </button>
  );
}

export default ShareButton;
