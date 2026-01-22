import React from 'react';
// CSS importado en _app.jsx

/**
 * 📱 COMPONENTE DE REDES SOCIALES
 * Componente responsivo para enlaces de redes sociales de SHEIN
 * Mantiene la paleta elegante negro, dorado y blanco
 */
const SocialLinks = () => (
  <div className="social-links-responsive">
    <h3 className="social-title">🌟 Síguenos en redes</h3>
    <div className="social-buttons-responsive">
      <a 
        href="https://wa.me/573001234567" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="social-btn whatsapp"
      >
        <span className="social-icon">📱</span>
        WhatsApp
      </a>
      <a 
        href="https://instagram.com/shein_colombia" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="social-btn instagram"
      >
        <span className="social-icon">📸</span>
        Instagram
      </a>
      <a 
        href="https://facebook.com/SheinColombia" 
        target="_blank" 
        rel="noopener noreferrer" 
        className="social-btn facebook"
      >
        <span className="social-icon">📘</span>
        Facebook
      </a>
    </div>
  </div>
);

export default SocialLinks;