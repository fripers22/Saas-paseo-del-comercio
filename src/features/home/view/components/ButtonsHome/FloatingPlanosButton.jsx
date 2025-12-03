import React from "react";
import "./FloatingPlanosButton.css";

export default function FloatingPlanosButton({ onClick }) {
  return (
    <button
      type="button"
      className="floating-planos-button"
      aria-label="Abrir planos"
      onClick={onClick}
    >
      <img
        src="/assets/IconsButtonsHome/planos.avif"
        alt="Planos"
        className="floating-planos-icon"
        width={100}
        height={100}
      />
    </button>
  );
}
