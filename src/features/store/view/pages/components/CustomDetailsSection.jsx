import React from 'react';
import styles from './CustomDetailsSection.module.css';

const CustomDetailsSection = ({
  customDetails,
  newDetailTitle,
  setNewDetailTitle,
  newDetailDescription,
  setNewDetailDescription,
  addCustomDetail,
  removeCustomDetail,
  updateCustomDetailTitle,
  updateCustomDetailDescription,
  getIconForType,
  LIMITS
}) => {
  const maxDetails = LIMITS?.DETAILS?.max || 15;
  const titleMax = LIMITS?.DETAILS?.titleMax || 100;
  const descMax = LIMITS?.DETAILS?.descMax || 500;
  
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3>ℹ️ Características del producto ({customDetails.length}/{maxDetails})</h3>
          <p>Crea cajitas con título y descripción para resaltar atributos clave</p>
        </div>
      </div>
      
      <div className={styles.detailFormCard}>
        <div className={styles.detailFormGrid}>
          <div className={styles.detailFormGroup}>
            <label>Título del Detalle *</label>
            <input
              type="text"
              value={newDetailTitle}
              onChange={(e) => setNewDetailTitle(e.target.value)}
              placeholder="Ej: Material, Garantía, Tallas..."
              maxLength={titleMax}
            />
            <small className={styles.charCounter}>{newDetailTitle.length}/{titleMax}</small>
          </div>
          
          <div className={styles.detailFormGroup}>
            <label>Descripción *</label>
            <textarea
              value={newDetailDescription}
              onChange={(e) => setNewDetailDescription(e.target.value)}
              placeholder="Describe este detalle específico..."
              rows="2"
              maxLength={descMax}
            />
            <small className={styles.charCounter}>{newDetailDescription.length}/{descMax}</small>
          </div>
          
          <button 
            type="button" 
            onClick={addCustomDetail}
            disabled={!newDetailTitle.trim() || !newDetailDescription.trim()}
            className={styles.btnAddDetailForm}
          >
            ➕ Agregar
          </button>
        </div>
      </div>
      
      {customDetails.length > 0 ? (
        <div className={styles.customDetailsGrid}>
          {customDetails.map(detail => (
            <div key={detail.id} className={styles.detailCard}>
              <button 
                type="button" 
                onClick={() => removeCustomDetail(detail.id)}
                className={styles.btnRemoveDetail}
              >
                ×
              </button>
              
              <div className={styles.detailCardHeader}>
                <div className={`${styles.detailCardIcon} ${styles[`icon${detail.iconType?.charAt(0).toUpperCase() + detail.iconType?.slice(1)}`] || styles.iconDefault}`}>
                  {getIconForType(detail.iconType)}
                </div>
                <input
                  type="text"
                  value={detail.title}
                  onChange={(e) => updateCustomDetailTitle(detail.id, e.target.value)}
                  className={styles.detailCardTitle}
                  maxLength={titleMax}
                />
              </div>
              
              <div className={styles.detailCardContent}>
                <textarea
                  value={detail.description}
                  onChange={(e) => updateCustomDetailDescription(detail.id, e.target.value)}
                  className={styles.detailCardDescription}
                  rows="3"
                  maxLength={descMax}
                />
              </div>
              
              <div className={styles.charCounter}>
                {detail.description.length}/{descMax} caracteres
              </div>
              <div className={styles.editHint}>
                Haz clic para editar
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.emptyDetailsState}>
          <div className={styles.emptyDetailsIcon}>📋</div>
          <p>No hay características registradas todavía.</p>
          <p>Agrega más detalles para enriquecer la ficha del producto.</p>
        </div>
      )}
    </div>
  );
};

export default CustomDetailsSection;