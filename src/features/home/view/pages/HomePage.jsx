import { useNavigate, useLocation } from 'react-router-dom';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';
import PlazaMarker from '../components/ButtonsHome/PlazaMarker';
import React, { useState, useCallback, useEffect } from 'react';
import MobileCycleButton from '../components/ButtonsHome/MobileCycleButton';
import MobileBottomDock from '../components/MobileBottomDock';
import FloatingPlanosButton from '../components/ButtonsHome/FloatingPlanosButton';
import PlanosModal from '../components/ButtonsHome/PlanosModal';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';
import './HomePage.css';

// 🖼️ Hook para precargar imágenes críticas de HomePage
const useImagePreloader = () => {
  useEffect(() => {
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

  // Viene de development
  const skipIntro = location.state?.skipIntro || false;

  // Se unificaron ambas ramas: se pasa skipIntro correctamente
  const { showNext, onIntroComplete, onSearch } = useHomeViewModel(skipIntro);

  // Precargar imágenes (feature_dashboard)
  useImagePreloader();

  // Navegar a categorías
  const handleFoodClick = () => navigate('/category/food');
  const handleTechnologyClick = () => navigate('/category/technology');
  const handleFashionClick = () => navigate('/category/fashion');
  const handleHomeClick = () => navigate('/category/home');
  const handleHealthClick = () => navigate('/category/health');
  const handleServicesClick = () => navigate('/category/services');
  const handleAutomotiveClick = () => navigate('/category/automotive');
  const handleToysClick = () => navigate('/category/toys');
  const handleProfessionalClick = () => navigate('/category/professional');

  const [planosOpen, setPlanosOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [groupIndex, setGroupIndex] = useState(0);

  // Mostrar modal de bienvenida solo si es la primera vez
  useEffect(() => {
    const hasSeenWelcome = sessionStorage.getItem('hasSeenWelcome') === 'true';
    if (showNext && !hasSeenWelcome && !skipIntro) {
      setWelcomeOpen(true);
    } else {
      setWelcomeOpen(false);
    }
  }, [showNext, skipIntro]);

  // Detectar móvil
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Marcadores móviles
  const allMobileMarkers = [
    { id: 'plaza-tecnologia', label: 'Tecnología', iconSrc: '/assets/IconsButtonsHome/computadora.avif', onClick: handleTechnologyClick },
    { id: 'plaza-comidas', label: 'Comidas', iconSrc: '/assets/IconsButtonsHome/pizza.svg', onClick: handleFoodClick },
    { id: 'plaza-ropa', label: 'Ropa', iconSrc: '/assets/IconsButtonsHome/ropa.avif', onClick: handleFoodClick },
    { id: 'plaza-Vehiculos', label: 'Vehículos', iconSrc: '/assets/IconsButtonsHome/concesionario.avif', onClick: handleFoodClick },
    { id: 'plaza-hogar', label: 'Hogar', iconSrc: '/assets/IconsButtonsHome/muebles.avif', onClick: handleFoodClick },
    { id: 'plaza-servicios', label: 'Servicios', iconSrc: '/assets/IconsButtonsHome/llave.avif', onClick: handleFoodClick },
    { id: 'plaza-belleza', label: 'Belleza', iconSrc: '/assets/IconsButtonsHome/esmalte.avif', onClick: handleFoodClick },
    { id: 'plaza-medicina', label: 'Medicina', iconSrc: '/assets/IconsButtonsHome/medicina.avif', onClick: handleFoodClick },
    { id: 'plaza-juguetes', label: 'Juguetes', iconSrc: '/assets/IconsButtonsHome/juguetes.avif', onClick: handleFoodClick },
  ];

  const GROUP_SIZE = 4;
  const groupsCount = Math.ceil(allMobileMarkers.length / GROUP_SIZE);
  const mobileVisibleMarkers = allMobileMarkers.slice(groupIndex * GROUP_SIZE, groupIndex * GROUP_SIZE + GROUP_SIZE);
  const cycleMobileGroup = () => setGroupIndex(i => (i + 1) % groupsCount);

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
          {!isMobile && (
            <>
              <PlazaMarker id="plaza-tecnologia" title="Plaza de Tecnología" storeCount={12} floorNumber={1} iconSrc="/assets/IconsButtonsHome/computadora.avif" onClick={handleTechnologyClick} wrapperStyle={{ position: 'absolute', left: '7%', top: '10%', zIndex: 24 }} placement="right" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-comidas" title="Plaza de Comidas" storeCount={15} floorNumber={1} iconSrc="/assets/IconsButtonsHome/pizza.svg" onClick={handleFoodClick} wrapperStyle={{ position: 'absolute', left: '28%', top: '48%', zIndex: 24 }} placement="left" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-ropa" title="Plaza de Moda" storeCount={20} floorNumber={1} iconSrc="/assets/IconsButtonsHome/ropa.avif" onClick={handleFashionClick} wrapperStyle={{ position: 'absolute', left: '5%', top: '54%', zIndex: 24 }} placement="right" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-Vehiculos" title="Plaza Automotriz" storeCount={8} floorNumber={2} iconSrc="/assets/IconsButtonsHome/concesionario.avif" onClick={handleAutomotiveClick} wrapperStyle={{ position: 'absolute', left: '89%', top: '54%', zIndex: 24 }} placement="left" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-hogar" title="Plaza del Hogar" storeCount={18} floorNumber={2} iconSrc="/assets/IconsButtonsHome/muebles.avif" onClick={handleHomeClick} wrapperStyle={{ position: 'absolute', left: '66%', top: '48%', zIndex: 24 }} placement="right" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-servicios" title="Plaza de Servicios" storeCount={10} floorNumber={2} iconSrc="/assets/IconsButtonsHome/llave.avif" onClick={handleServicesClick} wrapperStyle={{ position: 'absolute', left: '71%', top: '21%', zIndex: 24 }} placement="left" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-belleza" title="Plaza de Belleza" storeCount={14} floorNumber={1} iconSrc="/assets/IconsButtonsHome/esmalte.avif" onClick={handleProfessionalClick} wrapperStyle={{ position: 'absolute', left: '47%', top: '29%', zIndex: 24 }} placement="right" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-medicina" title="Plaza de Salud" storeCount={7} floorNumber={1} iconSrc="/assets/IconsButtonsHome/medicina.avif" onClick={handleHealthClick} wrapperStyle={{ position: 'absolute', left: '23%', top: '21%', zIndex: 24 }} placement="right" popoverOffset={{ x: 0, y: 46 }} />
              <PlazaMarker id="plaza-juguetes" title="Plaza de Juguetes" storeCount={9} floorNumber={2} iconSrc="/assets/IconsButtonsHome/juguetes.avif" onClick={handleToysClick} wrapperStyle={{ position: 'absolute', left: '88%', top: '10%', zIndex: 24 }} placement="left" popoverOffset={{ x: 0, y: 46 }} />
            </>
          )}
        </FacadeFullScreen>

        {/* Móviles */}
        {isMobile && (
          <>
            {mobileVisibleMarkers.map((m, idx) => {
              const pos = [
                { left: '11%', top: '31%' },
                { left: '62%', top: '31%' },
                { left: '11%', top: '62%' },
                { left: '60%', top: '62%' },
              ][idx];

              return (
                <div key={m.id} style={{ position: 'absolute', ...pos, zIndex: 24 }}>
                  <PlazaMarker id={m.id} iconSrc={m.iconSrc} onClick={m.onClick} wrapperStyle={{}} placement="right" popoverOffset={{ x: 0, y: 46 }} />
                  <div className="plaza-label-tag">{m.label}</div>
                </div>
              );
            })}

            <MobileCycleButton onClick={cycleMobileGroup} />
          </>
        )}

        {/* Dock y botones */}
        {isMobile && <MobileBottomDock onPlanosClick={() => setPlanosOpen(true)} />}
        {!isMobile && <FloatingPlanosButton onClick={() => setPlanosOpen(true)} />}

        <WelcomeSplashModal 
          open={welcomeOpen} 
          onClose={() => {
            setWelcomeOpen(false);
            sessionStorage.setItem('hasSeenWelcome', 'true');
          }} 
        />

        <PlanosModal 
          open={planosOpen} 
          onClose={() => setPlanosOpen(false)}
          plazaHandlers={{ handleFoodClick, handleTechnologyClick }}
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
