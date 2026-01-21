'use client';

/**
 * HomePage Component - Vista Principal
 * 
 * DATOS CENTRALIZADOS: Este componente consulta las categorías/plazas
 * desde shared/data/categories.js (CATEGORIES_ARRAY)
 * 
 * Beneficios:
 * - Un solo punto de verdad para datos de categorías
 * - Preparado para conexión con BD (cambiar solo shared/data/categories.js)
 * - Consistencia con CategoryPage y otras vistas
 * 
 * Nota: Los iconos de assets se gestionan en shared/data/categoryIcons.js
 */

import { useNavigate, useLocation } from '../../../../lib/navigation';
import Header from '../../../../shared/components/Header';
import { HeaderThemeProvider } from '../../../../shared/context/HeaderThemeContext';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';
import PlazaGrid from '../components/PlazaGrid';
import React, { useState, useEffect } from 'react';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';
import { usePlazoletas } from '../../../../shared/context/PlazoletasContext';
import { mapCategoriesToPlazas } from '../../../../shared/data/Plazoletas/categoryIcons';
// CSS importado en _app.jsx

const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const skipIntro = location.state?.skipIntro || false;
  const { showNext, onIntroComplete } = useHomeViewModel(skipIntro);

  const [welcomeOpen, setWelcomeOpen] = useState(false);
  
  // Usar context en lugar de fetch directo
  const { plazoletas, isLoading: isLoadingPlazas, refetch, hasLoaded } = usePlazoletas();
  
  // ✅ Cargar plazoletas solo cuando se necesitan (HomePage)
  useEffect(() => {
    if (!hasLoaded) {
      refetch();
    }
  }, [hasLoaded, refetch]);

  // Preparar datos de plazas con handlers usando datos del context
  const plazasWithHandlers = mapCategoriesToPlazas(plazoletas, navigate);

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
        {/* Header global con su propio tema independiente */}
        <HeaderThemeProvider>
          <Header />
        </HeaderThemeProvider>
        
        <FacadeFullScreen
          key="interior"
          mobileImage="/assets/ImagesBackgroundHome/interior-mobile.avif"
          desktopImage="/assets/ImagesBackgroundHome/interior.avif"
          zoomOnLoad={false}
          showReferencePoints={false}
          showRipple={false}
          imgLoading="eager"
          imgFetchPriority="high"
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
        imgLoading="eager"
        imgFetchPriority="high"
      />
    </div>
  );
};

export default HomePage;
