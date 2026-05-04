import Select from 'react-select';

export function BasicInfoSection({
  labels,
  placeholders,
  productConfig,
  productData,
  handleChange,
  fieldErrors,
  setFieldErrors,
  categoryOptions,
  productStatusOptions,
  getSelectStyles,
  menuPortalTarget,
  LIMITS,
  renderInfoButton
}) {
  return (
    <>
      <div className="form-section">
        <div className="form-group info-wrapper">
          <div className="form-label-with-info info-floating">
            <label htmlFor="nombre_producto">{labels.fields.nombre_producto}</label>
            {renderInfoButton('nombre_producto', 'Ayuda para el nombre del producto')}
          </div>
          <input
            type="text"
            id="nombre_producto"
            name="nombre_producto"
            value={productData.nombre_producto}
            onChange={handleChange}
            required
            placeholder={placeholders.nombre_producto}
            maxLength={productConfig.maxLength.nombre_producto}
            className={fieldErrors.nombre_producto ? 'input-error' : ''}
          />
          {fieldErrors.nombre_producto && <small className="error-text">{fieldErrors.nombre_producto}</small>}
          {!fieldErrors.nombre_producto && (
            <small className="form-help form-help-counter">
              {productData.nombre_producto.length}/{productConfig.maxLength.nombre_producto} caracteres
            </small>
          )}
        </div>

        <div className="form-group info-wrapper">
          <div className="form-label-with-info info-floating">
            <label htmlFor="descripcion">{labels.fields.descripcion}</label>
            {renderInfoButton('descripcion', 'Ayuda para la descripción del producto')}
          </div>
          <textarea
            id="descripcion"
            name="descripcion"
            value={productData.descripcion}
            onChange={handleChange}
            required
            rows="4"
            placeholder={placeholders.descripcion}
            maxLength={productConfig.maxLength.descripcion}
            className={fieldErrors.descripcion ? 'input-error' : ''}
          />
          {fieldErrors.descripcion && <small className="error-text">{fieldErrors.descripcion}</small>}
          {!fieldErrors.descripcion && (
            <small className="form-help form-help-counter">
              {productData.descripcion.length}/{productConfig.maxLength.descripcion} caracteres (mín. {LIMITS?.DESCRIPTION?.min || 10})
            </small>
          )}
        </div>

        <div className="form-row">
          <div className="form-group info-wrapper">
            <div className="form-label-with-info info-floating">
              <label htmlFor="categoria">{labels.fields.categoria}</label>
              {renderInfoButton('categoria', 'Ayuda para la categoría del producto')}
            </div>
            <Select
              id="categoria"
              name="categoria_principal"
              value={categoryOptions.find((option) => option.value === productData.categoria_principal) || null}
              onChange={(selectedOption) => {
                handleChange({ target: { name: 'categoria_principal', value: selectedOption?.value || '' } });
                if (fieldErrors.categoria) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.categoria;
                    return next;
                  });
                }
              }}
              options={categoryOptions}
              placeholder="Seleccionar categoría"
              styles={getSelectStyles(Boolean(fieldErrors.categoria))}
              isSearchable
              isClearable
              menuPortalTarget={menuPortalTarget}
              menuPosition="fixed"
              menuPlacement="auto"
            />
            {fieldErrors.categoria && <small className="error-text">{fieldErrors.categoria}</small>}
          </div>

          <div className="form-group info-wrapper">
            <div className="form-label-with-info info-floating">
              <label htmlFor="estado">{labels.fields.estado}</label>
              {renderInfoButton('estado', 'Ayuda para el estado del producto')}
            </div>
            <Select
              id="estado"
              name="estado"
              value={productStatusOptions.find((status) => status.value === productData.estado) ? {
                value: productData.estado,
                label: productStatusOptions.find((status) => status.value === productData.estado)?.label
              } : null}
              onChange={(selectedOption) => {
                handleChange({ target: { name: 'estado', value: selectedOption?.value || '' } });
                if (fieldErrors.estado) {
                  setFieldErrors((prev) => {
                    const next = { ...prev };
                    delete next.estado;
                    return next;
                  });
                }
              }}
              options={productStatusOptions.map((status) => ({ value: status.value, label: status.label }))}
              styles={getSelectStyles(Boolean(fieldErrors.estado))}
              isSearchable
              isClearable
              menuPortalTarget={menuPortalTarget}
              menuPosition="fixed"
              menuPlacement="auto"
            />
            {fieldErrors.estado && <small className="error-text">{fieldErrors.estado}</small>}
          </div>
        </div>
      </div>

      <div className="form-section">
        <div className="form-row">
          <div className="form-group info-wrapper">
            <div className="form-label-with-info info-floating">
              <label htmlFor="precio_base">{labels.fields.precio_base}</label>
              {renderInfoButton('precio_base', 'Ayuda para el precio base')}
            </div>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              id="precio_base"
              name="precio_base"
              value={productData.precio_base}
              onChange={handleChange}
              required
              placeholder={placeholders.precio_base}
              maxLength={LIMITS?.PRICE?.maxDigits || 12}
              className={fieldErrors.precio_base ? 'input-error' : ''}
            />
            {fieldErrors.precio_base && <small className="error-text">{fieldErrors.precio_base}</small>}
            {!fieldErrors.precio_base && (
              <small className="form-help">
                {productData.precio_base
                  ? `$${parseInt(productData.precio_base || '0', 10).toLocaleString('es-CO')} COP`
                  : 'Ingresa el precio base'}
                {` • Máx. ${LIMITS?.PRICE?.maxDigits || 12} dígitos`}
              </small>
            )}
          </div>

          <div className="form-group info-wrapper">
            <div className="form-label-with-info info-floating">
              <label htmlFor="cantidad">{labels.fields.cantidad}</label>
              {renderInfoButton('cantidad', 'Ayuda para la cantidad en stock')}
            </div>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              id="cantidad"
              name="cantidad"
              value={productData.cantidad}
              onChange={handleChange}
              required
              placeholder={placeholders.cantidad}
              maxLength={LIMITS?.QUANTITY?.maxDigits || 12}
              className={fieldErrors.cantidad ? 'input-error' : ''}
            />
            {fieldErrors.cantidad && <small className="error-text">{fieldErrors.cantidad}</small>}
            {!fieldErrors.cantidad && (
              <small className="form-help">
                {productData.cantidad ? `${productData.cantidad} unidades` : 'Ingresa la cantidad en stock'}
                {` • Máx. ${LIMITS?.QUANTITY?.maxDigits || 12} dígitos`}
              </small>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
