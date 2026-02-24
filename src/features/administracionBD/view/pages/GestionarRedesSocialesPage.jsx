/**
 * =========================================
 * VISTA ADMINISTRATIVA: Gestionar Redes Sociales
 * =========================================
 * 
 * Formulario para crear y gestionar redes sociales de la empresa.
 * Permite agregar Facebook, Instagram, WhatsApp, etc., con iconos personalizados.
 * 
 * Estructura: src/features/administracionBD/view/pages/
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { clearRedesSocialesCache } from '../../../../shared/utils/cacheInvalidation';
import { toProxyUrl, isExternalStorageUrl, touchImageUrlsFromData } from '../../../../shared/utils/imageProxy';

const GestionarRedesSocialesPage = () => {
  const router = useRouter();
  
  const [redesSociales, setRedesSociales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRedes, setLoadingRedes] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    nombre: '',
    linkRed: '',
    urlIcono: ''
  });

  const [iconoFile, setIconoFile] = useState(null);
  const [iconoPreview, setIconoPreview] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [iconoRemovidoUrl, setIconoRemovidoUrl] = useState(null); // 🗑️ Track icono eliminado manualmente

  // Cargar redes sociales existentes
  useEffect(() => {
    fetchRedesSociales();
  }, []);

  const fetchRedesSociales = async () => {
    console.log('🟣 [REDES PAGE] Cargando redes sociales...');
    try {
      setLoadingRedes(true);
      const response = await fetch('/api/redes-sociales/get-all');
      const result = await response.json();

      console.log('🟣 [REDES PAGE] Respuesta de API:', result);

      if (result.success) {
        console.log('✅ [REDES PAGE] Redes sociales recibidas:', result.data?.length || 0);
        result.data?.forEach((r, idx) => {
          console.log(`  📱 Red Social ${idx + 1}:`, {
            id: r.id,
            nombre: r.nombre,
            urlIcono: r.urlIcono || 'NO TIENE'
          });
        });
        setRedesSociales(result.data || []);
      }
    } catch (error) {
      console.error('❌ [REDES PAGE] Error cargando redes sociales:', error);
    } finally {
      setLoadingRedes(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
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
  };

  // Subir imagen de icono al storage configurado
  const uploadIconoToStorage = async (file) => {
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);
    formDataUpload.append('folder', 'redes-sociales/iconos');
    formDataUpload.append('metadata', JSON.stringify({ tipo: 'icono-red-social' }));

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

      // Crear o actualizar red social
      const endpoint = editingId 
        ? `/api/redes-sociales/update/${editingId}` 
        : '/api/redes-sociales/create';
      
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nombre: formData.nombre,
          linkRed: formData.linkRed,
          urlIcono: iconoUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        touchImageUrlsFromData(iconoAnterior, iconoUrl, result, redesSociales);

        setMessage({ 
          type: 'success', 
          text: editingId 
            ? '✅ Red social actualizada exitosamente!' 
            : '✅ Red social creada exitosamente!' 
        });
        
        // 🔄 Invalidar caché del footer para que obtenga datos frescos
        clearRedesSocialesCache();
        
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
        setFormData({ nombre: '', linkRed: '', urlIcono: '' });
        setIconoFile(null);
        setIconoPreview('');
        setEditingId(null);
        setIconoRemovidoUrl(null); // 🗑️ Reset tracking

        // Recargar lista de redes sociales
        await fetchRedesSociales();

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

  const handleEdit = (redSocial) => {
    setFormData({
      nombre: redSocial.nombre,
      linkRed: redSocial.linkRed,
      urlIcono: redSocial.urlIcono || ''
    });
    setEditingId(redSocial.id);
    setIconoFile(null);
    setIconoRemovidoUrl(null); // 🗑️ Reset tracking al editar
    // 🔄 Mostrar preview de la imagen existente si es una URL (no emoji)
    const urlIconoStr = typeof redSocial.urlIcono === 'string' ? redSocial.urlIcono : (redSocial.urlIcono?.url_imagen ? String(redSocial.urlIcono.url_imagen) : '');
    setIconoPreview(
      urlIconoStr && urlIconoStr.startsWith('http') 
        ? urlIconoStr 
        : ''
    );
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setFormData({ nombre: '', linkRed: '', urlIcono: '' });
    setEditingId(null);
    setIconoFile(null);
    setIconoPreview('');
    setIconoRemovidoUrl(null); // 🗑️ Reset tracking
  };

  const handleDelete = async (id) => {
    if (!confirm('¿Estás seguro de eliminar esta red social?')) return;

    try {
      const response = await fetch(`/api/redes-sociales/delete/${id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        touchImageUrlsFromData(result, redesSociales);

        setMessage({ type: 'success', text: 'Red social eliminada' });
        
        // 🔄 Invalidar caché del footer para que obtenga datos frescos
        clearRedesSocialesCache();
        
        await fetchRedesSociales();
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
                        onClick={() => handleEdit(red)}
                        style={styles.editButton}
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(red.id)}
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
    backgroundColor: '#8b5cf6',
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
