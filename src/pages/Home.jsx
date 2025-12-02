import { useState } from 'react';
import FacadeFullScreen from '../components/FacadeFullScreen';
import AttentionButtonWithPopover from '../components/AttentionButtonWithPopover';
import SearchBar from "../components/SearchBar";

const Home = () => {
  const [showNext, setShowNext] = useState(false);

  if (showNext) {
    // Segunda vista: mostrar la imagen interior.webp a pantalla completa, sin puntos ni ripple
    return (
      <div>
        <FacadeFullScreen
          key="interior"
          mobileImage="/assets/interior.avif"
          desktopImage="/assets/interior.avif"
          zoomOnLoad={false}
          showReferencePoints={false}
          showRipple={false}
          imgLoading="lazy"
          imgFetchPriority="low"
        >
          <AttentionButtonWithPopover
            label=""
            position="bottom-center"
            placement="right"
            onClick={() => {
              // TODO: navegación o modal de menú
              console.log('Click en botón de comida');
            }}
          />
        </FacadeFullScreen>
        {/* Barra de búsqueda centrada en la segunda vista */}
        <SearchBar suggestions={["Pizza margarita", "Empanadas", "Plaza Mayor", "$20.000"]} onSearch={(q) => console.log("search:", q)} />
      </div>
    );
  }

  return (
    <div>
      <FacadeFullScreen
        key="intro"
        mobileImage="/assets/fachadamobile.avif"
        desktopImage="/assets/fachada.avif"
        debugVariant={false}
        onIntroComplete={() => setShowNext(true)}
      />
      {/* Sin SearchBar en la primera vista */}
    </div>
  );
};

export default Home;
