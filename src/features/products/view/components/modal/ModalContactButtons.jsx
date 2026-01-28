import React, { useState } from 'react';
import { IconBrandWhatsapp, IconBrandInstagram, IconBrandFacebook, IconBrandTiktok, IconMail, IconPhone } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './ModalContactButtons.module.css';

/**
 * ModalContactButtons - Botones de contacto con tracking
 * 
 * @param {Object} props
 * @param {Object} props.store - Información de la tienda con contactos
 * @param {string} props.productName - Nombre del producto para mensajes
 * @param {Function} props.onContact - Callback para tracking de contactos
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 */
export default function ModalContactButtons({ 
  store, 
  productName, 
  onContact,
  isMobile = false 
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [clickedButton, setClickedButton] = useState(null);

  if (!store) return null;

  const handleWhatsAppClick = () => {
    const message = `Hola, estoy interesado en el producto: ${productName}`;
    const whatsappUrl = `https://wa.me/${store.whatsapp}?text=${encodeURIComponent(message)}`;
    
    setClickedButton('whatsapp');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('whatsapp');
    window.open(whatsappUrl, '_blank');
  };

  const handleInstagramClick = () => {
    setClickedButton('instagram');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('instagram');
    window.open(`https://instagram.com/${store.instagram}`, '_blank');
  };

  const handleFacebookClick = () => {
    setClickedButton('facebook');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('facebook');
    window.open(store.facebook, '_blank');
  };

  const handleTikTokClick = () => {
    setClickedButton('tiktok');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('tiktok');
    window.open(store.tiktok, '_blank');
  };

  const handleEmailClick = () => {
    setClickedButton('email');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('email');
    window.location.href = `mailto:${store.correo_electronico}`;
  };

  const handlePhoneClick = () => {
    setClickedButton('phone');
    setTimeout(() => setClickedButton(null), 300);
    
    if (onContact) onContact('phone');
    window.location.href = `tel:${store.telefono}`;
  };

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.dark : ''}`}>
      {/* Botón visitar tienda */}
      {store && (
        <button
          onClick={() => window.location.href = `/tienda/${store.id}`}
          className={styles.storeButton}
          type="button"
        >
          {store.logo && (
            <img 
              src={store.logo} 
              alt={store.nombre}
              className={styles.storeLogo}
            />
          )}
          <div className={styles.storeInfo}>
            <span className={styles.storeName}>{store.nombre}</span>
            <span className={styles.storeLabel}>Tienda</span>
          </div>
        </button>
      )}

      {/* Botón principal de compra WhatsApp */}
      <button
        onClick={store?.whatsapp ? handleWhatsAppClick : () => alert('Esta tienda aún no tiene WhatsApp configurado')}
        className={`${styles.whatsappButton} ${clickedButton === 'whatsapp' ? styles.clicked : ''}`}
        type="button"
      >
        <IconBrandWhatsapp size={22} />
        <span>Comprar</span>
      </button>

      {/* Síguenos en redes sociales */}
      <div className={styles.socialSection}>
        <h3 className={styles.socialTitle}>
          Síguenos en redes sociales
        </h3>

        <div className={`${styles.socialButtons} ${isMobile ? styles.mobile : ''}`}>
          {/* Instagram */}
          {store.instagram && (
            <button
              onClick={handleInstagramClick}
              className={`${styles.socialButton} ${styles.instagram} ${clickedButton === 'instagram' ? styles.clicked : ''}`}
              type="button"
              title="Instagram"
            >
              <IconBrandInstagram size={20} />
              <span>Instagram</span>
            </button>
          )}

          {/* Facebook */}
          {store.facebook && (
            <button
              onClick={handleFacebookClick}
              className={`${styles.socialButton} ${styles.facebook} ${clickedButton === 'facebook' ? styles.clicked : ''}`}
              type="button"
              title="Facebook"
            >
              <IconBrandFacebook size={20} />
              <span>Facebook</span>
            </button>
          )}

          {/* TikTok */}
          {store.tiktok && (
            <button
              onClick={handleTikTokClick}
              className={`${styles.socialButton} ${styles.tiktok} ${clickedButton === 'tiktok' ? styles.clicked : ''}`}
              type="button"
              title="TikTok"
            >
              <IconBrandTiktok size={20} />
              <span>TikTok</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
