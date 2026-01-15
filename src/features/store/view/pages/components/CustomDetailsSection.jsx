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
  getIconForType
}) => {
  return (
    <div className={styles.section}>
      <div className={styles.header}>
        <div className={styles.headerContent}>
          <h3>ℹ️ Información Extra</h3>
          <p>Crea cajitas con título y descripción para agregar información adicional</p>
        </div>
        <button 
          type="button" 
          onClick={addCustomDetail}
          className={styles.btnAddDetailMain}
        >
          ➕ Agregar Detalle
        </button>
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
              maxLength={50}
            />
            <small className={styles.charCounter}>{newDetailTitle.length}/30</small>
          </div>
          
          <div className={styles.detailFormGroup}>
            <label>Descripción *</label>
            <textarea
              value={newDetailDescription}
              onChange={(e) => setNewDetailDescription(e.target.value)}
              placeholder="Describe este detalle específico..."
              rows="2"
            />
            <small className={styles.charCounter}>{newDetailDescription.length}/80</small>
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
                  maxLength={50}
                />
              </div>
              
              <div className={styles.detailCardContent}>
                <textarea
                  value={detail.description}
                  onChange={(e) => updateCustomDetailDescription(detail.id, e.target.value)}
                  className={styles.detailCardDescription}
                  rows="3"
                  maxLength={200}
                />
              </div>
              
              <div className={styles.charCounter}>
                {detail.description.length}/80 caracteres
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
          <p>No hay información extra personalizada todavía.</p>
          <p>Agrega información adicional sobre tu producto.</p>
        </div>
      )}
    </div>
  );
};

export default CustomDetailsSection;