import { useNavigate } from '../../../../../lib/navigation';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import { buildImageUrl } from '@/shared/utils/imageTransform';
// CSS importado en _app.jsx

export function StoreCard({ store, isSelected, onClick, categoryType = 'technology' }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/store/${store.id}?category=${categoryType}`);
  };

  return (
    <article 
      className={`store-card ${isSelected ? 'store-card--selected' : ''}`}
      onClick={handleClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          handleClick();
        }
      }}
      title="Clic para ver la tienda"
    >
      {/* Fachada de tienda estilo centro comercial */}
      <div className="store-facade">
        {/* Parte superior - Banner/Logo */}
        <div className="store-banner-area">
          {store.banner ? (
            <img src={buildImageUrl(store.banner, 'mdlarge')} alt={`Banner de ${store.name}`} className="store-banner-img" />
          ) : store.image || store.logo ? (
            <img src={selectBestImageUrl(store.image || store.logo, 'mdlarge')} alt={`Logo de ${store.name}`} className="store-logo-img" />
          ) : (
            <div className="store-banner-placeholder">
              <span className="store-name-placeholder">{store.name}</span>
            </div>
          )}
        </div>
        
        {/* Parte inferior - Vitrina/Cristal */}
        <div className="store-window">
          <div className="store-window-frame">
            <div className="store-window-glass">
              <div className="store-window-reflection"></div>
            </div>
            <div className="store-window-door">
              <div className="door-handle"></div>
            </div>
            <div className="store-window-glass">
              <div className="store-window-reflection"></div>
            </div>
          </div>
          {/* Luces del techo */}
          <div className="store-lights">
            <span className="light"></span>
            <span className="light"></span>
            <span className="light"></span>
          </div>
        </div>
        
        {/* Nombre de la tienda */}
        <div className="store-name-bar">
          <span className="store-name">{store.name}</span>
        </div>
      </div>
      
      {/* Indicador de selección */}
      {isSelected && <div className="store-selected-indicator"></div>}
    </article>
  );
}

export default StoreCard;
