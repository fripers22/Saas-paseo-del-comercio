import { useNavigate } from 'react-router-dom';
import Header from '../../../../shared/components/Header';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import SearchBar from '../components/SearchHome/SearchBar';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';
import PlazaMarker from '../components/ButtonsHome/PlazaMarker';
import React, { useState, useCallback, useEffect } from 'react';
import SearchResultsModal from '../components/SearchHome/SearchResultsModal';
import FloatingPlanosButton from '../components/ButtonsHome/FloatingPlanosButton';
import PlanosModal from '../components/ButtonsHome/PlanosModal';
import WelcomeSplashModal from '../components/ModalsHome/WelcomeSplashModal';

const HomePage = () => {
  const navigate = useNavigate();
  const { showNext, onIntroComplete, onSearch } = useHomeViewModel();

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

  if (showNext) {
    return (
      <div>
        {/* Header global */}
        <Header />
        
        <FacadeFullScreen
          key="interior"
          mobileImage="/assets/ImagesBackgroundHome/interior.avif"
          desktopImage="/assets/ImagesBackgroundHome/interior.avif"
          zoomOnLoad={false}
          showReferencePoints={false}
          showRipple={false}
          imgLoading="lazy"
          imgFetchPriority="low"
        >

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

        </FacadeFullScreen>

        <SearchBar onSearch={handleSearch} />

        <SearchResultsModal
          open={searchOpen}
          query={searchQuery}
          results={searchResults}
          onClose={() => setSearchOpen(false)}
          onSearchSubmit={(nextQ) => handleSearch(nextQ)}
        />

        <WelcomeSplashModal open={welcomeOpen} onClose={() => setWelcomeOpen(false)} />

        <FloatingPlanosButton onClick={() => setPlanosOpen(true)} />
        <PlanosModal open={planosOpen} onClose={() => setPlanosOpen(false)} />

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

