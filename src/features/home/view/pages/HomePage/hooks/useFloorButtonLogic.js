import { useCallback } from "react";

/**
 * useFloorButtonLogic Hook
 * 
 * Encapsula la lógica compartida de los botones de piso:
 * - Manejo de estilos condicionales
 * - onClick handlers
 * - Estados de disabled
 * - Efectos de hover/active
 * 
 * Elimina duplicación de código entre DesktopElevatorIndicator y MobileFloorButtons
 */
const useFloorButtonLogic = (pisoActual, startElevatorTransition, isDark, isCompactDesktop) => {
  const getFloorButtonStyles = useCallback(
    (floorNum) => {
      const buttonSize = isCompactDesktop ? "48px" : "60px";
      const buttonFontSize = isCompactDesktop ? "18px" : "22px";
      const isActive = pisoActual === floorNum;

      return {
        width: buttonSize,
        height: buttonSize,
        borderRadius: "6px",
        backgroundColor: isActive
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
        color: isActive ? "#000000" : "#2b2b2b",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        cursor: isActive ? "not-allowed" : "pointer",
        pointerEvents: isActive ? "none" : "auto",
        opacity: isActive ? 1 : 0.6,
        boxShadow: isActive
          ? "0 4px 12px rgba(0, 0, 0, 0.3), inset 0 1px 2px rgba(255, 255, 255, 0.6)"
          : "0 2px 6px rgba(0, 0, 0, 0.2)",
        position: "relative",
        background: isActive
          ? isDark
            ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
            : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)"
          : isDark
          ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)"
          : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)",
      };
    },
    [pisoActual, isDark, isCompactDesktop]
  );

  const getFloorButtonProps = useCallback(
    (floorNum) => ({
      onClick: () => {
        if (pisoActual !== floorNum) {
          startElevatorTransition(floorNum, floorNum === 2 ? "up" : "down");
        }
      },
      onMouseEnter: (e) => {
        if (pisoActual !== floorNum) {
          e.currentTarget.style.transform = "scale(1.08)";
        }
      },
      onMouseLeave: (e) => {
        if (pisoActual !== floorNum) {
          e.currentTarget.style.transform = "scale(1)";
        }
      },
      title: `Piso ${floorNum}`,
      disabled: pisoActual === floorNum,
    }),
    [pisoActual, startElevatorTransition]
  );

  const isButtonDisabled = useCallback(
    (floorNum) => pisoActual === floorNum,
    [pisoActual]
  );

  return {
    getFloorButtonStyles,
    getFloorButtonProps,
    isButtonDisabled,
  };
};

export default useFloorButtonLogic;
