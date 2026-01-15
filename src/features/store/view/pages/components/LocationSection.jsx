import { IconMapPin, IconSearch } from '@tabler/icons-react';
import styles from './LocationSection.module.css';

export const LocationSection = ({
  storeData,
  addressInput,
  setAddressInput,
  toggleLocation,
  searchLocation
}) => {
  return (
    <div className={styles["location-section"]}>
      <div className={styles["location-header"]}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <IconMapPin size={20} />
          donde estamos?
        </h3>
        <div 
          className={styles["location-toggle"]}
          onClick={toggleLocation}
        >
          <span>Mostrar ubicación</span>
          <div className={`${styles["toggle-switch"]} ${storeData.location.enabled ? styles["active"] : ''}`}>
            <div className={styles["toggle-slider"]}></div>
          </div>
        </div>
      </div>
      
      {storeData.location.enabled && (
        <>
          <div className={styles["map-search-container"]}>
            <div className={styles["address-search"]}>
              <input
                type="text"
                value={addressInput}
                onChange={(e) => setAddressInput(e.target.value)}
                placeholder="Ej: Calle Principal 123, Ciudad, País"
                onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
              />
              <button 
                type="button" 
                className={styles["btn-search-location"]}
                onClick={searchLocation}
              >
                <IconSearch size={16} style={{ marginRight: '8px' }} />
                Buscar
              </button>
            </div>
            <small className={styles["form-help"]}>Ingresa tu dirección para mostrar en el mapa</small>
          </div>
          
          {storeData.location.address && (
            <div className={styles["map-container"]}>
              <iframe
                width="100%"
                height="300"
                style={{ border: 0, borderRadius: '10px' }}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(storeData.location.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                title="Ubicación de la tienda"
              >
              </iframe>
              <small className={styles["map-credit"]}>
                Mapa proporcionado por <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">Google Maps</a>
              </small>
            </div>
          )}
        </>
      )}
    </div>
  );
};