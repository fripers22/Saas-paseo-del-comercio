"use client";

import React from "react";
import { IconStairsUp, IconStairsDown } from "@tabler/icons-react";

/**
 * MobileFloorButtons Component
 * 
 * Botones de navegación de pisos para dispositivos móviles.
 * Muestra botones Up/Down con transiciones suaves y efectos visuales.
 * 
 * Props:
 * - pisoActual: Número del piso actual (1 o 2)
 * - handlePrevClick: Función para bajar piso
 * - handleNextClick: Función para subir piso
 * - isTransitioning: Transición en progreso
 * - isDark: Tema oscuro activo
 * - showPulse: Mostrar efecto pulse
 * - is375x667, is390x844, is360x740, is412x915: Tamaños responsive específicos
 */
const MobileFloorButtons = ({
  pisoActual,
  handlePrevClick,
  handleNextClick,
  isTransitioning,
  isDark,
  showPulse,
  is375x667,
  is390x844,
  is360x740,
  is412x915,
}) => {
  const getResponsiveSize = () => {
    if (is375x667) return "63px";
    if (is390x844) return "69px";
    if (is360x740) return "72px";
    if (is412x915) return "81px";
    return "90px";
  };

  const size = getResponsiveSize();
  const bottom = is412x915 ? "95px" : "80px";
  const iconSize = parseInt(size);

  const getButtonStyle = (isDisabled, shouldShow) => ({
    position: "absolute",
    background: "transparent",
    border: "none",
    padding: "0",
    cursor: isDisabled ? "not-allowed" : "pointer",
    width: size,
    height: size,
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: shouldShow ? 1 : 0,
    visibility: shouldShow ? "visible" : "hidden",
    transition: "all 0.4s ease",
    pointerEvents: shouldShow ? "auto" : "none",
    boxShadow:
      showPulse && shouldShow
        ? isDark
          ? "0 0 28px rgba(245, 158, 11, 0.6)"
          : "0 0 28px rgba(244, 197, 66, 0.6)"
        : "none",
    animation: showPulse && shouldShow ? "elevatorPulse 0.9s ease-in-out infinite" : "none",
  });

  return (
    <>
      {!isTransitioning && (
        <div
          style={{
            position: "absolute",
            bottom,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 95,
            display: "flex",
            flexDirection: "row",
            gap: "0",
            alignItems: "center",
            justifyContent: "center",
            width: size,
            height: size,
          }}
        >
          {/* Down Button - Mobile */}
          <button
            onClick={handlePrevClick}
            disabled={pisoActual === 1}
            style={getButtonStyle(pisoActual === 1, pisoActual !== 1)}
            onMouseEnter={(e) => {
              if (pisoActual !== 1) {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "scale(1.12)";
              }
            }}
            onMouseLeave={(e) => {
              if (pisoActual !== 1) {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "scale(1)";
              }
            }}
            title="Bajar a Piso 1"
          >
            <IconStairsDown
              size={iconSize}
              stroke={2}
              color={isDark ? "#1a1a1a" : "#ffffff"}
              style={{
                animation: showPulse && pisoActual !== 1 ? "elevatorArrow 0.9s ease-in-out infinite" : "none",
              }}
            />
          </button>

          {/* Up Button - Mobile */}
          <button
            onClick={handleNextClick}
            disabled={pisoActual === 2}
            style={getButtonStyle(pisoActual === 2, pisoActual !== 2)}
            onMouseEnter={(e) => {
              if (pisoActual !== 2) {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "scale(1.12)";
              }
            }}
            onMouseLeave={(e) => {
              if (pisoActual !== 2) {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "scale(1)";
              }
            }}
            title="Subir a Piso 2"
          >
            <IconStairsUp
              size={iconSize}
              stroke={2}
              color={isDark ? "#1a1a1a" : "#ffffff"}
              style={{
                animation: showPulse && pisoActual !== 2 ? "elevatorArrow 0.9s ease-in-out infinite" : "none",
              }}
            />
          </button>
        </div>
      )}
    </>
  );
};

export default MobileFloorButtons;
