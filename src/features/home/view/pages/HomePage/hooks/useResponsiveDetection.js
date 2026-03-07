/**
 * Hook para detectar si es mobile y obtener propiedades del dispositivo
 */
import { useState, useEffect } from "react";

export const useResponsiveDetection = () => {
  const [isMobile, setIsMobile] = useState(false);
  const [isIphoneSE, setIsIphoneSE] = useState(false);
  const [deviceType, setDeviceType] = useState('large');
  const [isCompactDesktop, setIsCompactDesktop] = useState(false);
  const [is375x667, setIs375x667] = useState(false);
  const [is390x844, setIs390x844] = useState(false);
  const [is360x740, setIs360x740] = useState(false);
  const [is412x915, setIs412x915] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState("");

  useEffect(() => {
    const checkMobile = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      const mobile = width < 768;
      
      const isSpecific375x667 = (width === 375 && height === 667) || 
                                (width === 375 && height >= 666 && height <= 668);
      
      const isSpecific390x844 = (width === 390 && height === 844) ||
                                (width === 390 && height >= 843 && height <= 845);
      
      const isSpecific360x740 = (width === 360 && height === 740) ||
                                (width === 360 && height >= 739 && height <= 741);
      
      const isSpecific412x915 = (width === 412 && height === 915) ||
                                (width === 412 && height >= 914 && height <= 916);
      
      let device = null;
      if (width <= 360) {
        device = 'se';
      } else if (width <= 390) {
        device = 'se';
      } else if (width <= 414) {
        device = 'small';
      } else if (width <= 430) {
        device = 'medium';
      } else if (width < 768) {
        device = 'large';
      }
      
      const isIphoneSEVar = width <= 390;
      const compactDesktop = width >= 1024 && width <= 1280;
      setIsMobile(mobile);
      setIsIphoneSE(isIphoneSEVar);
      setDeviceType(device);
      setIsCompactDesktop(compactDesktop);
      setIs375x667(isSpecific375x667);
      setIs390x844(isSpecific390x844);
      setIs360x740(isSpecific360x740);
      setIs412x915(isSpecific412x915);

      if (mobile) {
        setBackgroundImage("/assets/ImagesBackgroundHome/interior-mobile.avif");
      } else {
        setBackgroundImage("/assets/ImagesBackgroundHome/interior.avif");
      }
    };

    if (typeof window === "undefined") return;
    checkMobile();
    window.addEventListener("resize", checkMobile);

    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  return {
    isMobile,
    isIphoneSE,
    deviceType,
    isCompactDesktop,
    is375x667,
    is390x844,
    is360x740,
    is412x915,
    backgroundImage,
  };
};
