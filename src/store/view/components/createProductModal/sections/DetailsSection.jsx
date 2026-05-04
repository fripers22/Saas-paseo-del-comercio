export function DetailsSection({
  customDetails,
  LIMITS,
  fieldErrors,
  setFieldErrors,
  newDetailTitle,
  setNewDetailTitle,
  newDetailDescription,
  setNewDetailDescription,
  addCustomDetail,
  removeCustomDetail,
  renderInfoButton,
  onCancel,
  loading,
  editMode
}) {
  return (
    <>
      <div className="form-section info-wrapper">
        <div className="form-section-title-row info-floating">
          <h3 className="form-section-title-text">
            Características del producto ({customDetails.length}/{LIMITS?.DETAILS?.max || 15})
          </h3>
          {renderInfoButton('customDetails', 'Ayuda para las características del producto')}
        </div>

        {fieldErrors.customDetails && (
          <small className="error-text" style={{ display: 'block', marginBottom: '12px' }}>
            {fieldErrors.customDetails}
          </small>
        )}

        <div className="detail-input-group">
          <div className="detail-field info-wrapper">
            <div className="form-label-with-info detail-inline-label info-floating">
              <label htmlFor="detail_title_input">Título *</label>
              {renderInfoButton('detailTitle', 'Ayuda para el título de la característica')}
            </div>
            <input
              id="detail_title_input"
              type="text"
              value={newDetailTitle}
              onChange={(event) => {
                setNewDetailTitle(event.target.value);
                if (fieldErrors.detailTitle) {
                  setFieldErrors((prev) => {
                    const errors = { ...prev };
                    delete errors.detailTitle;
                    return errors;
                  });
                }
              }}
              placeholder="Título de la característica"
              maxLength={LIMITS?.DETAILS?.titleMax || 50}
              className={fieldErrors.detailTitle ? 'input-error' : ''}
            />
            {fieldErrors.detailTitle && <small className="error-text">{fieldErrors.detailTitle}</small>}
            {!fieldErrors.detailTitle && (
              <small className="form-help form-help-counter">
                {`${newDetailTitle.length}/${LIMITS?.DETAILS?.titleMax || 50} caracteres`}
              </small>
            )}
          </div>

          <div className="detail-field info-wrapper">
            <div className="form-label-with-info detail-inline-label info-floating">
              <label htmlFor="detail_description_input">Descripción *</label>
              {renderInfoButton('detailDescription', 'Ayuda para la descripción de la característica')}
            </div>
            <textarea
              id="detail_description_input"
              value={newDetailDescription}
              onChange={(event) => {
                setNewDetailDescription(event.target.value);
                if (fieldErrors.detailDescription) {
                  setFieldErrors((prev) => {
                    const errors = { ...prev };
                    delete errors.detailDescription;
                    return errors;
                  });
                }
              }}
              placeholder="Descripción de la característica"
              rows="2"
              maxLength={LIMITS?.DETAILS?.descMax || 500}
              className={fieldErrors.detailDescription ? 'input-error' : ''}
            />
            {fieldErrors.detailDescription && <small className="error-text">{fieldErrors.detailDescription}</small>}
            {!fieldErrors.detailDescription && (
              <small className="form-help form-help-counter">
                {`${newDetailDescription.length}/${LIMITS?.DETAILS?.descMax || 500} caracteres`}
              </small>
            )}
          </div>

          <button type="button" onClick={addCustomDetail}>Agregar Característica</button>
        </div>

        {customDetails.length > 0 && (
          <div className="details-grid">
            {customDetails.map((detail) => {
              const isLongText = (detail.description || '').length > 100;
              return (
                <article key={detail.id} className="detail-card">
                  <button
                    type="button"
                    className="detail-card-remove"
                    onClick={() => removeCustomDetail(detail.id)}
                    aria-label={`Eliminar característica ${detail.title || ''}`}
                  >
                    ✕
                  </button>
                  <div className="detail-card-content">
                    <h4>{detail.title || 'Sin título'}</h4>
                    <p className="detail-card-description">{detail.description || 'Sin descripción disponible.'}</p>
                  </div>
                  {isLongText && (
                    <button
                      type="button"
                      className="detail-card-view-more"
                      onClick={() => {
                        setNewDetailTitle(detail.title || '');
                        setNewDetailDescription(detail.description || '');
                        document.querySelector('input[placeholder="Título de la característica"]')?.focus();
                      }}
                    >
                      Ver más
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>

      <div className="form-actions">
        <span className="btn-spacer" aria-hidden="true"></span>
        <button type="button" onClick={onCancel} className="btn-cancel">Cancelar</button>
        <button type="submit" disabled={loading} className="btn-submit">
          {loading ? (editMode ? 'Actualizando...' : 'Creando...') : (editMode ? '💾 Guardar Cambios' : 'Crear Producto')}
        </button>
      </div>
    </>
  );
}
