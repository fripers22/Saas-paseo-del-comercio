import { IconMapPin, IconSearch } from '@tabler/icons-react';
import styles from './LocationSection.module.css';

export const LocationSection = ({
  flat = false,
  unified = false,
  storeData,
  addressInput,
  setAddressInput,
  toggleLocation,
  searchLocation,
  locationCandidates = [],
  isSearchingLocation = false,
  locationSearchError = '',
  selectLocationCandidate,
  clearLocationCandidates,
  showLocationCandidates = false,
  onToggleLocationCandidates,
  fieldErrors = {}
}) => {
  const mapQuery = encodeURIComponent(storeData.location.address || '');
  const coordinates = storeData.location.coordinates;
  const lat = coordinates?.lat ? Number(coordinates.lat) : null;
  const lon = coordinates?.lon ? Number(coordinates.lon) : null;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);
  const mapSrc = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01}%2C${lat - 0.01}%2C${lon + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lon}`
    : `https://www.openstreetmap.org/export/embed.html?search=${mapQuery}&zoom=15&layer=mapnik`;
  const content = (
    <>
      <div className={styles["location-header"]}>
        <h3>
          <span className={styles['title-content']}>
            <IconMapPin size={20} />
            <span>¿Dónde estamos?</span>
          </span>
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
        <div className={styles["location-layout"]}>
          <div className={styles["location-controls"]}>
            <div className={styles["map-search-container"]}>
              <div className={styles["address-search"]}>
                <input
                  type="text"
                  id="address-input"
                  value={storeData.location.address || addressInput}
                  onChange={(e) => {
                    const newAddress = e.target.value;
                    setAddressInput(newAddress);
                    if (typeof clearLocationCandidates === 'function') {
                      clearLocationCandidates();
                    }
                    // Actualizar directamente storeData para que se guarde
                    if (typeof setAddressInput === 'function' && storeData.location.enabled) {
                      // Buscar setStoreData en el padre
                      window.__updateStoreAddress?.(newAddress);
                    }
                  }}
                  placeholder="Ej: Calle Principal 123, Ciudad, País"
                  onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
                  maxLength={200}
                  style={fieldErrors.address ? { borderColor: '#f44336' } : {}}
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
              {fieldErrors.address && (
                <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
                  {fieldErrors.address}
                </small>
              )}
              <small className={styles["form-help"]}>
                💡 Ingresa tu dirección y presiona <strong>"Buscar"</strong> para mostrar el mapa. 
                <br />
                <span style={{ color: '#ff9800' }}>
                  ⚠️ Importante: Presiona "Buscar" antes de guardar para confirmar la ubicación.
                </span>
              </small>
              {isSearchingLocation && (
                <small className={styles["candidate-status"]}>
                  Buscando ubicaciones...
                </small>
              )}
              {!isSearchingLocation && locationSearchError && (
                <small className={styles["candidate-error"]}>
                  {locationSearchError}
                </small>
              )}
              {Array.isArray(locationCandidates) && locationCandidates.length > 1 && (
                <button
                  type="button"
                  className={styles["candidate-toggle"]}
                  onClick={() => onToggleLocationCandidates?.()}
                >
                  {showLocationCandidates ? 'Ocultar opciones' : 'No es correcto? Ver otras opciones'}
                </button>
              )}
              {showLocationCandidates && Array.isArray(locationCandidates) && locationCandidates.length > 1 && (
                <div className={styles["candidate-list"]}>
                  <div className={styles["candidate-title"]}>Resultados sugeridos</div>
                  {locationCandidates.map((candidate, index) => (
                    <button
                      key={`${candidate.lat}-${candidate.lon}-${index}`}
                      type="button"
                      className={styles["candidate-item"]}
                      onClick={() => selectLocationCandidate?.(candidate)}
                    >
                      <span className={styles["candidate-main"]}>
                        {candidate.displayName}
                      </span>
                      {candidate.type && (
                        <span className={styles["candidate-meta"]}>
                          {candidate.type}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {storeData.location.address && (
            <div className={styles["location-map-panel"]}>
              <div className={styles["map-container"]}>
                <iframe
                  className={styles["map-frame"]}
                  width="100%"
                  style={{ border: 0, borderRadius: '10px' }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={mapSrc}
                  title="Ubicación de la tienda"
                >
                </iframe>
                <small className={styles["map-credit"]}>
                  Mapa proporcionado por{' '}
                  <a href="https://www.openstreetmap.org" target="_blank" rel="noopener noreferrer">
                    OpenStreetMap
                  </a>
                </small>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );

  if (unified) {
    return content;
  }

  return (
    <div className={`${styles["location-section"]} ${flat ? styles["flat-section"] : ''}`}>
      {content}
    </div>
  );
};