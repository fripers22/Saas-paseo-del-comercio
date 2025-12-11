'use client';

import { useNavigate, useLocation } from '../../../../lib/navigation';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';
import PlazaGrid from '../components/PlazaGrid';
import React, { useState, useEffect } from 'react';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';
import { plazasData } from '../data/plazaButtons';
// CSS importado en _app.jsx

console.log('🟢 [HomePage] Componente cargado');

// 🖼️ Hook para precargar imágenes críticas de HomePage
const useImagePreloader = () => {
  useEffect(() => {
    // Solo ejecutar en el cliente (Next.js SSR protection)
    if (typeof window === 'undefined') return;
    
    const preloadImages = () => {
      const isMobile = window.innerWidth <= 768;
      const imageUrl = isMobile 
        ? '/assets/ImagesBackgroundHome/fachadamobile.avif'
        : '/assets/ImagesBackgroundHome/fachada.avif';
      
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = imageUrl;
      link.type = 'image/avif';
      link.fetchPriority = 'high';
      document.head.appendChild(link);
    };

    preloadImages();
    window.addEventListener('resize', preloadImages);
    return () => window.removeEventListener('resize', preloadImages);
  }, []);
};

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const skipIntro = location.state?.skipIntro || false;
  const { showNext, onIntroComplete } = useHomeViewModel(skipIntro);

  // Precargar imágenes
  useImagePreloader();

  const [welcomeOpen, setWelcomeOpen] = useState(false);

  // Preparar datos de plazas con handlers onClick
  const plazasWithHandlers = plazasData.map((plaza) => ({
    ...plaza,
    onClick: () => navigate(plaza.path),
  }));

  // Mostrar modal de bienvenida solo si es la primera vez
  useEffect(() => {
    // Solo ejecutar en el cliente (Next.js SSR protection)
    if (typeof sessionStorage === 'undefined') return;
    
    const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome') === 'true';
    if (showNext && !hasSeenWelcome && !skipIntro) {
      setWelcomeOpen(true);
    } else {
      setWelcomeOpen(false);
    }
  }, [showNext, skipIntro]);

  if (showNext) {
    return (
      <div>
        {/* Header global */}
        <Header />
        
        <FacadeFullScreen
          key="interior"
          mobileImage="/assets/ImagesBackgroundHome/interior-mobile.avif"
          desktopImage="/assets/ImagesBackgroundHome/interior.avif"
          zoomOnLoad={false}
          showReferencePoints={false}
          showRipple={false}
          imgLoading="lazy"
          imgFetchPriority="low"
        >
          {/* Grid de plazas - mismo para desktop y mobile */}
          <PlazaGrid plazas={plazasWithHandlers} />
        </FacadeFullScreen>

        {/* Modal de bienvenida */}
        <WelcomeSplashModal 
          open={welcomeOpen} 
          onClose={() => {
            setWelcomeOpen(false);
            sessionStorage.setItem('hasSeenWelcome', 'true');
          }} 
        />
      </div>
    );
  }

  return (
    <div>
      <FacadeFullScreen
        key="intro"
        mobileImage="/assets/ImagesBackgroundHome/fachadamobile.avif"
        desktopImage="/assets/ImagesBackgroundHome/fachada.avif"
        onIntroComplete={onIntroComplete}
      />
    </div>
  );
};

export default HomePage;
