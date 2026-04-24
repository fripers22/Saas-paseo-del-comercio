"use client";

import React from "react";
import { IconStairsUp, IconStairsDown } from "@tabler/icons-react";
import styles from "../../pages/FloorNavButtons.module.css";

/**
 * FloorNavigationBar Component
 * 
 * Barra de navegación fija que muestra el botón de escaleras.
 * Navegable en desktop y móvil.
 * 
 * Props:
 * - pisoActual: Número del piso actual (1 o 2)
 * - handlePrevClick: Función para bajar piso
 * - handleNextClick: Función para subir piso
 * - isDark: Tema oscuro activo
 * - isCompactDesktop: Desktop compacto
 * - showPulse: Mostrar efecto pulse
 */
const FloorNavigationBar = ({
  pisoActual,
  handlePrevClick,
  handleNextClick,
  isDark,
  isCompactDesktop,
  showPulse,
}) => {
  return (
    <div className={styles.floorNavBar}>
      <button
        className={`${styles.floorNavBtn} ${showPulse ? styles.pulseOnce : ""}`}
        onClick={pisoActual === 1 ? handleNextClick : handlePrevClick}
        disabled={false}
        title={pisoActual === 1 ? "Subir a Piso 2" : "Bajar a Piso 1"}
      >
        {pisoActual === 1 ? (
          <IconStairsUp
            size={isCompactDesktop ? 82 : 96}
            stroke={2}
            color={isDark ? "#1a1a1a" : "#ffffff"}
            style={{
              animation: showPulse ? "elevatorArrow 0.9s ease-in-out infinite" : "none",
            }}
          />
        ) : (
          <IconStairsDown
            size={isCompactDesktop ? 82 : 96}
            stroke={2}
            color={isDark ? "#1a1a1a" : "#ffffff"}
            style={{
              animation: showPulse ? "elevatorArrow 0.9s ease-in-out infinite" : "none",
            }}
          />
        )}
      </button>
    </div>
  );
};

export default FloorNavigationBar;
