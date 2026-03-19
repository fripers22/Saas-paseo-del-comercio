import React from 'react';
import styles from '../styles/ContactModal.module.css';

export const ContactHookModal = ({ isOpen, onClose, onContinue, isDark, logoUrl }) => {
  if (!isOpen) return null;

  return (
    <>
      <div
        className={`${styles.modalOverlay} ${isDark ? styles.modalOverlayDark : ''}`}
        onClick={onClose}
        aria-label="Cerrar modal"
      />

      <div
        className={`${styles.hookModalContainer} ${isDark ? styles.modalContainerDark : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-hook-title"
      >
        <div className={styles.modalHeader}>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Cerrar modal"
            title="Cerrar"
          >
            X
          </button>
        </div>

        <div className={styles.hookModalBody}>
          <div className={styles.hookBrandRow}>
            <span className={styles.hookBadge}>✨ Asesoria profesional</span>
            <div className={styles.hookLogoShell} aria-hidden="true">
              {logoUrl ? (
                <img src={logoUrl} alt="Logo asesor" className={styles.hookLogoImage} />
              ) : (
                <span className={styles.hookLogoFallback}>💬</span>
              )}
            </div>
          </div>
          <h2 id="contact-hook-title" className={styles.hookTitle}>
            Convierte tu tienda en una maquina de ventas 🚀
          </h2>
          <p className={styles.hookDescription}>
            Pasamos de ideas sueltas a un plan accionable, con foco en resultados
            medibles, seguimiento cercano y comunicacion directa.
          </p>

          <div className={styles.hookHighlightsGrid}>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>🔎 Diagnostico inicial</h3>
              <p className={styles.hookHighlightText}>Revisamos tu punto de partida y detectamos oportunidades rapidas.</p>
            </article>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>📈 Plan de accion</h3>
              <p className={styles.hookHighlightText}>Definimos prioridades para redes, contenidos y pauta digital.</p>
            </article>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>🤝 Seguimiento real</h3>
              <p className={styles.hookHighlightText}>Mantenemos acompanamiento para ajustar y escalar lo que funciona.</p>
            </article>
          </div>

          <div className={styles.hookTrustPills} aria-label="Senales de confianza y calidad">
            <span className={styles.hookTrustPill}>🔒 Acompañamiento seguro</span>
            <span className={styles.hookTrustPill}>✅ Proceso profesional</span>
            <span className={styles.hookTrustPill}>⭐ Calidad comprobable</span>
          </div>

          <p className={styles.hookFootnote}>
            ⏱️ Primera respuesta estimada: dentro del horario laboral.
          </p>

          <a
            className={styles.hookDownloadLink}
            href="/manual.pdf"
            download="manual-planes.pdf"
            target="_blank"
            rel="noopener noreferrer"
          >
            📄 Ver y descargar nuestros planes completos
          </a>

          <div className={styles.hookActions}>
            <button className={styles.hookPrimaryButton} onClick={onContinue}>
              Conocer al equipo de trabajo 🤝
            </button>
            <button className={styles.hookSecondaryButton} onClick={onClose}>
              Ahora no
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ContactHookModal;