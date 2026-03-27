import { IconPackage } from '@tabler/icons-react';
import styles from './_form-sections.module.css';

export const BasicInfoSection = ({ storeData, handleChange, fieldErrors = {}, flat = false }) => {
  return (
    <div className={`${styles['form-section']} ${flat ? styles['flat-section'] : ''}`}>
      <h2 className={styles['basic-info-title']}>
        <span className={styles['title-content']}>
          <IconPackage size={24} />
          <span>Información Básica</span>
        </span>
      </h2>
      
      <div className={styles['form-group']}>
        <label htmlFor="name">Nombre de la Tienda *</label>
        <input
          type="text"
          id="name"
          name="name"
          value={storeData.name}
          onChange={handleChange}
          placeholder="Ej: Tech Store, Boutique..."
          required
          maxLength={16}
          style={fieldErrors.name ? { borderColor: '#f44336' } : {}}
        />
        {fieldErrors.name && (
          <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
            {fieldErrors.name}
          </small>
        )}
        <small className={styles['form-help']}>Elige un nombre corto y memorable (máx. 16 caracteres)</small>
        <div className={styles['char-counter']}>
          {storeData.name.length}/16
        </div>
      </div>

      <div className={styles['form-group']}>
        <label htmlFor="description">Descripción Corta *</label>
        <textarea
          id="description"
          name="description"
          value={storeData.description}
          onChange={handleChange}
          placeholder="Describe brevemente tu tienda en 1-2 líneas..."
          rows="2"
          required
          maxLength={1000}
          style={fieldErrors.description ? { borderColor: '#f44336' } : {}}
        />
        {fieldErrors.description && (
          <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
            {fieldErrors.description}
          </small>
        )}
        <small className={styles['form-help']}>Descripción breve que aparecerá en listados y tarjetas</small>
        <div className={styles['char-counter']}>
          {storeData.description.length}/1000
        </div>
      </div>
    </div>
  );
};