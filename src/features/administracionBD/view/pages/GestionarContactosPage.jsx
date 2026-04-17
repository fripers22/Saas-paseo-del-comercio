/**
 * =========================================
 * VISTA ADMINISTRATIVA: Gestionar Contactos Empresa
 * =========================================
 * 
 * Formulario para crear y gestionar contactos de la empresa.
 * Permite agregar email, teléfono, dirección, etc., con iconos personalizados.
 * 
 * Estructura: src/features/administracionBD/view/pages/
 * 
 * ARQUITECTURA: Clean Architecture + MVVM
 * - Esta es una VIEW presentacional
 * - Toda lógica de negocio está en useContactosViewModel
 * - Usa use-cases para operaciones de datos
 */

import React from 'react';
import { useRouter } from 'next/router';
import { useContactosViewModel } from '../../viewmodel/useContactosViewModel';
import { clearContactosCache } from '../../../../shared/utils/cacheInvalidation';
import { toProxyUrl } from '../../../../shared/utils/imageProxy';

const GestionarContactosPage = () => {
  const router = useRouter();
  
  // ✅ ARQUITECTURA: Toda la lógica de negocio está en el ViewModel
  const {
    // Datos
    contactos,
    loadingContactos,
    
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
    selectPredefinedIcon,
    handleFileChange,
    handleRemovePreview,
    handleSubmit,
    handleEdit,
    handleCancelEdit,
    handleDelete
  } = useContactosViewModel();

  // Opciones de iconos predefinidos (emojis)
  const iconosPredefinidos = [
    { emoji: '📧', label: 'Email' },
    { emoji: '📞', label: 'Teléfono' },
    { emoji: '📱', label: 'WhatsApp' },
    { emoji: '🏢', label: 'Empresa' },
    { emoji: '📍', label: 'Dirección' },
    { emoji: '🌐', label: 'Sitio Web' },
    { emoji: '💼', label: 'Oficina' },
    { emoji: '⏰', label: 'Horario' }
  ];

  // Callback para invalidar caché después de operaciones exitosas
  const handleSuccessCallback = () => {
    clearContactosCache();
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
  const onEdit = (contacto) => {
    handleEdit(contacto);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>📞 Gestionar Contactos de Empresa</h1>
          <p style={styles.subtitle}>Panel de administración - Información de contacto</p>
        </div>

        <form onSubmit={onSubmit} style={styles.form}>
          {/* Nombre del contacto */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Nombre del Contacto <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              required
              placeholder="Ej: email, phone, whatsapp, company, address"
              style={styles.input}
            />
            <small style={styles.hint}>
              Identificador único (email, phone, whatsapp, company, address, etc.)
            </small>
          </div>

          {/* Valor del contacto */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Valor <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="valor"
              value={formData.valor}
              onChange={handleInputChange}
              required
              placeholder="Ej: contacto@empresa.com o +57 301 1234567"
              style={styles.input}
            />
            <small style={styles.hint}>
              Email, teléfono, dirección o cualquier información de contacto
            </small>
          </div>

          {/* Seleccionar icono predefinido */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Icono (Emoji)</label>
            <div style={styles.emojiGrid}>
              {iconosPredefinidos.map((icon, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => selectPredefinedIcon(icon.emoji)}
                  style={{
                    ...styles.emojiButton,
                    ...(formData.urlIcono === icon.emoji ? styles.emojiButtonActive : {})
                  }}
                  title={icon.label}
                >
                  {icon.emoji}
                </button>
              ))}
            </div>
          </div>

          {/* O subir imagen personalizada */}
          <div style={styles.formGroup}>
            <label style={styles.label}>O Subir Imagen Personalizada</label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="iconoFile"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/svg+xml"
                onChange={onFileChange}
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
              {loading ? '⏳ Guardando...' : editingId ? '💾 Actualizar' : '✅ Crear Contacto'}
            </button>
          </div>
        </form>

        {/* Lista de contactos existentes */}
        <div style={styles.contactsList}>
          <h3 style={styles.sectionTitle}>Contactos Registrados</h3>
          
          {loadingContactos ? (
            <p style={styles.loadingText}>Cargando contactos...</p>
          ) : contactos.length === 0 ? (
            <p style={styles.emptyText}>No hay contactos registrados aún.</p>
          ) : (
            <div style={styles.table}>
              {contactos.map((contacto) => {
                console.log(`🖼️ [RENDER CONTACTO] ID: ${contacto.id}, Icono:`, contacto.urlIcono);
                const urlIconoStr = typeof contacto.urlIcono === 'string' ? contacto.urlIcono : (contacto.urlIcono?.url_imagen ? String(contacto.urlIcono.url_imagen) : '');
                const esEmoji = !urlIconoStr || !urlIconoStr.startsWith('http');
                console.log(`  Tipo: ${esEmoji ? 'EMOJI' : 'IMAGEN URL'}`);
                
                return (
                  <div key={contacto.id} style={styles.tableRow}>
                    <div style={styles.contactInfo}>
                      {esEmoji ? (
                        <span style={styles.contactIcon}>{contacto.urlIcono}</span>
                      ) : (
                        <img 
                          src={toProxyUrl(contacto.urlIcono)} 
                          alt={contacto.nombre}
                          style={styles.contactIconImg}
                          onLoad={() => console.log(`✅ [IMG LOADED] Icono de contacto ${contacto.id}`)}
                          onError={(e) => {
                            console.error(`❌ [IMG ERROR] Icono de contacto ${contacto.id}:`, e.target.src);
                            e.target.style.display = 'none';
                          }}
                        />
                      )}
                      <div>
                        <strong style={styles.contactNombre}>{contacto.nombre}</strong>
                        <p style={styles.contactValor}>{contacto.valor}</p>
                      </div>
                    </div>
                    <div style={styles.actions}>
                      <button
                        onClick={() => handleEdit(contacto)}
                        style={styles.editButton}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(contacto.id)}
                        style={styles.deleteButton}
                      >onEdit(contacto)}
                        style={styles.editButton}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => on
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
    background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
    padding: '30px',
    color: 'white'
  },
  title: {
    margin: '0 0 10px 0',
    fontSize: '28px',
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
  emojiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))',
    gap: '8px',
    marginTop: '8px'
  },
  emojiButton: {
    padding: '12px',
    fontSize: '24px',
    border: '2px solid #e5e7eb',
    borderRadius: '8px',
    backgroundColor: 'white',
    cursor: 'pointer',
    transition: 'all 0.2s',
    outline: 'none'
  },
  emojiButtonActive: {
    borderColor: '#3b82f6',
    backgroundColor: '#dbeafe',
    transform: 'scale(1.1)'
  },
  message: {
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '20px',
    fontSize: '14px',
    fontWeight: '500'
  },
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
  },
  buttonPrimary: {
    padding: '12px 24px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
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
  contactsList: {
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
  contactInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1
  },
  contactIcon: {
    fontSize: '32px',
    minWidth: '40px',
    textAlign: 'center'
  },
  contactIconImg: {
    width: '40px',
    height: '40px',
    objectFit: 'contain',
    borderRadius: '8px',
    minWidth: '40px'
  },
  contactNombre: {
    display: 'block',
    fontSize: '14px',
    fontWeight: '600',
    color: '#111827',
    marginBottom: '4px'
  },
  contactValor: {
    margin: 0,
    fontSize: '13px',
    color: '#6b7280'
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

export default GestionarContactosPage;
