/**
 * COMPONENTE DE DEBUG - Modal Simplificado
 * 
 * Este componente prueba SOLO el layout sin datos complejos
 */

import React from 'react';

export function DebugModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-container" onClick={(e) => e.stopPropagation()}>
        <button className="product-modal-close" onClick={onClose}>×</button>
        
        <div className="product-modal-content">
          {/* Galería */}
          <div className="product-modal-gallery-section" style={{ background: '#ffebee' }}>
            <div style={{ padding: '20px', background: '#ef5350', color: 'white' }}>
              <h2>SECCIÓN GALERÍA</h2>
              <p>Esta sección debe estar arriba ocupando todo el ancho</p>
            </div>
          </div>

          {/* Detalles */}
          <div 
            className="product-modal-details-section" 
            style={{ 
              background: '#e3f2fd',
              border: '3px solid blue',
              outline: '3px dashed red'
            }}
          >
            {/* ProductInfo */}
            <div 
              style={{ 
                background: '#4caf50', 
                color: 'white', 
                padding: '20px',
                border: '2px solid darkgreen'
              }}
            >
              <h2>PRODUCT INFO (Debe estar a la IZQUIERDA)</h2>
              <p>flex: 1</p>
              <p>Este div debe ocupar todo el espacio disponible</p>
              <p>Lorem ipsum dolor sit amet...</p>
            </div>

            {/* ProductActions */}
            <div 
              style={{ 
                background: '#ff9800', 
                color: 'white', 
                padding: '20px',
                width: '350px',
                border: '2px solid darkorange'
              }}
            >
              <h2>PRODUCT ACTIONS (Debe estar a la DERECHA)</h2>
              <p>width: 350px</p>
              <p>Este div debe tener ancho fijo</p>
            </div>
          </div>
        </div>

        {/* LOG DE DIAGNÓSTICO */}
        <div style={{
          position: 'fixed',
          bottom: '10px',
          left: '10px',
          background: 'black',
          color: 'lime',
          padding: '10px',
          fontFamily: 'monospace',
          fontSize: '12px',
          maxWidth: '400px',
          zIndex: 99999
        }}>
          <div>✓ Modal Container max-width: 1600px</div>
          <div>✓ Details Section display: flex</div>
          <div>✓ Details Section flex-direction: row</div>
          <div>✓ ProductInfo flex: 1</div>
          <div>✓ ProductActions width: 350px</div>
          <div style={{ marginTop: '10px', color: 'yellow' }}>
            Si NO ves los divs lado a lado, hay un CSS global interfiriendo
          </div>
        </div>
      </div>
    </div>
  );
}

export default DebugModal;
