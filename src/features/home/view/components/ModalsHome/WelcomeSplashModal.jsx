import React, { useEffect } from "react";
import "./WelcomeSplashModal.css";

export default function WelcomeSplashModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      onClose?.();
    }, 3000);
    return () => clearTimeout(t);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="welcome-root" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
      <div className="welcome-overlay" aria-hidden="true" />
      <div className="welcome-container">
        <h1 id="welcomeTitle" className="welcome-title">Centro Comercial Paseo Del Comercio</h1>
        <p className="welcome-subtitle">Tú experiencia reinventada y llevada a un nuevo nivel.</p>
      </div>
    </div>
  );
}
