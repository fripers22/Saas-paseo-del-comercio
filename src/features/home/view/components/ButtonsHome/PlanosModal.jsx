import React, { useState } from "react";
import "./PlanosModal.css";

export default function PlanosModal({ open, onClose }) {
  const [activeIndex, setActiveIndex] = useState(1);
  if (!open) return null;

  const imageSrc = activeIndex === 1
    ? "/assets/IconsButtonsHome/plano1.avif"
    : "/assets/IconsButtonsHome/plano2.avif";

  return (
    <div className="planos-root" role="dialog" aria-modal="true">
      <div className="planos-overlay" onClick={onClose} aria-hidden="true" />
      <div className="planos-container">
        <button className="planos-close" onClick={onClose} aria-label="Cerrar">×</button>

        <div className="planos-content">
          <main className="planos-view">
            <img src={imageSrc} alt={`Plano ${activeIndex}`} className="planos-image" />
            <div className="planos-selector">
              <button
                className={`planos-circle ${activeIndex === 1 ? "active" : ""}`}
                onClick={() => setActiveIndex(1)}
                aria-label="Ver plano 1"
              >1</button>
              <button
                className={`planos-circle ${activeIndex === 2 ? "active" : ""}`}
                onClick={() => setActiveIndex(2)}
                aria-label="Ver plano 2"
              >2</button>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
