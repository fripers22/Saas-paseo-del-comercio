'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import styles from './WelcomeModal.module.css';

/**
 * Modal de bienvenida que aparece 1 vez al ingresar desde la introducción
 * Se cierra automáticamente después de 5 segundos o al presionar "Entrar"
 * No reaparece al recargar la página (solo al abrir nueva ventana)
 */
export default function WelcomeModal({ onClose }) {
  const [isVisible, setIsVisible] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const sessionShown = sessionStorage.getItem('welcome_modal_shown');
    const fromIntro = sessionStorage.getItem('coming_from_intro');

    console.log('🚀 WelcomeModal montado. Verificando:', { fromIntro, sessionShown });

    // Solo mostrar si viene de la intro y no se ha mostrado aún
    if (!sessionShown && fromIntro === 'true') {
      console.log('✅ WelcomeModal: Mostrando modal de bienvenida');
      setIsVisible(true);
      sessionStorage.setItem('welcome_modal_shown', 'true');
    } else {
      console.log('⚠️ WelcomeModal: No mostrar -', !fromIntro ? 'No viene de intro' : 'Ya fue mostrado');
    }
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // Timer para cerrarse automáticamente después de 5 segundos
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsVisible(false);
          onClose?.();
          return 5;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isVisible, onClose]);

  const handleClose = () => {
    setIsVisible(false);
    setTimeLeft(5);
    onClose?.();
  };

  if (!isVisible) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.backdrop} onClick={handleClose} />
      
      <div className={styles.modalContent}>
        {/* Logo de la empresa */}
        <div className={styles.logoContainer}>
          <Image 
            src="/assets/logo/logo-paseo.jpeg" 
            alt="Paseo del Comercio Logo" 
            width={100}
            height={100}
            className={styles.logo}
            priority
          />
        </div>

        <div className={styles.textContainer}>
          <h2 className={styles.mainTitle}>Bienvenido a paseo del comercio</h2>
          <p className={styles.subtitle}>Impulsamos negocios conectamos personas</p>
        </div>

        <button 
          className={styles.enterButton}
          onClick={handleClose}
        >
          Entrar
        </button>

        <div className={styles.timerInfo}>
          Se cierra en {timeLeft}s
        </div>
      </div>
    </div>
  );
}
