"use client";

import React from "react";
import {
  getElevatorOverlayStyle,
  getElevatorOverlayCardStyle,
  getElevatorOverlayButtonStyle,
} from "../../pages/HomePage/utils";

/**
 * MobileElevatorOverlay Component
 * 
 * Muestra la animación visual del ascensor durante la transición
 * entre pisos en dispositivos móviles.
 * 
 * Props:
 * - pisoActual: Número del piso actual (1 o 2)
 * - moveDirection: Dirección del movimiento ("up" o "down")
 * - isDark: Tema oscuro activo
 * - isIphoneSE: Detectar dispositivo pequeño
 * - showElevator: Mostrar la animación
 */
const MobileElevatorOverlay = ({
  pisoActual,
  moveDirection,
  isDark,
  isIphoneSE,
  showElevator,
}) => {
  const elevatorOverlayStyleObj = getElevatorOverlayStyle(showElevator, true);
  const elevatorOverlayCardStyleObj = getElevatorOverlayCardStyle(
    isDark,
    isIphoneSE,
    showElevator,
    true
  );

  return (
    <div style={elevatorOverlayStyleObj} aria-hidden={!showElevator}>
      <div style={elevatorOverlayCardStyleObj}>
        <div style={getElevatorOverlayButtonStyle(pisoActual === 2, isDark, isIphoneSE, true)}>
          2
        </div>

        <div
          style={{
            width: "2px",
            height: isIphoneSE ? "16px" : "20px",
            background: isDark
              ? "linear-gradient(to top, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
              : "linear-gradient(to top, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
            borderRadius: "999px",
          }}
        />

        <div
          style={{
            width: isIphoneSE ? "40px" : "48px",
            height: isIphoneSE ? "40px" : "48px",
            borderRadius: "50%",
            background: "#ffffff",
            border: isDark
              ? "1px solid rgba(245, 158, 11, 0.35)"
              : "1px solid rgba(244, 197, 66, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <img
            src={moveDirection === "down" ? "/assets/brand-icons/abajo.png" : "/assets/brand-icons/arriba.png"}
            alt={moveDirection === "down" ? "Bajando" : "Subiendo"}
            style={{
              width: "70%",
              height: "70%",
              objectFit: "contain",
              animation: "elevatorArrow 0.9s ease-in-out infinite",
            }}
          />
        </div>

        <div
          style={{
            width: "2px",
            height: isIphoneSE ? "16px" : "20px",
            background: isDark
              ? "linear-gradient(to bottom, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
              : "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
            borderRadius: "999px",
          }}
        />

        <div style={getElevatorOverlayButtonStyle(pisoActual === 1, isDark, isIphoneSE, true)}>
          1
        </div>
      </div>
    </div>
  );
};

export default MobileElevatorOverlay;
