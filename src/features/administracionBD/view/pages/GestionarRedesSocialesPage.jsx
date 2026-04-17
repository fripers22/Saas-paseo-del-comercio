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
import { toProxyUrl } from '../../../../shared/utils/imageProxy';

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
                  src={typeof iconoPreview === 'string' && iconoPreview.startsWith('blob:') ? iconoPreview : toProxyUrl(String(iconoPreview))} 
                  alt="Vista previa icono" 
                  style={styles.previewImage} 
                />
                <button
                  type="button"
                  onClick={() => {
                    // 🗑️ Si estamos editando y hay un icono de storage, guardarlo para eliminarlo después
                    if (editingId && formData.urlIcono && isExternalStorageUrl(formData.urlIcono)) {
                      setIconoRemovidoUrl(formData.urlIcono);
                    }
                    setIconoFile(null);
                    setIconoPreview('');
                    setFormData(prev => ({ ...prev, urlIcono: '' }));
                  }}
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
                          src={toProxyUrl(red.urlIcono)} 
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

// Estilos inline
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  card: {
    maxWidth: '900px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden'
  },
  header: {
    background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
    padding: '30px',
    color: 'white'
  },
  title: {
    margin: '0 0 10px 0',
    fontSize: '28px',on
    fontWeight: 'bold'
  },
  subtitle: {
    margin: 0,
    fontSize: '14px',
    opacity: 0.9
  },
  form: {
    padding: '30px',
    borderBottom: '2px solid #e5e7eb'
  },
  formGroup: {
    marginBottom: '20px'
  },
  label: {
    display: 'block',
    marginBottom: '8px',
    fontWeight: '600',
    color: '#374151',
    fontSize: '14px'
  },
  required: {
    color: '#ef4444'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    boxSizing: 'border-box',
    outline: 'none'
  },
  hint: {
    display: 'block',
    marginTop: '6px',
    fontSize: '12px',
    color: '#6b7280'
  },
  message: {
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '500'
  },on
  messageSuccess: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
    border: '1px solid #10b981'
  },
  messageError: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    border: '1px solid #ef4444'
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    flexWrap: 'wrap'
  },handleRemovePreview0',
    cursor: 'pointer',
    transition: 'all 0.2s',
    outline: 'none'
  },
  buttonSecondary: {
    padding: '12px 24px',
    backgroundColor: '#f3f4f6',
    color: '#374151',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    outline: 'none'
  },
  fileInputWrapper: {
    position: 'relative'
  },
  fileInput: {
    position: 'absolute',
    width: '0.1px',
    height: '0.1px',
    opacity: 0,
    overflow: 'hidden',
    zIndex: -1
  },
  fileLabel: {
    display: 'block',
    width: '100%',
    padding: '12px',
    border: '2px dashed #9ca3af',
    borderRadius: '8px',
    fontSize: '14px',
    color: '#6b7280',
    backgroundColor: '#f9fafb',
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'center'
  },
  imagePreview: {
    marginTop: '12px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: '#f9fafb'
  },
  previewImage: {
    width: '60px',
    height: '60px',
    objectFit: 'contain',
    borderRadius: '8px'
  },
  removeButton: {
    padding: '6px 12px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  socialList: {
    padding: '30px'
  },
  sectionTitle: {
    margin: '0 0 20px 0',
    fontSize: '18px',
    fontWeight: '600',
    color: '#111827'
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    padding: '20px'
  },
  emptyText: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '40px',
    fontSize: '14px'
  },
  table: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  tableRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    transition: 'all 0.2s',
    backgroundColor: '#ffffff'
  },
  socialInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1
  },
  socialIcon: {
    width: '40px',
    height: '40px',
    objectFit: 'contain',
    borderRadius: '8px'
  },
  socialIconPlaceholder: {
    fontSize: '32px',
    minWidth: '40px',
    textAlign: 'center'
  },
  socialNombre: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px'
  },
  socialLink: {
    display: 'block',
    fontSize: '12px',
    color: '#8b5cf6',
    textDecoration: 'none',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    maxWidth: '400px'
  },
  actions: {
    display: 'flex',
    gap: '8px'
  },
  editButton: {
    padding: '8px 12px',
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    border: '1px solid #3b82f6',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  deleteButton: {
    padding: '8px 12px',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    border: '1px solid #ef4444',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  }
};

export default GestionarRedesSocialesPage;
