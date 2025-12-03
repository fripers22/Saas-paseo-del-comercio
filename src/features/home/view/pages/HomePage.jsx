import { useNavigate } from 'react-router-dom';
import FacadeFullScreen from '../components/FacadeFullScreenHome/FacadeFullScreen';
import AttentionButtonWithPopover from '../components/ButtonsHome/ButtonHomeSquareTechnology';
import AttentionButtonSolo from '../components/ButtonsHome/ButtonHomeSquareMeals';
import SearchBar from '../components/SearchHome/SearchBar';
import { useHomeViewModel } from '../../viewmodel/useHomeViewModel';

const HomePage = () => {
  const navigate = useNavigate();
  const { 
    showNext, 
    onIntroComplete, 
    onSearch,
  } = useHomeViewModel();

  // Navegar a categoría de comida
  const handleFoodClick = () => {
    navigate('/category/food');
  };

  // Navegar a categoría de tecnología  
  const handleTechnologyClick = () => {
    navigate('/category/technology');
  };

  if (showNext) {
    return (
      <div>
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
          <AttentionButtonWithPopover
            label=""
            position="bottom-center"
            placement="right"
            onClick={handleFoodClick}
          />
          <AttentionButtonSolo
            label=""
            position="bottom-left"
            onClick={handleTechnologyClick}
          />
        </FacadeFullScreen>
        <SearchBar
          suggestions={["Pizza margarita", "Empanadas", "Plaza Mayor", "$20.000"]}
          onSearch={onSearch}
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
