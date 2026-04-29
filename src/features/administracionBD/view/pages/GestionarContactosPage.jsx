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
import { buildImageUrl } from '../../../../shared/utils/imageTransform';
import styles from './GestionarContactosPage.styles';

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
                          src={buildImageUrl(contacto.urlIcono, 'medium')} 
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

export default GestionarContactosPage;
