/**
 * Helper para obtener background image basado en dispositivo
 */
export const getBackgroundImageForDevice = (isMobile) => {
  if (isMobile) {
    return "/assets/ImagesBackgroundHome/interior-mobile.avif";
  } else {
    return "/assets/ImagesBackgroundHome/interior.avif";
  }
};

/**
 * Helper para precargar imagen
 */
export const preloadImage = (imageSrc) => {
  if (!imageSrc) return;
  const img = new Image();
  img.src = imageSrc;
};
