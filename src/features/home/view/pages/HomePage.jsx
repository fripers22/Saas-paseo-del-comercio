import { useNavigate } from 'react-router-dom';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import SearchBar from '../components/SearchHome/SearchBar';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';
import PlazaMarker from '../components/ButtonsHome/PlazaMarker';
import React, { useState, useCallback, useEffect } from 'react';
import MobileCycleButton from '../components/ButtonsHome/MobileCycleButton';
import MobileBottomDock from '../components/MobileBottomDock';
import SearchResultsModal from '../components/SearchHome/SearchResultsModal';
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
  const { showNext, onIntroComplete, onSearch } = useHomeViewModel();
  
  // 🖼️ Precargar imágenes críticas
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

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState({ products: [], stores: [], plazas: [] });
  const [planosOpen, setPlanosOpen] = useState(false);
  const [welcomeOpen, setWelcomeOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [groupIndex, setGroupIndex] = useState(0);

  // Mostrar modal de bienvenida
  useEffect(() => {
    if (showNext) {
      setWelcomeOpen(true);
    } else {
      setWelcomeOpen(false);
    }
  }, [showNext]);

  const buildMockResults = useCallback((q) => {
    const qCap = q.trim() || "todo";
    return {
      products: [
        { name: `Laptop ${qCap} Pro 15"`, price: "$4.200.000", store: "TechWorld" },
        { name: `Auriculares ${qCap} Noise Cancel`, price: "$320.000", store: "AudioMax" },
        { name: `Mouse ${qCap} Inalámbrico`, price: "$95.000", store: "Click&Go" },
      ],
      stores: [
        { name: `Tienda ${qCap} Center`, floor: 2, category: "Tecnología" },
        { name: `Moda ${qCap} Outlet`, floor: 1, category: "Ropa" },
        { name: `Delicias ${qCap}`, floor: 3, category: "Comidas" },
      ],
      plazas: [
        { name: `Plaza de Tecnología`, storeCount: 12, floor: 3 },
        { name: `Plaza de Comidas`, storeCount: 18, floor: 2 },
        { name: `Plaza de Hogar`, storeCount: 10, floor: 2 },
      ],
    };
  }, []);

  const handleSearch = useCallback((q) => {
    setSearchQuery(q);
    setSearchResults(buildMockResults(q));
    setSearchOpen(true);
    if (typeof onSearch === 'function') {
      onSearch(q);
    }
  }, [buildMockResults, onSearch]);

  // Detectar móvil por breakpoint
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Definir los botones/plazas como en escritorio, pero para móviles los presentamos en grupos de 4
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
          {/* Plaza de tecnología */}
          <PlazaMarker
            id="plaza-tecnologia"
            label=""
            iconSrc="/assets/IconsButtonsHome/computadora.avif"
            onClick={handleTechnologyClick}
            wrapperStyle={{ position: 'absolute', left: '3%', top: '5%', zIndex: 24 }}
            title="Plaza de tecnología"
            storeCount={12}
            floorNumber={3}
            placement="right"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de comidas */}
          <PlazaMarker
            id="plaza-comidas"
            label=""
            iconSrc="/assets/IconsButtonsHome/pizza.svg"
            onClick={handleFoodClick}
            wrapperStyle={{ position: 'absolute', left: '28%', top: '48%', zIndex: 24 }}
            title="Plaza de comidas"
            storeCount={18}
            floorNumber={2}
            placement="left"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de ropa */}
          <PlazaMarker
            id="plaza-ropa"
            label=""
            iconSrc="/assets/IconsButtonsHome/ropa.avif"
            onClick={handleFashionClick}
            wrapperStyle={{ position: 'absolute', left: '5%', top: '54%', zIndex: 24 }}
            title="Plaza de ropa"
            storeCount={18}
            floorNumber={2}
            placement="right"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de vehículos */}
          <PlazaMarker
            id="plaza-Vehiculos"
            label=""
            iconSrc="/assets/IconsButtonsHome/concesionario.avif"
            onClick={handleAutomotiveClick}
            wrapperStyle={{ position: 'absolute', left: '89%', top: '54%', zIndex: 24 }}
            title="Vehículos"
            storeCount={18}
            floorNumber={2}
            placement="left"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de hogar */}
          <PlazaMarker
            id="plaza-hogar"
            label=""
            iconSrc="/assets/IconsButtonsHome/muebles.avif"
            onClick={handleHomeClick}
            wrapperStyle={{ position: 'absolute', left: '66%', top: '48%', zIndex: 24 }}
            title="Plaza de hogar"
            storeCount={18}
            floorNumber={2}
            placement="right"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de servicios */}
          <PlazaMarker
            id="plaza-servicios"
            label=""
            iconSrc="/assets/IconsButtonsHome/llave.avif"
            onClick={handleServicesClick}
            wrapperStyle={{ position: 'absolute', left: '71%', top: '21%', zIndex: 24 }}
            title="Plaza de servicios"
            storeCount={18}
            floorNumber={3}
            placement="left"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de belleza */}
          <PlazaMarker
            id="plaza-belleza"
            label=""
            iconSrc="/assets/IconsButtonsHome/esmalte.avif"
            onClick={handleProfessionalClick}
            wrapperStyle={{ position: 'absolute', left: '47%', top: '29%', zIndex: 24 }}
            title="Plaza de belleza"
            storeCount={18}
            floorNumber={3}
            placement="right"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de medicina */}
          <PlazaMarker
            id="plaza-medicina"
            label=""
            iconSrc="/assets/IconsButtonsHome/medicina.avif"
            onClick={handleHealthClick}
            wrapperStyle={{ position: 'absolute', left: '23%', top: '21%', zIndex: 24 }}
            title="Plaza de medicina"
            storeCount={18}
            floorNumber={3}
            placement="right"
            popoverOffset={{ x: 0, y: 46 }}
          />

          {/* Plaza de juguetes */}
          <PlazaMarker
            id="plaza-juguetes"
            label=""
            iconSrc="/assets/IconsButtonsHome/juguetes.avif"
            onClick={handleToysClick}
            wrapperStyle={{ position: 'absolute', left: '91%', top: '6%', zIndex: 24 }}
            title="Plaza de juguetes"
            storeCount={18}
            floorNumber={3}
            placement="left"
            popoverOffset={{ x: 0, y: 46 }}
          />
            </>
          )}

        </FacadeFullScreen>
        {/* En móviles: mostrar 4 PlazaMarker en posiciones fijas y botón lateral para ciclar */}
        {isMobile && (
          <>
            {/* Posiciones fijas para grid 2x2 en la parte baja */}
            {mobileVisibleMarkers.map((m, idx) => {
              const buttonPositions = [
                { left: '11%', top: '31%' },
                { left: '62%', top: '31%' },
                { left: '11%', top: '62%' },
                { left: '60%', top: '62%' },
              ];
              const buttonPos = buttonPositions[idx] || buttonPositions[0];
              return (
                <div 
                  key={m.id}
                  className="mobile-plaza-button-group"
                  style={{ position: 'absolute', ...buttonPos, zIndex: 24 }}
                >
                  <PlazaMarker
                    id={m.id}
                    label=""
                    iconSrc={m.iconSrc}
                    onClick={m.onClick}
                    wrapperStyle={{}}
                    wrapperClassName="mobile-plaza-marker"
                    title={m.label}
                    storeCount={undefined}
                    floorNumber={undefined}
                    placement="right"
                    popoverOffset={{ x: 0, y: 46 }}
                  />
                  <div className="plaza-label-tag">{m.label}</div>
                </div>
              );
            })}

            {/* Botón lateral para cambiar de grupo */}
            <MobileCycleButton onClick={cycleMobileGroup} />
          </>
        )}

        {/* Dock inferior semicircular solo en móviles */}
        {isMobile && (
          <MobileBottomDock
            onSearchClick={() => setSearchOpen(true)}
            onPlanosClick={() => setPlanosOpen(true)}
          />
        )}

        {/* SearchBar y FloatingPlanosButton para escritorio */}
        <SearchBar onSearch={handleSearch} />
        <FloatingPlanosButton onClick={() => setPlanosOpen(true)} />

        <SearchResultsModal
          open={searchOpen}
          query={searchQuery}
          results={searchResults}
          onClose={() => setSearchOpen(false)}
          onSearchSubmit={(nextQ) => handleSearch(nextQ)}
        />

        <WelcomeSplashModal open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />
        <PlanosModal 
          open={planosOpen} 
          onClose={() => setPlanosOpen(false)}
          plazaHandlers={{
            handleFoodClick,
            handleTechnologyClick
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
        debugVariant={false}
        onIntroComplete={onIntroComplete}
      />
    </div>
  );
};

export default HomePage;

