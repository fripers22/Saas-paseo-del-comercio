import React from 'react';
import styles from '../styles/ContactModal.module.css';

export const ContactHookModal = ({ isOpen, onClose, onContinue, isDark }) => {
  if (!isOpen) return null;

  const steps = [
    {
      number: '1',
      title: 'Cuentanos tu objetivo',
      description: 'Nos compartes que quieres mejorar: trafico, conversion o ventas.',
    },
    {
      number: '2',
      title: 'Recibe una hoja de ruta',
      description: 'Te proponemos acciones concretas y un plan inicial para ejecutar.',
    },
    {
      number: '3',
      title: 'Ajustamos contigo',
      description: 'Damos seguimiento para optimizar resultados con datos reales.',
    },
  ];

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
          <span className={styles.hookBadge}>Asesoria profesional</span>
          <h2 id="contact-hook-title" className={styles.hookTitle}>
            Activa un plan comercial claro para tu tienda
          </h2>
          <p className={styles.hookDescription}>
            Te ayudamos a pasar de ideas sueltas a una estrategia accionable, con
            prioridad en resultados medibles y comunicacion directa.
          </p>

          <div className={styles.hookHighlightsGrid}>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>Diagnostico inicial</h3>
              <p className={styles.hookHighlightText}>Revisamos tu punto de partida y detectamos oportunidades rapidas.</p>
            </article>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>Plan de accion</h3>
              <p className={styles.hookHighlightText}>Definimos prioridades para redes, contenidos y pauta digital.</p>
            </article>
            <article className={styles.hookHighlightCard}>
              <h3 className={styles.hookHighlightTitle}>Seguimiento real</h3>
              <p className={styles.hookHighlightText}>Mantenemos acompanamiento para ajustar y escalar lo que funciona.</p>
            </article>
          </div>

          <section className={styles.hookStepsSection} aria-label="Proceso de trabajo">
            <p className={styles.hookStepsTitle}>Como trabajamos contigo</p>
            <ol className={styles.hookStepsList}>
              {steps.map((step) => (
                <li key={step.number} className={styles.hookStepItem}>
                  <span className={styles.hookStepNumber}>{step.number}</span>
                  <div className={styles.hookStepContent}>
                    <p className={styles.hookStepHeading}>{step.title}</p>
                    <p className={styles.hookStepText}>{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <p className={styles.hookFootnote}>
            Tiempo estimado de primera respuesta: dentro del horario laboral.
          </p>

          <div className={styles.hookActions}>
            <button className={styles.hookPrimaryButton} onClick={onContinue}>
              Quiero mas informacion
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