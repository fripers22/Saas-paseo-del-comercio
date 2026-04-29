import { IconTag } from '@tabler/icons-react';
import { TagCreator } from '../../../../../features/store/view/pages/components/TagCreator';
import { buildImageUrl } from '../../../../../shared/utils/imageTransform';

function ImagePreviewCard({ imageUrl, index, preview, removeImage }) {
  if (!imageUrl) {
    return (
      <div key={index} className="image-preview">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: '#f3f4f6', color: '#6b7280', fontSize: '14px' }}>
          ⚠️ URL inválida
        </div>
        <button type="button" onClick={() => removeImage(index)} className="remove-image-btn">
          ✕
        </button>
      </div>
    );
  }

  return (
    <div key={index} className="image-preview">
      <img
        src={imageUrl}
        alt={`Preview ${index + 1}`}
        onError={(event) => {
          event.target.style.display = 'none';
          const errorDiv = document.createElement('div');
          errorDiv.className = 'image-error-placeholder';
          errorDiv.textContent = '⚠️ Error al cargar';
          errorDiv.style.cssText = 'display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: #f3f4f6; color: #6b7280; font-size: 14px;';
          event.target.parentElement.appendChild(errorDiv);
        }}
      />
      <button type="button" onClick={() => removeImage(index)} className="remove-image-btn">
        ✕
      </button>
    </div>
  );
}

export function ImagesAndTagsSection({
  isDark,
  imagePreviews,
  fieldErrors,
  handleImageUpload,
  removeImage,
  showIconPicker,
  setShowIconPicker,
  showColorPicker,
  setShowColorPicker,
  newSimpleTagContent,
  setNewSimpleTagContent,
  tagIcon,
  newSimpleTagColor,
  setNewSimpleTagColor,
  searchIcon,
  setSearchIcon,
  iconPickerRef,
  colorPickerRef,
  selectIcon,
  addSimpleTag,
  simpleTags,
  removeSimpleTag,
  LIMITS,
  setFieldErrors,
  renderInfoButton
}) {
  return (
    <>
      <div className="form-section">
        <div className="form-group info-wrapper product-image-upload-group">
          <div className="label-with-counter">
            <div className="form-label-with-info info-floating" style={{ marginBottom: 0 }}>
              <label htmlFor="images" style={{ margin: 0 }}>Subir Imágenes</label>
              {renderInfoButton('images', 'Ayuda para las imágenes del producto')}
            </div>
            <span style={{ fontSize: '14px', fontWeight: '600', color: imagePreviews.length >= 5 ? '#ef4444' : '#10b981', padding: '4px 12px', borderRadius: '6px', background: imagePreviews.length >= 5 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)' }}>
              {imagePreviews.length}/5
            </span>
          </div>

          <div className="product-image-upload-dropzone">
            <input
              type="file"
              id="images"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImageUpload}
              disabled={imagePreviews.length >= 5}
              className="product-image-upload-input"
            />
            <div className={`product-image-upload-box ${fieldErrors.images ? 'has-error' : ''} ${imagePreviews.length >= 5 ? 'is-disabled' : ''}`} aria-hidden="true">
              <div className="product-image-upload-content">
                <span className="product-image-upload-button">
                  {imagePreviews.length >= 5 ? 'Máximo alcanzado (5)' : 'Subir Imagen'}
                </span>
                <span className="product-image-upload-hint">
                  {imagePreviews.length >= 5
                    ? 'Ya has subido el máximo de imágenes permitidas'
                    : 'Formatos: JPG, PNG, WEBP • Máx. 5MB por imagen'}
                </span>
              </div>
            </div>
          </div>

          {fieldErrors.images && (
            <div className="image-validation-error-container">
              <div className="image-validation-error-content">{fieldErrors.images}</div>
            </div>
          )}
        </div>

        {imagePreviews.length > 0 && (
          <div className="image-previews">
            {imagePreviews.map((preview, index) => (
              <ImagePreviewCard
                key={`${index}-${preview}`}
                imageUrl={buildImageUrl(preview, 'medium')}
                index={index}
                preview={preview}
                removeImage={removeImage}
              />
            ))}
          </div>
        )}
      </div>

      <div className="form-section info-wrapper">
        <div className="info-inline-title info-floating">
          <div className="info-inline-title-left">
            <IconTag size={20} />
            <span>Etiquetas informativas</span>
          </div>
          {renderInfoButton('simpleTags', 'Ayuda para las etiquetas informativas')}
        </div>

        {(showIconPicker || showColorPicker) && (
          <div
            className="popup-overlay"
            onClick={() => {
              setShowIconPicker(false);
              setShowColorPicker(false);
            }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.3)', zIndex: 999 }}
          />
        )}

        <TagCreator
          tagText={newSimpleTagContent}
          setTagText={(value) => {
            setNewSimpleTagContent(value);
            if (fieldErrors.simpleTags && value.trim() !== '') {
              const newErrors = { ...fieldErrors };
              delete newErrors.simpleTags;
              setFieldErrors(newErrors);
            }
          }}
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

        {fieldErrors.simpleTags && (
          <small className="error-text" style={{ display: 'block', marginTop: '8px' }}>
            {fieldErrors.simpleTags}
          </small>
        )}

        <small className="form-help form-help-counter" style={{ marginTop: '8px', color: '#666', fontSize: '13px' }}>
          {newSimpleTagContent.length}/{LIMITS?.TAGS?.contentMax || 100} caracteres • Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
        </small>

        {simpleTags.length > 0 && (
          <div className="tags-list" style={{ marginTop: '16px', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            {simpleTags.map((tag) => {
              const IconComponent = tag.icon?.component;
              return (
                <div key={tag.id} className="tag-item" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 14px', background: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.04)', border: `1px solid ${isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)'}`, borderRadius: '8px', fontSize: '14px', fontWeight: '500', color: isDark ? '#e5e7eb' : '#374151', transition: 'all 0.2s ease', boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.06)' }}>
                  {IconComponent && <IconComponent size={18} color={tag.color} strokeWidth={2} />}
                  <span style={{ lineHeight: '1', whiteSpace: 'nowrap' }}>{tag.content}</span>
                  <button
                    type="button"
                    onClick={() => removeSimpleTag(tag.id)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: isDark ? '#9ca3af' : '#6b7280', padding: '0 0 0 4px', lineHeight: '1', display: 'flex', alignItems: 'center', transition: 'color 0.2s ease' }}
                    onMouseEnter={(event) => {
                      event.currentTarget.style.color = '#ef4444';
                    }}
                    onMouseLeave={(event) => {
                      event.currentTarget.style.color = isDark ? '#9ca3af' : '#6b7280';
                    }}
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
