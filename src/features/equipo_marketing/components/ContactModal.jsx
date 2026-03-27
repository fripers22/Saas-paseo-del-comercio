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
import MarketingTeamRight from './MarketingTeamRight';
import styles from '../styles/ContactModal.module.css';

const PDF_DEFAULT_EMAIL = 'marketing.kreativevision@gmail.com';
const PDF_DEFAULT_PHONE = '3238095777';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/marketing.kreativevision/';

const normalizePhone = (value = '') => String(value).replace(/[^\d+]/g, '');
const normalizeEmail = (value = '') => String(value || '').trim().toLowerCase();
const isValidEmail = (value = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const buildTeamSocialLinks = (config, whatsappUrl) => {
  const links = [];

  if (whatsappUrl || config?.numero_whatsapp || PDF_DEFAULT_PHONE) {
    const phone = normalizePhone(config?.numero_whatsapp || PDF_DEFAULT_PHONE);
    const waHref = whatsappUrl || `https://wa.me/${phone.replace(/^\+/, '')}`;
    links.push({
      id: 'whatsapp',
      label: 'WhatsApp 💬',
      href: waHref,
        logoSrc: '/assets/equipo/wsp.png'
    });
  }

  if (config?.Correo || PDF_DEFAULT_EMAIL) {
    const rawEmail = config?.Correo || PDF_DEFAULT_EMAIL;
    const normalizedEmail = normalizeEmail(rawEmail);
    const email = isValidEmail(normalizedEmail)
      ? normalizedEmail
      : PDF_DEFAULT_EMAIL;

    links.push({
      id: 'email',
      label: 'Correo 📩',
      href: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`,
      logoSrc: '/assets/equipo/gmail.webp'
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
    logoSrc: '/assets/equipo/ig.png'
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
