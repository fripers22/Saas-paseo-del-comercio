/**
 * =========================================
 * VISTA ADMINISTRATIVA: Gestionar Contactos Empresa
 * =========================================
 * 
 * Formulario para crear y gestionar contactos de la empresa.
 * Permite agregar email, teléfono, dirección, etc., con iconos personalizados.
 * 
 * Estructura: src/features/administracionBD/view/pages/
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { clearContactosCache } from '../../../../shared/utils/cacheInvalidation';
import { toProxyUrl, isExternalStorageUrl, touchImageUrlsFromData } from '../../../../shared/utils/imageProxy';

const GestionarContactosPage = () => {
  const router = useRouter();
  
  const [contactos, setContactos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingContactos, setLoadingContactos] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    nombre: '',
    valor: '',
    urlIcono: ''
  });

  const [iconoFile, setIconoFile] = useState(null);
  const [iconoPreview, setIconoPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [iconoRemovidoUrl, setIconoRemovidoUrl] = useState(null); // 🗑️ Track icono eliminado manualmente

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

  // Cargar contactos existentes
  useEffect(() => {
    fetchContactos();
  }, []);

  const fetchContactos = async () => {
    console.log('🟢 [CONTACTOS PAGE] Cargando contactos...');
    try {
      setLoadingContactos(true);
      const response = await fetch('/api/contactos-empresa/get-all');
      const result = await response.json();

      console.log('🟢 [CONTACTOS PAGE] Respuesta de API:', result);

      if (result.success) {
        console.log('✅ [CONTACTOS PAGE] Contactos recibidos:', result.data?.length || 0);
        result.data?.forEach((c, idx) => {
          const urlIconoStr = typeof c.urlIcono === 'string' ? c.urlIcono : (c.urlIcono?.url_imagen ? String(c.urlIcono.url_imagen) : '');
          console.log(`  📞 Contacto ${idx + 1}:`, {
            id: c.id,
            nombre: c.nombre,
            urlIcono: c.urlIcono || 'NO TIENE',
            tipoIcono: urlIconoStr && urlIconoStr.startsWith('http') ? 'URL' : 'EMOJI'
          });
        });
        setContactos(result.data || []);
      }
    } catch (error) {
      console.error('❌ [CONTACTOS PAGE] Error cargando contactos:', error);
    } finally {
      setLoadingContactos(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Seleccionar icono predefinido
  const selectPredefinedIcon = (emoji) => {
    setFormData(prev => ({ ...prev, urlIcono: emoji }));
    setIconoFile(null);
    setIconoPreview('');
  };

  // Manejar selección de archivo de icono
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/svg+xml'];
    if (!validTypes.includes(file.type)) {
      setMessage({ 
        type: 'error', 
        text: '❌ Solo se permiten imágenes (JPG, PNG, WEBP, SVG)' 
      });
      return;
    }

    // Validar tamaño (2MB máximo)
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ 
        type: 'error', 
        text: '❌ La imagen no debe superar 2MB' 
      });
      return;
    }

    setIconoFile(file);
    setIconoPreview(URL.createObjectURL(file));
    setFormData(prev => ({ ...prev, urlIcono: '' })); // Limpiar emoji si hay archivo
  };

  // Subir imagen de icono al storage configurado
  const uploadIconoToStorage = async (file) => {
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    formDataUpload.append('folder', 'contactos-empresa/iconos');
    formDataUpload.append('metadata', JSON.stringify({ tipo: 'icono-contacto' }));

    const response = await fetch('/api/imagenes/upload', {
      method: 'POST',
      body: formDataUpload
    });

    if (!response.ok) {
      throw new Error('Error al subir imagen del icono');
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || 'Error al subir imagen');
    }

    return result.url || result.storage?.url || null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      let iconoUrl = formData.urlIcono;
      const iconoAnterior = formData.urlIcono; // 🗑️ Guardar referencia al icono anterior

      // Si hay archivo de icono, subirlo primero
      if (iconoFile) {
        iconoUrl = await uploadIconoToStorage(iconoFile);
        
        // 🗑️ Eliminar icono anterior de storage si existe y es una URL válida
        if (editingId && iconoAnterior && isExternalStorageUrl(iconoAnterior)) {
          try {
            console.log('🗑️ [LIMPIAR] Eliminando icono anterior:', iconoAnterior);
            await fetch('/api/imagenes/delete', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: iconoAnterior })
            });
            console.log('✅ [LIMPIAR] Icono anterior eliminado exitosamente');
          } catch (deleteError) {
            console.warn('⚠️ [LIMPIAR] Error eliminando icono anterior (no crítico):', deleteError);
            // No lanzar error - continuar con la actualización
          }
        }
      }

      // Crear o actualizar contacto
      const endpoint = editingId 
        ? `/api/contactos-empresa/update/${editingId}` 
        : '/api/contactos-empresa/create';
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: formData.nombre,
          valor: formData.valor,
          urlIcono: iconoUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        touchImageUrlsFromData(iconoAnterior, iconoUrl, result, contactos);

        setMessage({ 
          type: 'success', 
          text: editingId 
            ? '✅ Contacto actualizado exitosamente!' 
            : '✅ Contacto creado exitosamente!' 
        });
        
        // 🔄 Invalidar caché del footer para que obtenga datos frescos
        clearContactosCache();
        
        // 🗑️ Si el usuario quitó un icono de storage manualmente, eliminarlo ahora
        if (iconoRemovidoUrl) {
          try {
            console.log('🗑️ [LIMPIAR] Eliminando icono removido manualmente:', iconoRemovidoUrl);
            await fetch('/api/imagenes/delete', {
              method: 'DELETE',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: iconoRemovidoUrl })
            });
            console.log('✅ [LIMPIAR] Icono removido eliminado exitosamente');
          } catch (deleteError) {
            console.warn('⚠️ [LIMPIAR] Error eliminando icono removido (no crítico):', deleteError);
          }
        }
        
        // Resetear formulario
        setFormData({ nombre: '', valor: '', urlIcono: '' });
        setIconoFile(null);
        setIconoPreview('');
        setEditingId(null);
        setIconoRemovidoUrl(null); // 🗑️ Reset tracking

        // Recargar lista de contactos
        await fetchContactos();

        // Limpiar mensaje después de 3 segundos
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ 
          type: 'error', 
          text: `❌ Error: ${result.message}` 
        });
      }
    } catch (error) {
      setMessage({ 
        type: 'error', 
        text: `❌ Error: ${error.message}` 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (contacto) => {
    setFormData({
      nombre: contacto.nombre,
      valor: contacto.valor,
      urlIcono: contacto.urlIcono || ''
    });
    setEditingId(contacto.id);
    setIconoFile(null);
    setIconoRemovidoUrl(null); // 🗑️ Reset tracking al editar
    // 🔄 Mostrar preview de la imagen existente si es una URL (no emoji)
    const urlIconoStr = typeof contacto.urlIcono === 'string' ? contacto.urlIcono : (contacto.urlIcono?.url_imagen ? String(contacto.urlIcono.url_imagen) : '');
    setIconoPreview(
      urlIconoStr && urlIconoStr.startsWith('http') 
        ? urlIconoStr 
        : ''
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setFormData({ nombre: '', valor: '', urlIcono: '' });
    setEditingId(null);
    setIconoFile(null);
    setIconoPreview('');
    setIconoRemovidoUrl(null); // 🗑️ Reset tracking
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar este contacto?')) return;

    try {
      const response = await fetch(`/api/contactos-empresa/delete/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        touchImageUrlsFromData(result, contactos);

        setMessage({ type: 'success', text: 'Contacto eliminado' });
        
        // 🔄 Invalidar caché del footer para que obtenga datos frescos
        clearContactosCache();
        
        await fetchContactos();
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      } else {
        setMessage({ type: 'error', text: `Error: ${result.message}` });
      }
    } catch (error) {
      setMessage({ type: 'error', text: `Error: ${error.message}` });
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>📞 Gestionar Contactos de Empresa</h1>
          <p style={styles.subtitle}>Panel de administración - Información de contacto</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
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
