/**
 * =========================================
 * COMPONENTE: ContactModal
 * =========================================
 * 
 * Modal principal con layout 2 columnas
 * Izquierda: Info del equipo + WhatsApp
 * Derecha: Grid de miembros
 */

import React from 'react';
import { IconBrandInstagram, IconBrandWhatsapp, IconMail } from '@tabler/icons-react';
import MarketingTeamRight from './MarketingTeamRight';
import styles from '../styles/ContactModal.module.css';

const PDF_DEFAULT_EMAIL = 'marketing.kreativevision@gmail.com';
const PDF_DEFAULT_PHONE = '3238095777';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/marketing.kreativevision/';

const normalizePhone = (value = '') => String(value).replace(/[^\d+]/g, '');

const buildTeamSocialLinks = (config, whatsappUrl) => {
  const links = [];

  if (whatsappUrl || config?.numero_whatsapp || PDF_DEFAULT_PHONE) {
    const phone = normalizePhone(config?.numero_whatsapp || PDF_DEFAULT_PHONE);
    const waHref = whatsappUrl || `https://wa.me/${phone.replace(/^\+/, '')}`;
    links.push({
      id: 'whatsapp',
      label: 'WhatsApp 💬',
      href: waHref,
      icon: IconBrandWhatsapp
    });
  }

  if (config?.Correo || PDF_DEFAULT_EMAIL) {
    const email = config?.Correo || PDF_DEFAULT_EMAIL;
    links.push({
      id: 'email',
      label: 'Correo 📩',
      href: `mailto:${email}`,
      icon: IconMail
    });
  }

  const maybeInstagram = config?.instagram || config?.instagram_url || config?.url_instagram || '';
  const instagramHref = maybeInstagram
    ? (String(maybeInstagram).startsWith('http')
        ? maybeInstagram
        : `https://instagram.com/${String(maybeInstagram).replace('@', '')}`)
    : DEFAULT_INSTAGRAM_URL;

  links.push({
    id: 'instagram',
    label: 'Instagram 📸',
    href: instagramHref,
    icon: IconBrandInstagram
  });

  return links;
};

export const ContactModal = ({
  isOpen,
  onClose,
  miembros,
  config,
  loading,
  whatsappUrl,
  isDark,
}) => {
  if (!isOpen) return null;

  const teamSocialLinks = buildTeamSocialLinks(config, whatsappUrl);

  return (
    <>
      {/* Overlay (backdrop) */}
      <div
        className={`${styles.modalOverlay} ${isDark ? styles.modalOverlayDark : ''}`}
        onClick={onClose}
        aria-label="Cerrar modal"
      />

      {/* Modal container */}
      <div className={`${styles.modalContainer} ${styles.teamCompactModal} ${isDark ? styles.modalContainerDark : ''}`} role="dialog" aria-modal="true">
        {/* Header con botón cerrar */}
        <div className={styles.modalHeader}>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Cerrar modal"
            title="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* Content: Integrantes + redes del equipo */}
        <div className={`${styles.modalContent} ${styles.teamOnlyContent}`}>
          <MarketingTeamRight
            miembros={miembros}
            loading={loading}
            title="Integrantes del equipo de marketing ✨"
            socialLinks={teamSocialLinks}
          />
        </div>
      </div>
    </>
  );
};

export default ContactModal;
