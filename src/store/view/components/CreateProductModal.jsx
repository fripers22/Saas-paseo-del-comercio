'use client';

import React, { useEffect } from 'react';
import { IconTag } from '@tabler/icons-react';
import { useTheme } from '../../../shared/context/ThemeContext';
import { useProductForm } from '../../../features/store/view/pages/hooks/useProductForm';
import { TagCreator } from '../../../features/store/view/pages/components/TagCreator';
import SecurityModal from '../../../features/store/view/pages/components/modals/SecurityModal';
import SuccessModal from '../../../features/store/view/pages/components/modals/SuccessModal';
import ClearFormModal from '../../../features/store/view/pages/components/modals/ClearFormModal';
import ErrorModal from '../../../features/store/view/pages/components/modals/ErrorModal';
import {
  productCategories,
  productStatusOptions
  } from '../../../shared/data/CreateProduct/productData';

export function CreateProductModal({ isOpen, onClose, onProductCreated, editMode = false, initialProduct = null }) {
  const { isDark } = useTheme();
  
  const {
    productData,
    simpleTags,
    customDetails,
    imagePreviews,
    loading,
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    errorSuggestion,
    categories,
    newSimpleTagContent,
    setNewSimpleTagContent,
    newSimpleTagColor,
    setNewSimpleTagColor,
    tagIcon,
    setTagIcon,
    showIconPicker,
    setShowIconPicker,
    showColorPicker,
    setShowColorPicker,
    searchIcon,
    setSearchIcon,
    iconPickerRef,
    colorPickerRef,
    selectIcon,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    handleChange,
    handleImageUpload,
    removeImage,
    addSimpleTag,
    removeSimpleTag,
    addCustomDetail,
    removeCustomDetail,
    handleSubmit,
    fillExampleData,
    clearForm,
    handleCloseSecurityModal,
    handleClearAndContinue,
    LIMITS
  } = useProductForm(editMode ? initialProduct : null);

  useEffect(() => {
    if (isOpen) {
      // Bloquear scroll del body cuando el modal está abierto
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  // Manejar cuando el producto se crea exitosamente
  useEffect(() => {
    if (showSuccessModal && onProductCreated) {
      onProductCreated();
      setShowSuccessModal(false);
      onClose();
    }
  }, [showSuccessModal, onProductCreated, onClose, setShowSuccessModal]);

  if (!isOpen) return null;

  return (
    <div className="create-product-modal-overlay" onClick={onClose}>
      <div 
        className="create-product-modal-container" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal */}
        <div className="create-product-modal-header">
          <h2 className="create-product-modal-title">
            <span>{editMode ? '✏️' : '📦'}</span>
            {editMode ? 'Editar Producto' : 'Crear Nuevo Producto'}
          </h2>
          <button 
            onClick={onClose} 
            className="create-product-modal-close"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Contenido del Modal */}
        <div className="create-product-modal-content">
          <form onSubmit={handleSubmit} className="create-product-form">
            {/* Información básica */}
            <div className="form-section">
              <h3 className="form-section-title">Información Básica</h3>
              
              <div className="form-group">
                <label htmlFor="nombre_producto">Nombre del Producto *</label>
                <input
                  type="text"
                  id="nombre_producto"
                  name="nombre_producto"
                  value={productData.nombre_producto}
                  onChange={handleChange}
                  required
                  placeholder="Ej: MacBook Pro 14&quot;"
                />
              </div>

              <div className="form-group">
                <label htmlFor="descripcion">Descripción *</label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={productData.descripcion}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="Describe tu producto detalladamente..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="categoria">Categoría *</label>
                  <select
                    id="categoria"
                    name="categoria"
                    value={productData.categoria}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {productCategories.map(cat => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="estado">Estado *</label>
                  <select
                    id="estado"
                    name="estado"
                    value={productData.estado}
                    onChange={handleChange}
                    required
                  >
                    {productStatusOptions.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Precios y Stock */}
            <div className="form-section">
              <h3 className="form-section-title">Precios y Stock</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="precio_base">Precio Actual (COP) *</label>
                  <input
                    type="number"
                    id="precio_base"
                    name="precio_base"
                    value={productData.precio_base}
                    onChange={handleChange}
                    required
                    min="0"
                    step="1000"
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="precio_original">Precio Original (COP)</label>
                  <input
                    type="number"
                    id="precio_original"
                    name="precio_original"
                    value={productData.precio_original}
                    onChange={handleChange}
                    min="0"
                    step="1000"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="descuento">Descuento (%)</label>
                  <input
                    type="number"
                    id="descuento"
                    name="descuento"
                    value={productData.descuento}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cantidad">Cantidad en Stock *</label>
                  <input
                    type="number"
                    id="cantidad"
                    name="cantidad"
                    value={productData.cantidad}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Imágenes */}
            <div className="form-section">
              <h3 className="form-section-title">Imágenes del Producto</h3>
              
              <div className="form-group">
                <label htmlFor="images">Subir Imágenes (Máx 5)</label>
                <input
                  type="file"
                  id="images"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={imagePreviews.length >= 5}
                />
              </div>

              {imagePreviews.length > 0 && (
                <div className="image-previews">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="image-preview">
                      <img src={preview} alt={`Preview ${index + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="remove-image-btn"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Etiquetas Informativas */}
            <div className="form-section">
              <h3 className="form-section-title">
                <IconTag size={22} style={{ marginRight: '8px' }} />
                Etiquetas Informativas ({simpleTags.length}/{LIMITS?.TAGS?.max || 10})
              </h3>
              
              {(showIconPicker || showColorPicker) && (
                <div 
                  className="popup-overlay"
                  onClick={() => {
                    setShowIconPicker(false);
                    setShowColorPicker(false);
                  }}
                  style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.3)',
                    zIndex: 999
                  }}
                />
              )}
              
              <TagCreator
                tagText={newSimpleTagContent}
                setTagText={setNewSimpleTagContent}
                tagIcon={tagIcon}
                tagColor={newSimpleTagColor}
                setTagColor={setNewSimpleTagColor}
                showIconPicker={showIconPicker}
                setShowIconPicker={setShowIconPicker}
                showColorPicker={showColorPicker}
                setShowColorPicker={setShowColorPicker}
                searchIcon={searchIcon}
                setSearchIcon={setSearchIcon}
                iconPickerRef={iconPickerRef}
                colorPickerRef={colorPickerRef}
                selectIcon={selectIcon}
                addTag={() => addSimpleTag(tagIcon)}
              />
              
              <small style={{ display: 'block', marginTop: '8px', color: '#666', fontSize: '13px' }}>
                {newSimpleTagContent.length}/{LIMITS?.TAGS?.contentMax || 100} caracteres • Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
              </small>

              {simpleTags.length > 0 && (
                <div className="tags-list" style={{ marginTop: '16px' }}>
                  {simpleTags.map(tag => {
                    const IconComponent = tag.icon?.component;
                    return (
                      <div key={tag.id} className="tag-item" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 12px', backgroundColor: '#f5f5f5', borderRadius: '6px', marginBottom: '8px' }}>
                        {IconComponent && (
                          <IconComponent size={18} color={tag.color} />
                        )}
                        <span style={{ flex: 1 }}>{tag.content}</span>
                        <button 
                          type="button" 
                          onClick={() => removeSimpleTag(tag.id)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: '#999' }}
                        >
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Detalles Personalizados */}
            <div className="form-section">
              <h3 className="form-section-title">Detalles Personalizados</h3>
              
              <div className="detail-input-group">
                <input
                  type="text"
                  value={newDetailTitle}
                  onChange={(e) => setNewDetailTitle(e.target.value)}
                  placeholder="Título del detalle"
                />
                <textarea
                  value={newDetailDescription}
                  onChange={(e) => setNewDetailDescription(e.target.value)}
                  placeholder="Descripción del detalle"
                  rows="2"
                />
                <button type="button" onClick={addCustomDetail}>
                  Agregar Detalle
                </button>
              </div>

              {customDetails.length > 0 && (
                <div className="details-list">
                  {customDetails.map(detail => (
                    <div key={detail.id} className="detail-item">
                      <div className="detail-content">
                        <strong>{detail.title}</strong>
                        <p>{detail.description}</p>
                      </div>
                      <button type="button" onClick={() => removeCustomDetail(detail.id)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Detalles Adicionales */}
            <div className="form-section">
              <h3 className="form-section-title">Detalles Adicionales (Opcional)</h3>
              
              <div className="form-group">
                <label htmlFor="detalles_adicionales">Información Extra</label>
                <textarea
                  id="detalles_adicionales"
                  name="detalles_adicionales"
                  value={productData.detalles_adicionales}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Cualquier información adicional relevante..."
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div className="form-actions">
              {!editMode && (
                <button 
                  type="button" 
                  onClick={fillExampleData}
                  className="btn-secondary"
                >
                  Cargar Ejemplo
                </button>
              )}
              <button 
                type="button" 
                onClick={onClose}
                className="btn-cancel"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-submit"
              >
                {loading 
                  ? (editMode ? 'Actualizando...' : 'Creando...') 
                  : (editMode ? '💾 Guardar Cambios' : '✨ Crear Producto')
                }
              </button>
            </div>
          </form>
        </div>

        {/* Modales */}
        <SecurityModal
          isOpen={showSecurityModal}
          onClose={handleCloseSecurityModal}
          onConfirm={handleClearAndContinue}
        />
        
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onConfirm={onClose}
          onCancel={onClose}
          productName={productData.nombre_producto}
          editMode={editMode}
        />
        
        <ClearFormModal
          isOpen={showClearFormModal}
          onClose={() => setShowClearFormModal(false)}
          onConfirm={clearForm}
        />
        
        <ErrorModal
          isOpen={showErrorModal}
          onClose={() => setShowErrorModal(false)}
          errors={errorMessages}
          suggestion={errorSuggestion}
        />
      </div>
    </div>
  );
}

export default CreateProductModal;