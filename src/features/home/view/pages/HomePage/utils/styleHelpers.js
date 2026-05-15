/**
 * Style helpers para HomePage
 * Genera objetos de estilos dinámicos basados en propiedades del dispositivo y tema
 */

/**
 * Estilo del contenedor principal
 */
export const getContainerStyle = (isDark) => ({
  width: "100vw",
  maxWidth: "100vw",
  height: "100vh",
  position: "relative",
  overflow: "visible",
  backgroundColor: "transparent", // BackgroundImage maneja el fondo ahora
  display: "flex",
  flexDirection: "column",
  left: 0,
  right: 0,
});

/**
 * Estilo del fondo con imagen o gradiente
 */
export const getBackgroundStyle = (isDark, backgroundImage) => ({
  position: "absolute",
  top: 0,
  left: 0,
  width: "100%",
  height: "100%",
  backgroundImage: backgroundImage ? `url('${backgroundImage}')` : "none",
  backgroundColor: isDark
    ? "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)"
    : "linear-gradient(135deg, #ffffff 0%, #f5f5f5 100%)",
  backgroundSize: "cover",
  backgroundPosition: "center",
  backgroundRepeat: "no-repeat",
  backgroundAttachment: "fixed",
  zIndex: 1,
});

/**
 * Estilo del contenedor de contenido
 */
export const getContentStyle = (isMobile) => ({
  position: "relative",
  zIndex: 2,
  width: "100%",
  maxWidth: "100vw",
  flex: 1,
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "flex-start",
  paddingTop: isMobile ? "clamp(12px, 2vh, 24px)" : "0px",
  boxSizing: "border-box",
  overflow: "visible",
});

/**
 * Estilo del indicador de ascensor (elevator container)
 */
export const getElevatorContainerStyle = (
  isMobile,
  isIphoneSE,
  isDark,
  isCompactDesktop,
  showElevator
) => {
  if (isMobile) {
    if (isIphoneSE) {
      return {
        position: "absolute",
        bottom: "60px",
        left: "50%",
        transform: "translateX(-50%)",
        right: "auto",
        zIndex: 90,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "2px",
        padding: "8px 8px",
        borderRadius: "8px",
        background: "transparent",
        border: "none",
        backdropFilter: "none",
        boxShadow: "none",
        opacity: showElevator ? 0 : 1,
        visibility: showElevator ? "hidden" : "visible",
        transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        minWidth: "60px",
        pointerEvents: showElevator ? "auto" : "none",
      };
    }
    return {
      position: "absolute",
      bottom: "60px",
      left: "50%",
      transform: "translateX(-50%)",
      right: "auto",
      zIndex: 90,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "2px",
      padding: "8px 10px",
      borderRadius: "10px",
      background: "transparent",
      border: "none",
      backdropFilter: "none",
      boxShadow: "none",
      opacity: showElevator ? 0 : 1,
      visibility: showElevator ? "hidden" : "visible",
      transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
      minWidth: "70px",
      pointerEvents: showElevator ? "auto" : "none",
    };
  }

  const isFullHD =
    typeof window !== "undefined" &&
    window.innerWidth === 1920 &&
    window.innerHeight === 1080;

  return {
    position: "absolute",
    left: "0px",
    top: "50%",
    transform: isFullHD ? "translateY(-50%) scale(1.4)" : "translateY(-50%)",
    zIndex: 260,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: isCompactDesktop ? "8px" : "14px",
    padding: isCompactDesktop ? "12px 14px" : "18px 22px",
    borderRadius: isCompactDesktop ? "12px" : "16px",
    background: isDark
      ? "linear-gradient(180deg, rgba(20, 20, 20, 0.75) 0%, rgba(10, 10, 10, 0.85) 100%)"
      : "linear-gradient(180deg, rgba(255, 255, 255, 0.85) 0%, rgba(240, 240, 240, 0.95) 100%)",
    border: isDark
      ? "1px solid rgba(244, 197, 66, 0.55)"
      : "1px solid rgba(244, 197, 66, 0.35)",
    backdropFilter: "blur(10px)",
    WebkitBackdropFilter: "blur(10px)",
    boxShadow: isDark
      ? "0 18px 40px rgba(0, 0, 0, 0.35)"
      : "0 18px 40px rgba(0, 0, 0, 0.12)",
    opacity: 1,
    visibility: "visible",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    minWidth: isCompactDesktop ? "70px" : "90px",
    pointerEvents: "auto",
  };
};

/**
 * Estilo del contenedor de botones (arrows/stairs)
 */
export const getButtonsContainerStyle = (isMobile) => {
  if (isMobile) {
    return {
      position: "absolute",
      bottom: "calc(20px + 52px + 16px)",
      left: "50%",
      transform: "translateX(-50%)",
      zIndex: 100,
      display: "flex",
      flexDirection: "column",
      gap: "16px",
      alignItems: "center",
      justifyContent: "center",
    };
  }
  return {
    position: "absolute",
    top: "calc(50% + 310px)",
    left: 0,
    right: 0,
    zIndex: 100,
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    pointerEvents: "none",
  };
};

/**
 * Estilo de botón de flecha/escaleras
 */
export const getArrowButtonStyle = (isDisabled, isMobileLayout, position) => {
  const baseStyle = {
    background: "none",
    border: "none",
    cursor: isDisabled ? "not-allowed" : "pointer",
    width: isMobileLayout ? "80px" : "100px",
    height: isMobileLayout ? "80px" : "100px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    opacity: isDisabled ? 0.4 : 0.8,
    transition: "opacity 0.3s ease",
    pointerEvents: isDisabled ? "none" : "auto",
  };

  if (!isMobileLayout) {
    return {
      ...baseStyle,
      position: "absolute",
      [position === "left" ? "left" : "right"]: "450px",
      transform: "translateY(-50%)",
    };
  }

  return baseStyle;
};

/**
 * Estilo del overlay del ascensor
 */
export const getElevatorOverlayStyle = (showElevator, isMobile) => ({
  position: "absolute",
  inset: 0,
  zIndex: 120,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "rgba(0, 0, 0, 0.35)",
  backdropFilter: "blur(10px)",
  WebkitBackdropFilter: "blur(10px)",
  opacity: showElevator && isMobile ? 1 : 0,
  visibility: showElevator && isMobile ? "visible" : "hidden",
  transition: "opacity 0.25s ease, visibility 0.25s ease",
  pointerEvents: showElevator && isMobile ? "auto" : "none",
});

/**
 * Estilo de la tarjeta del overlay del ascensor
 */
export const getElevatorOverlayCardStyle = (isDark, isIphoneSE, showElevator, isMobile) => ({
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  justifyContent: "center",
  gap: "14px",
  padding: isIphoneSE ? "14px 16px" : "18px 22px",
  borderRadius: "16px",
  background: isDark
    ? "linear-gradient(180deg, rgba(20, 20, 20, 0.75) 0%, rgba(10, 10, 10, 0.85) 100%)"
    : "linear-gradient(180deg, rgba(245, 245, 245, 0.95) 0%, rgba(235, 235, 235, 0.98) 100%)",
  border: isDark
    ? "1px solid rgba(245, 158, 11, 0.55)"
    : "1px solid rgba(244, 197, 66, 0.35)",
  boxShadow: isDark
    ? "0 18px 40px rgba(0, 0, 0, 0.35)"
    : "0 18px 40px rgba(0, 0, 0, 0.1)",
  transform: showElevator && isMobile ? "scale(1)" : "scale(0)",
  transition: isMobile ? "none" : "transform 0.25s ease",
});

/**
 * Estilo de botón en el overlay del ascensor
 */
export const getElevatorOverlayButtonStyle = (isActive, isDark, isIphoneSE, isMobile) => ({
  width: isIphoneSE ? "64px" : "76px",
  height: isIphoneSE ? "64px" : "76px",
  borderRadius: "10px",
  backgroundColor: isActive
    ? isDark
      ? "#fbbf24"
      : "#f4c542"
    : isDark
    ? "#b8860b"
    : "#B8941F",
  border: isActive
    ? "2px solid rgba(255, 255, 255, 0.25)"
    : "2px solid rgba(255, 255, 255, 0.08)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontSize: isIphoneSE ? "22px" : "26px",
  fontWeight: "700",
  fontFamily: "'OptimaLocal', 'Optima', 'Times New Roman', serif",
  color: isActive ? "#000000" : "#2b2b2b",
  opacity: isActive ? 1 : 0.6,
  boxShadow: isMobile
    ? "none"
    : isActive
    ? "0 6px 16px rgba(0, 0, 0, 0.35), inset 0 1px 2px rgba(255, 255, 255, 0.6)"
    : "0 2px 8px rgba(0, 0, 0, 0.2)",
  background: isActive
    ? isDark
      ? "linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)"
      : "linear-gradient(135deg, #f4c542 0%, #e5b939 100%)"
    : isDark
    ? "linear-gradient(135deg, #b8860b 0%, #9a7210 100%)"
    : "linear-gradient(135deg, #b8941f 0%, #9f7f1b 100%)",
});
