import React, { useState } from 'react';
import { IconBrandWhatsapp, IconBrandInstagram, IconBrandFacebook, IconMail, IconPhone } from '@tabler/icons-react';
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
      <h3 className={styles.title}>
        📞 Contactar
      </h3>

      <div className={`${styles.buttonsGrid} ${isMobile ? styles.mobile : ''}`}>
        {/* WhatsApp */}
        {store.whatsapp && (
          <button
            onClick={handleWhatsAppClick}
            className={`${styles.contactButton} ${styles.whatsapp} ${clickedButton === 'whatsapp' ? styles.clicked : ''}`}
            type="button"
          >
            <IconBrandWhatsapp size={20} />
            <span>WhatsApp</span>
          </button>
        )}

        {/* Instagram */}
        {store.instagram && (
          <button
            onClick={handleInstagramClick}
            className={`${styles.contactButton} ${styles.instagram} ${clickedButton === 'instagram' ? styles.clicked : ''}`}
            type="button"
          >
            <IconBrandInstagram size={20} />
            <span>Instagram</span>
          </button>
        )}

        {/* Facebook */}
        {store.facebook && (
          <button
            onClick={handleFacebookClick}
            className={`${styles.contactButton} ${styles.facebook} ${clickedButton === 'facebook' ? styles.clicked : ''}`}
            type="button"
          >
            <IconBrandFacebook size={20} />
            <span>Facebook</span>
          </button>
        )}

        {/* Email */}
        {store.correo_electronico && (
          <button
            onClick={handleEmailClick}
            className={`${styles.contactButton} ${styles.email} ${clickedButton === 'email' ? styles.clicked : ''}`}
            type="button"
          >
            <IconMail size={20} />
            <span>Email</span>
          </button>
        )}

        {/* Teléfono */}
        {store.telefono && (
          <button
            onClick={handlePhoneClick}
            className={`${styles.contactButton} ${styles.phone} ${clickedButton === 'phone' ? styles.clicked : ''}`}
            type="button"
          >
            <IconPhone size={20} />
            <span>Llamar</span>
          </button>
        )}
      </div>
    </div>
  );
}
