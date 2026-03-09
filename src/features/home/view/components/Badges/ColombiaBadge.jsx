"use client";

import React from "react";

/**
 * ColombiaBadge Component
 * 
 * Componente decorativo que muestra la bandera de Colombia.
 * Se posiciona en la esquina inferior izquierda con efectos de hover.
 */
const ColombiaBadge = () => {
  return (
    <div
      style={{
        position: "fixed",
        bottom: "20px",
        left: "20px",
        width: "72px",
        height: "72px",
        borderRadius: "50%",
        overflow: "hidden",
        zIndex: 100,
        opacity: 0.75,
        transition: "opacity 0.3s ease, transform 0.3s ease",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 0 1px rgba(255, 255, 255, 0.5)",
        backgroundColor: "#ffffff",
        border: "2px solid rgba(255, 255, 255, 0.2)",
        cursor: "pointer",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = "1";
        e.currentTarget.style.transform = "scale(1.1)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = "0.75";
        e.currentTarget.style.transform = "scale(1)";
      }}
    >
      <img
        src="/assets/brand-icons/colo.png"
        alt="Bandera de Colombia"
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center",
        }}
      />
    </div>
  );
};

export default ColombiaBadge;
