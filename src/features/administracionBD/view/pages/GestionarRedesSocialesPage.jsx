/**
 * =========================================
 * VISTA ADMINISTRATIVA: Gestionar Redes Sociales
 * =========================================
 * 
 * Formulario para crear y gestionar redes sociales de la empresa.
 * Permite agregar Facebook, Instagram, WhatsApp, etc., con iconos personalizados.
 * 
 * Estructura: src/features/administracionBD/view/pages/
 * 
 * ARQUITECTURA: Clean Architecture + MVVM
 * - Esta es una VIEW presentacional
 * - Toda lógica de negocio está en useRedesSocialesViewModel
 * - Usa use-cases para operaciones de datos
 */

import React from 'react';
import { useRouter } from 'next/router';
import { useRedesSocialesViewModel } from '../../viewmodel/useRedesSocialesViewModel';
import { clearRedesSocialesCache } from '../../../../shared/utils/cacheInvalidation';
import { buildImageUrl } from '../../../../shared/utils/imageTransform';
import styles from './GestionarRedesSocialesPage.styles';

const GestionarRedesSocialesPage = () => {
  const router = useRouter();
  
  // ✅ ARQUITECTURA: Toda la lógica de negocio está en el ViewModel
  const {
    // Datos
    redesSociales,
    loadingRedes,
    
    // Formulario
    formData,
    editingId,
    
    // Archivos
    iconoFile,
    iconoPreview,
    
    // Estado de operaciones
    loading,
    message,
    
    // Acciones
    handleInputChange,
    handleFileChange,
    handleRemovePreview,
    handleSubmit,
    handleEdit,
    handleCancelEdit,
    handleDelete
  } = useRedesSocialesViewModel();

  // Callback para invalidar caché después de operaciones exitosas
  const handleSuccessCallback = () => {
    clearRedesSocialesCache();
  };

  // Handler para cambio de archivo (adaptador entre event y viewmodel)
  const onFileChange = (e) => {
    const file = e.target.files[0];
    handleFileChange(file);
  };

  // Handler para submit (incluye callback de éxito)
  const onSubmit = (e) => {
    handleSubmit(e, handleSuccessCallback);
  };

  // Handler para delete (incluye callback de éxito)
  const onDelete = (id) => {
    handleDelete(id, handleSuccessCallback);
  };

  // Handler para edit (incluye scroll)
  const onEdit = (redSocial) => {
    handleEdit(redSocial);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>🌐 Gestionar Redes Sociales</h1>
          <p style={styles.subtitle}>Panel de administración - Redes sociales de la empresa</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Nombre de la red social */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Nombre de la Red Social <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              required
              placeholder="Ej: Facebook, Instagram, WhatsApp, LinkedIn"
              style={styles.input}
            />
            <small style={styles.hint}>
              Nombre descriptivo de la red social
            </small>
          </div>

          {/* URL de la red social */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Enlace (URL) <span style={styles.required}>*</span>
            </label>
            <input
              type="url"
              name="linkRed"
              value={formData.linkRed}
              onChange={handleInputChange}
              required
              placeholder="Ej: https://facebook.com/tuempresa o https://wa.me/573016700759"
              style={styles.input}
            />
            <small style={styles.hint}>
              URL completa del perfil o contacto de la red social
            </small>
          </div>

          {/* Subir icono personalizado */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Icono Personalizado (Opcional)</label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="iconoFile"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                onChange={handleFileChange}
                style={styles.fileInput}
              />
              <label htmlFor="iconoFile" style={styles.fileLabel}>
                📁 {iconoFile ? iconoFile.name : 'Seleccionar imagen del icono'}
              </label>
            </div>
            {iconoPreview && (
              <div style={styles.imagePreview}>
                <img 
                  src={typeof iconoPreview === 'string' && iconoPreview.startsWith('blob:') ? iconoPreview : buildImageUrl(String(iconoPreview), 'medium')} 
                  alt="Vista previa icono" 
                  style={styles.previewImage} 
                />
                <button
                  type="button"
                  onClick={handleRemovePreview}
                  style={styles.removeButton}
                >
                  ✕ Quitar
                </button>
              </div>
            )}
            <small style={styles.hint}>
              Formatos: JPG, PNG, WEBP, SVG. Máximo 2MB. Se subirá al almacenamiento configurado.
            </small>
          </div>

          {/* Mensaje de estado */}
          {message.text && (
            <div style={{
              ...styles.message,
              ...(message.type === 'success' ? styles.messageSuccess : styles.messageError)
            }}>
              {message.text}
            </div>
          )}

          {/* Botones */}
          <div style={styles.buttonGroup}>
            <button
              type="button"
              onClick={() => router.push('/')}
              style={styles.buttonSecondary}
              disabled={loading}
            >
              Volver
            </button>
            {editingId && (
              <button
                type="button"
                onClick={handleCancelEdit}
                style={styles.buttonSecondary}
                disabled={loading}
              >
                Cancelar Edición
              </button>
            )}
            <button
              type="submit"
              style={styles.buttonPrimary}
              disabled={loading}
            >
              {loading ? '⏳ Guardando...' : editingId ? '💾 Actualizar' : '✅ Crear Red Social'}
            </button>
          </div>
        </form>

        {/* Lista de redes sociales existentes */}
        <div style={styles.socialList}>
          <h3 style={styles.sectionTitle}>Redes Sociales Registradas</h3>
          
          {loadingRedes ? (
            <p style={styles.loadingText}>Cargando redes sociales...</p>
          ) : redesSociales.length === 0 ? (
            <p style={styles.emptyText}>No hay redes sociales registradas aún.</p>
          ) : (
            <div style={styles.table}>
              {redesSociales.map((red) => {
                console.log(`🖼️ [RENDER RED SOCIAL] ID: ${red.id}, Icono:`, red.urlIcono);
                return (
                  <div key={red.id} style={styles.tableRow}>
                    <div style={styles.socialInfo}>
                      {red.urlIcono ? (
                        <img 
                          src={buildImageUrl(red.urlIcono, 'medium')} 
                          alt={red.nombre}
                          style={styles.socialIcon}
                          onLoad={() => console.log(`✅ [IMG LOADED] Icono red social ${red.id}`)}
                          onError={(e) => {
                            console.error(`❌ [IMG ERROR] Icono red social ${red.id}:`, e.target.src);
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <span style={styles.socialIconPlaceholder}>🌐</span>
                      )}
                      <div>
                        <strong style={styles.socialNombre}>{red.nombre}</strong>
                        <a 
                          href={red.linkRed} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          style={styles.socialLink}
                        >
                          {red.linkRed}
                        </a>
                      </div>
                    </div>
                    <div style={styles.actions}>
                      <button
                        onClick={() => onEdit(red)}
                        style={styles.editButton}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => onDelete(red.id)}
                        style={styles.deleteButton}
                      >
                        🗑️ Eliminar
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default GestionarRedesSocialesPage;
