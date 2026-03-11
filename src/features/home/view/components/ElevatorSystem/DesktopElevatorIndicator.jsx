"use client";

import React from "react";
import {
  getElevatorContainerStyle,
  getArrowButtonStyle,
} from "../../pages/HomePage/utils";

/**
 * DesktopElevatorIndicator Component
 * 
 * Sistema de ascensor para desktop que muestra:
 * - Botones de selección de piso (1 y 2)
 * - Líneas conectoras animadas
 * - Indicador visual del movimiento del ascensor
 * 
 * Props:
 * - pisoActual: Número del piso actual (1 o 2)
 * - startElevatorTransition: Función para iniciar transición de piso
 * - isDark: Tema oscuro activo
 * - isCompactDesktop: Desktop compacto (menos espacio)
 * - showElevator: Mostrar animación del ascensor
 * - moveDirection: Dirección del movimiento ("up" o "down")
 */
const DesktopElevatorIndicator = ({
  pisoActual,
  startElevatorTransition,
  isDark,
  isCompactDesktop,
  showElevator,
  moveDirection,
  isMobile,
}) => {
  const elevatorContainerStyle = getElevatorContainerStyle(
    isMobile,
    false,
    isDark,
    isCompactDesktop,
    showElevator
  );

  const buttonSize = isCompactDesktop ? "48px" : "60px";
  const buttonFontSize = isCompactDesktop ? "18px" : "22px";

  const getFloorButtonStyle = (floorNum) => ({
    width: buttonSize,
    height: buttonSize,
    borderRadius: "6px",
    backgroundColor:
      pisoActual === floorNum
        ? isDark
          ? "#fbbf24"
          : "#f4c542"
        : isDark
        ? "#b8860b"
        : "#B8941F",
    border: "2px solid transparent",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: buttonFontSize,
    fontWeight: "700",
    fontFamily: "'OptimaLocal', 'Optima', 'Times New Roman', serif",
    color: pisoActual === floorNum ? "#000000" : "#2b2b2b",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    cursor: pisoActual === floorNum ? "not-allowed" : "pointer",
    pointerEvents: pisoActual === floorNum ? "none" : "auto",
    opacity: pisoActual === floorNum ? 1 : 0.6,
    boxShadow:
      pisoActual === floorNum
        ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)"
        : "0 2px 6px rgba(0, 0, 0, 0.2)",
    position: "relative",
    background:
      pisoActual === floorNum
        ? isDark
          ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
          : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)"
        : isDark
        ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)"
        : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)",
  });

  const getConnectorLineStyle = (height) => ({
    width: "2px",
    height,
    background: isDark
      ? "linear-gradient(to bottom, rgba(245, 158, 11, 0.6), rgba(245, 158, 11, 0.2))"
      : "linear-gradient(to bottom, rgba(244, 197, 66, 0.6), rgba(244, 197, 66, 0.2))",
    borderRadius: "999px",
  });

  const getElevatorIconStyle = (size) => ({
    width: size,
    height: size,
    borderRadius: "50%",
    background: "#ffffff",
    border: isDark
      ? "1px solid rgba(245, 158, 11, 0.35)"
      : "1px solid rgba(244, 197, 66, 0.35)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    animation: "elevatorPulse 0.9s ease-in-out infinite",
  });

  return (
    <div className="elevator-container" style={elevatorContainerStyle}>
      {/* Floor 2 Button */}
      <button
        className="floor-button"
        style={getFloorButtonStyle(2)}
        onClick={() => {
          if (pisoActual !== 2) {
            startElevatorTransition(2, "up");
          }
        }}
        title="Piso 2"
        onMouseEnter={(e) => {
          if (pisoActual !== 2) {
            e.currentTarget.style.transform = "scale(1.08)";
          }
        }}
        onMouseLeave={(e) => {
          if (pisoActual !== 2) {
            e.currentTarget.style.transform = "scale(1)";
          }
        }}
      >
        2
      </button>

      {/* Connector Line / Elevator Animation */}
      {showElevator ? (
        <>
          <div style={getConnectorLineStyle(isCompactDesktop ? "12px" : "16px")} />
          <div style={getElevatorIconStyle(isCompactDesktop ? "32px" : "40px")}>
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
          <div style={getConnectorLineStyle(isCompactDesktop ? "12px" : "16px")} />
        </>
      ) : (
        <div style={getConnectorLineStyle("32px")} />
      )}

      {/* Floor 1 Button */}
      <button
        className="floor-button"
        style={getFloorButtonStyle(1)}
        onClick={() => {
          if (pisoActual !== 1) {
            startElevatorTransition(1, "down");
          }
        }}
        title="Piso 1"
        onMouseEnter={(e) => {
          if (pisoActual !== 1) {
            e.currentTarget.style.transform = "scale(1.08)";
          }
        }}
        onMouseLeave={(e) => {
          if (pisoActual !== 1) {
            e.currentTarget.style.transform = "scale(1)";
          }
        }}
      >
        1
      </button>
    </div>
  );
};

export default DesktopElevatorIndicator;
