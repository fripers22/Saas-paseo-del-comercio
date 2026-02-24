/**
 * =========================================
 * VISTA ADMINISTRATIVA: Agregar Plazoleta
 * =========================================
 * 
 * Formulario para crear nuevas plazoletas con imágenes.
 * Permite gestionar plazoletas desde el panel administrativo.
 * 
 * Estructura: src/features/administracionBD/view/pages/
 */

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';

const AgregarPlazoletaPage = () => {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    slug: '',
    tipo_ubicacion: 'plazoleta'
  });

  const [iconoFile, setIconoFile] = useState(null);
  const [fondoFile, setFondoFile] = useState(null);
  const [productosFondoFile, setProductosFondoFile] = useState(null);
  const [iconoPreview, setIconoPreview] = useState('');
  const [fondoPreview, setFondoPreview] = useState('');
  const [productosFondoPreview, setProductosFondoPreview] = useState('');
  const [productosFondoSource, setProductosFondoSource] = useState('upload'); // 'upload' o 'existing'
  const [selectedExistingImage, setSelectedExistingImage] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState('');
  const [message, setMessage] = useState({ type: '', text: '' });

  const [plazoletas, setPlazoletas] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [originalImages, setOriginalImages] = useState({
    icono: '',
    fondo: '',
    productos: ''
  });

  // Imágenes existentes en /assets/categories/
  const existingImages = [
    { value: '/assets/categories/tecnologia.png', label: 'Tecnología' },
    { value: '/assets/categories/automotriz.png', label: 'Automotriz' },
    { value: '/assets/categories/moda.png', label: 'Moda' },
    { value: '/assets/categories/comidas.png', label: 'Alimentos' },
    { value: '/assets/categories/juguetes.png', label: 'Juguetería' },
    { value: '/assets/categories/belleza.jpeg', label: 'Belleza' },
    { value: '/assets/categories/deportes.jpeg', label: 'Deportes' },
    { value: '/assets/categories/hogar.jpeg', label: 'Hogar' },
    { value: '/assets/categories/salud.jpeg', label: 'Salud' },
    { value: '/assets/categories/servicios.jpeg', label: 'Servicios' }
  ];

  // Auto-generar slug desde el nombre
  const generateSlug = (nombre) => {
    return nombre
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // Remover acentos
      .replace(/[^a-z0-9\s-]/g, '') // Solo letras, números, espacios y guiones
      .trim()
      .replace(/\s+/g, '-'); // Espacios a guiones
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => {
      const newData = { ...prev, [name]: value };
      
      // Auto-generar slug cuando cambia el nombre
      if (name === 'nombre' && !prev.slug) {
        newData.slug = generateSlug(value);
      }
      
      return newData;
    });
  };

  // Manejar selección de archivos
  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      setMessage({ 
        type: 'error', 
        text: '❌ Solo se permiten imágenes (JPG, PNG, WEBP, AVIF, GIF)' 
      });
      return;
    }

    // Validar tamaño (5MB máximo)
    if (file.size > 5 * 1024 * 1024) {
      setMessage({ 
        type: 'error', 
        text: '❌ La imagen no debe superar 5MB' 
      });
      return;
    }

    // Guardar archivo
    if (type === 'icono') {
      setIconoFile(file);
      setIconoPreview(URL.createObjectURL(file));
    } else if (type === 'fondo') {
      setFondoFile(file);
      setFondoPreview(URL.createObjectURL(file));
    } else if (type === 'productos_fondo') {
      setProductosFondoFile(file);
      setProductosFondoPreview(URL.createObjectURL(file));
    }
  };

  // Manejar cambio de fuente de imagen de productos
  const handleProductosFondoSourceChange = (source) => {
    setProductosFondoSource(source);
    if (source === 'existing') {
      // Limpiar archivo subido
      setProductosFondoFile(null);
      setProductosFondoPreview('');
    } else {
      // Limpiar selección
      setSelectedExistingImage('');
    }
  };

  // Manejar selección de imagen existente
  const handleExistingImageChange = (e) => {
    const value = e.target.value;
    setSelectedExistingImage(value);
    setProductosFondoPreview(value ? selectBestImageUrl(value, 'large') : '');
  };

  const fetchPlazoletas = async () => {
    setListLoading(true);
    setListError('');
    try {
      const response = await fetch('/api/plazoletas/get-all?include_images=true&only_active=false');
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || 'Error al obtener plazoletas');
      }
      setPlazoletas(result.data || []);
    } catch (error) {
      setListError(error.message || 'Error al obtener plazoletas');
    } finally {
      setListLoading(false);
    }
  };

  useEffect(() => {
    fetchPlazoletas();
  }, []);

  const getPreviewUrl = (imageData, size = 'thumb') => {
    if (!imageData) return '';
    return selectBestImageUrl(imageData, size) || '';
  };

  const startEdit = (plazoleta) => {
    setEditingId(plazoleta.id);
    setFormData({
      nombre: plazoleta.nombre || '',
      descripcion: plazoleta.descripcion || '',
      slug: plazoleta.slug || '',
      tipo_ubicacion: plazoleta.tipo_ubicacion || 'plazoleta'
    });

    const iconUrl = getPreviewUrl(plazoleta.url_imagen, 'thumb');
    const fondoUrl = getPreviewUrl(plazoleta.backgroundImage, 'large');
    const productosUrlPreview = getPreviewUrl(plazoleta.productsBackgroundImage, 'large');
    const productosUrlOriginal = plazoleta.productsBackgroundImage?.url_imagen || '';
    const iconoOriginal = plazoleta.url_imagen?.url_imagen || '';
    const fondoOriginal = plazoleta.backgroundImage?.url_imagen || '';

    setIconoFile(null);
    setFondoFile(null);
    setProductosFondoFile(null);

    setIconoPreview(iconUrl);
    setFondoPreview(fondoUrl);
    setOriginalImages({
      icono: iconoOriginal,
      fondo: fondoOriginal,
      productos: productosUrlOriginal
    });

    if (productosUrlOriginal || productosUrlPreview) {
      setProductosFondoSource('existing');
      setSelectedExistingImage(productosUrlOriginal || '');
      setProductosFondoPreview(productosUrlPreview);
    } else {
      setProductosFondoSource('upload');
      setSelectedExistingImage('');
      setProductosFondoPreview('');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      nombre: '',
      descripcion: '',
      slug: '',
      tipo_ubicacion: 'plazoleta'
    });
    setIconoFile(null);
    setFondoFile(null);
    setProductosFondoFile(null);
    setIconoPreview('');
    setFondoPreview('');
    setProductosFondoPreview('');
    setProductosFondoSource('upload');
    setSelectedExistingImage('');
    setOriginalImages({
      icono: '',
      fondo: '',
      productos: ''
    });
  };

  const deletePlazoleta = async (plazoletaId) => {
    const confirmed = window.confirm('Deseas eliminar esta plazoleta? Esta accion no se puede deshacer.');
    if (!confirmed) return;

    setDeletingId(plazoletaId);
    try {
      const response = await fetch(`/api/plazoletas/${plazoletaId}`, {
        method: 'DELETE'
      });
      const result = await response.json();
      if (!result.success) {
        throw new Error(result.message || 'Error al eliminar plazoleta');
      }
      await fetchPlazoletas();
    } catch (error) {
      setListError(error.message || 'Error al eliminar plazoleta');
    } finally {
      setDeletingId(null);
    }
  };

  // Subir imagen al storage activo
  const uploadImageToStorage = async (file, tipo) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', 'plazoletas');
    formData.append('metadata', JSON.stringify({ tipo }));

    const response = await fetch('/api/imagenes/upload', {
      method: 'POST',
      body: formData
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Error al subir imagen ${tipo}: ${response.status}`);
    }

    const result = await response.json();
    if (!result.success) {
      throw new Error(result.error || `Error al subir imagen ${tipo}`);
    }

    const urlImagen = result.url || result.storage?.url;
    return {
      url_imagen: urlImagen,
      url_thumb: result.url_thumb || result.storage?.variants?.thumb?.url || null,
      url_medium: result.url_medium || result.storage?.variants?.medium?.url || null,
      url_large: result.url_large || result.storage?.variants?.large?.url || null,
      variantes: result.variantes || result.storage?.variants || null
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    setUploadProgress('');

    try {
      const isEditing = !!editingId;
      let iconoData = null;
      let fondoData = null;
      let productosFondoData = null;

      // PASO 1: Subir imagen del icono si existe
      if (iconoFile) {
        setUploadProgress('📤 Subiendo icono...');
        iconoData = await uploadImageToStorage(iconoFile, 'principal');
      }

      // PASO 2: Subir imagen de fondo si existe
      if (fondoFile) {
        setUploadProgress('📤 Subiendo imagen de fondo...');
        fondoData = await uploadImageToStorage(fondoFile, 'fondo');
      }

      // PASO 3: Gestionar imagen de fondo de productos
      if (productosFondoSource === 'upload' && productosFondoFile) {
        setUploadProgress('📤 Subiendo imagen de productos...');
        productosFondoData = await uploadImageToStorage(productosFondoFile, 'productos_fondo');
      } else if (productosFondoSource === 'existing' && selectedExistingImage) {
        const shouldUpdate = !isEditing || selectedExistingImage !== originalImages.productos;
        if (shouldUpdate) {
          productosFondoData = { url_imagen: selectedExistingImage };
        }
      }

      // PASO 4: Crear o actualizar plazoleta con las URLs
      setUploadProgress(isEditing ? '💾 Guardando cambios...' : '💾 Guardando plazoleta en base de datos...');
      const payload = {
        ...formData
      };

      if (iconoData?.url_imagen) {
        payload.iconoData = iconoData;
        payload.iconoUrl = iconoData.url_imagen;
      }
      if (fondoData?.url_imagen) {
        payload.fondoData = fondoData;
        payload.fondoUrl = fondoData.url_imagen;
      }
      if (productosFondoData?.url_imagen) {
        payload.productosFondoData = productosFondoData;
        payload.productosFondoUrl = productosFondoData.url_imagen;
      }

      const response = await fetch(
        isEditing ? `/api/plazoletas/${editingId}` : '/api/plazoletas/create',
        {
          method: isEditing ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload)
        }
      );

      const result = await response.json();

      if (result.success) {
        touchImageUrlsFromData(
          originalImages,
          iconoData,
          fondoData,
          productosFondoData,
          selectedExistingImage,
          result,
          plazoletas
        );

        setMessage({
          type: 'success',
          text: isEditing
            ? '✅ Plazoleta actualizada exitosamente!'
            : '✅ Plazoleta creada exitosamente con imágenes!'
        });
        
        // Resetear formulario
        setFormData({
          nombre: '',
          descripcion: '',
          slug: '',
          tipo_ubicacion: 'plazoleta'
        });
        setIconoFile(null);
        setFondoFile(null);
        setProductosFondoFile(null);
        setIconoPreview('');
        setFondoPreview('');
        setProductosFondoPreview('');
        setProductosFondoSource('upload');
        setSelectedExistingImage('');
        setUploadProgress('');
        setEditingId(null);
        setOriginalImages({
          icono: '',
          fondo: '',
          productos: ''
        });

        await fetchPlazoletas();
        if (!isEditing) {
          // Redirigir después de 2 segundos
          setTimeout(() => {
            router.push('/');
          }, 2000);
        }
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
      setUploadProgress('');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <h1 style={styles.title}>🏢 Agregar Nueva Plazoleta</h1>
          <p style={styles.subtitle}>Panel de administración - Gestión de plazoletas</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Nombre */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Nombre <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              required
              placeholder="Ej: Tecnología"
              style={styles.input}
            />
          </div>

          {/* Descripción */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Descripción</label>
            <textarea
              name="descripcion"
              value={formData.descripcion}
              onChange={handleInputChange}
              placeholder="Ej: Productos electrónicos y gadgets"
              rows={3}
              style={{ ...styles.input, ...styles.textarea }}
            />
          </div>

          {/* Slug */}
          <div style={styles.formGroup}>
            <label style={styles.label}>
              Slug (URL-friendly) <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              name="slug"
              value={formData.slug}
              onChange={handleInputChange}
              required
              placeholder="Ej: technology"
              style={styles.input}
            />
            <small style={styles.hint}>
              Se genera automáticamente desde el nombre, pero puedes editarlo
            </small>
          </div>

          {/* Tipo de Ubicación */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Tipo de Ubicación</label>
            <select
              name="tipo_ubicacion"
              value={formData.tipo_ubicacion}
              onChange={handleInputChange}
              style={styles.input}
            >
              <option value="plazoleta">Plazoleta</option>
              <option value="categoria">Categoría</option>
            </select>
          </div>

          {/* Subir Icono */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Icono (Principal)</label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="iconoFile"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/gif"
                onChange={(e) => handleFileChange(e, 'icono')}
                style={styles.fileInput}
              />
              <label htmlFor="iconoFile" style={styles.fileLabel}>
                📁 {iconoFile ? iconoFile.name : 'Seleccionar imagen del icono'}
              </label>
            </div>
            {iconoPreview && (
              <div style={styles.imagePreview}>
                <img src={iconoPreview} alt="Vista previa icono" style={styles.previewImage} />
                <button
                  type="button"
                  onClick={() => {
                    setIconoFile(null);
                    setIconoPreview('');
                  }}
                  style={styles.removeButton}
                >
                  ✕ Quitar
                </button>
              </div>
            )}
            <small style={styles.hint}>
              Formatos: JPG, PNG, WEBP, AVIF, GIF. Máximo 5MB. Se subirá automáticamente al almacenamiento.
            </small>
          </div>

          {/* Subir Fondo */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Imagen de Fondo</label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="fondoFile"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/gif"
                onChange={(e) => handleFileChange(e, 'fondo')}
                style={styles.fileInput}
              />
              <label htmlFor="fondoFile" style={styles.fileLabel}>
                📁 {fondoFile ? fondoFile.name : 'Seleccionar imagen de fondo'}
              </label>
            </div>
            {fondoPreview && (
              <div style={styles.imagePreview}>
                <img src={fondoPreview} alt="Vista previa fondo" style={styles.previewImage} />
                <button
                  type="button"
                  onClick={() => {
                    setFondoFile(null);
                    setFondoPreview('');
                  }}
                  style={styles.removeButton}
                >
                  ✕ Quitar
                </button>
              </div>
            )}
            <small style={styles.hint}>
              Formatos: JPG, PNG, WEBP, AVIF, GIF. Máximo 5MB. Se subirá automáticamente al almacenamiento.
            </small>
          </div>

          {/* Imagen de Fondo de Productos */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Imagen de Fondo de Productos</label>
            
            {/* Selector de fuente */}
            <div style={styles.radioGroup}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="productosFondoSource"
                  value="upload"
                  checked={productosFondoSource === 'upload'}
                  onChange={() => handleProductosFondoSourceChange('upload')}
                  style={styles.radioInput}
                />
                Subir nueva imagen
              </label>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="productosFondoSource"
                  value="existing"
                  checked={productosFondoSource === 'existing'}
                  onChange={() => handleProductosFondoSourceChange('existing')}
                  style={styles.radioInput}
                />
                Usar imagen existente
              </label>
            </div>

            {/* Subir nueva imagen */}
            {productosFondoSource === 'upload' && (
              <>
                <div style={styles.fileInputWrapper}>
                  <input
                    type="file"
                    id="productosFondoFile"
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/avif,image/gif"
                    onChange={(e) => handleFileChange(e, 'productos_fondo')}
                    style={styles.fileInput}
                  />
                  <label htmlFor="productosFondoFile" style={styles.fileLabel}>
                    📁 {productosFondoFile ? productosFondoFile.name : 'Seleccionar imagen de productos'}
                  </label>
                </div>
                {productosFondoPreview && (
                  <div style={styles.imagePreview}>
                    <img src={productosFondoPreview} alt="Vista previa productos fondo" style={styles.previewImage} />
                    <button
                      type="button"
                      onClick={() => {
                        setProductosFondoFile(null);
                        setProductosFondoPreview('');
                      }}
                      style={styles.removeButton}
                    >
                      ✕ Quitar
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Seleccionar imagen existente */}
            {productosFondoSource === 'existing' && (
              <>
                <select
                  value={selectedExistingImage}
                  onChange={handleExistingImageChange}
                  style={styles.input}
                >
                  <option value="">-- Selecciona una imagen --</option>
                  {existingImages.map((img) => (
                    <option key={img.value} value={img.value}>
                      {img.label}
                    </option>
                  ))}
                </select>
                {selectedExistingImage && (
                  <div style={styles.imagePreview}>
                    <img
                      src={productosFondoPreview || selectedExistingImage}
                      alt="Vista previa"
                      style={styles.previewImage}
                    />
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                      {existingImages.find(img => img.value === selectedExistingImage)?.label || 'Imagen actual'}
                    </span>
                  </div>
                )}
              </>
            )}

            <small style={styles.hint}>
              Esta imagen se mostrará como fondo en la sección de productos de la plazoleta.
            </small>
          </div>

          {/* Progreso de subida */}
          {uploadProgress && (
            <div style={styles.progressMessage}>
              {uploadProgress}
            </div>
          )}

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
              onClick={() => (editingId ? cancelEdit() : router.push('/'))}
              style={styles.buttonSecondary}
              disabled={loading}
            >
              {editingId ? 'Cancelar edicion' : 'Cancelar'}
            </button>
            <button
              type="submit"
              style={styles.buttonPrimary}
              disabled={loading}
            >
              {loading ? '⏳ Guardando...' : (editingId ? '💾 Guardar cambios' : '💾 Crear Plazoleta')}
            </button>
          </div>
        </form>

        {/* Listado de plazoletas */}
        <div style={styles.listSection}>
          <div style={styles.listHeader}>
            <h3 style={styles.listTitle}>Plazoletas existentes</h3>
            <button type="button" onClick={fetchPlazoletas} style={styles.refreshButton}>
              Actualizar
            </button>
          </div>
          {listError && (
            <div style={styles.listError}>{listError}</div>
          )}
          {listLoading ? (
            <div style={styles.listLoading}>Cargando plazoletas...</div>
          ) : (
            <div style={styles.listGrid}>
              {plazoletas.map((plazoleta) => {
                const iconUrl = plazoleta.url_imagen
                  ? selectBestImageUrl(plazoleta.url_imagen, 'thumb')
                  : '';
                return (
                  <div key={plazoleta.id} style={styles.listItem}>
                    <div style={styles.listItemHeader}>
                      <div style={styles.listItemInfo}>
                        <div style={styles.listItemIcon}>
                          {iconUrl ? (
                            <img src={iconUrl} alt={plazoleta.nombre} style={styles.listItemIconImg} />
                          ) : (
                            <div style={styles.listItemIconPlaceholder} />
                          )}
                        </div>
                        <div>
                          <div style={styles.listItemName}>{plazoleta.nombre}</div>
                          <div style={styles.listItemMeta}>{plazoleta.slug} | {plazoleta.tipo_ubicacion}</div>
                        </div>
                      </div>
                      <div style={styles.listItemActions}>
                        <button type="button" onClick={() => startEdit(plazoleta)} style={styles.actionButton}>
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => deletePlazoleta(plazoleta.id)}
                          style={styles.deleteButton}
                          disabled={deletingId === plazoleta.id}
                        >
                          {deletingId === plazoleta.id ? 'Eliminando...' : 'Eliminar'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Vista previa */}
        {(formData.nombre || iconoPreview) && (
          <div style={styles.preview}>
            <h3 style={styles.previewTitle}>Vista Previa</h3>
            <div style={styles.previewCard}>
              {iconoPreview && (
                <img 
                  src={iconoPreview} 
                  alt={formData.nombre}
                  style={styles.previewIcon}
                />
              )}
              <div>
                <h4 style={styles.previewName}>{formData.nombre || 'Sin nombre'}</h4>
                <p style={styles.previewDesc}>{formData.descripcion || 'Sin descripción'}</p>
                <code style={styles.previewSlug}>/{formData.slug || 'sin-slug'}</code>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// Estilos inline para mantener todo en un solo archivo temporal
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f3f4f6',
    padding: '20px',
    fontFamily: 'system-ui, -apple-system, sans-serif'
  },
  card: {
    maxWidth: '800px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden'
  },
  header: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
    padding: '30px'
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
  textarea: {
    resize: 'vertical',
    minHeight: '80px',
    fontFamily: 'inherit'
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
  listSection: {
    padding: '30px',
    borderTop: '2px solid #e5e7eb'
  },
  listHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '16px'
  },
  listTitle: {
    margin: 0,
    fontSize: '18px',
    fontWeight: '700',
    color: '#111827'
  },
  refreshButton: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: '12px'
  },
  listError: {
    padding: '10px 12px',
    borderRadius: '8px',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    border: '1px solid #fecaca',
    marginBottom: '12px',
    fontSize: '13px'
  },
  listLoading: {
    padding: '12px 0',
    color: '#6b7280',
    fontSize: '13px'
  },
  listGrid: {
    display: 'grid',
    gap: '12px'
  },
  listItem: {
    border: '1px solid #e5e7eb',
    borderRadius: '10px',
    padding: '12px',
    backgroundColor: '#ffffff'
  },
  listItemHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '12px'
  },
  listItemInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  listItemIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '10px',
    overflow: 'hidden',
    backgroundColor: '#f3f4f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  listItemIconImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  listItemIconPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: '#e5e7eb'
  },
  listItemName: {
    fontWeight: '600',
    color: '#111827'
  },
  listItemMeta: {
    fontSize: '12px',
    color: '#6b7280'
  },
  listItemActions: {
    display: 'flex',
    gap: '8px'
  },
  actionButton: {
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: '12px'
  },
  deleteButton: {
    padding: '8px 10px',
    borderRadius: '8px',
    border: '1px solid #ef4444',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    cursor: 'pointer',
    fontSize: '12px'
  },
  editForm: {
    marginTop: '12px',
    paddingTop: '12px',
    borderTop: '1px solid #e5e7eb'
  },
  editGrid: {
    display: 'grid',
    gap: '10px',
    gridTemplateColumns: '1fr 1fr 1fr'
  },
  editInput: {
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    fontSize: '13px'
  },
  editTextarea: {
    width: '100%',
    marginTop: '10px',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    fontSize: '13px',
    resize: 'vertical'
  },
  editActions: {
    marginTop: '10px',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px'
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end'
  },
  buttonPrimary: {
    padding: '12px 24px',
    backgroundColor: '#667eea',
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
  preview: {
    borderTop: '2px solid #e5e7eb',
    padding: '20px 30px',
    backgroundColor: '#f9fafb'
  },
  previewTitle: {
    margin: '0 0 15px 0',
    fontSize: '16px',
    fontWeight: '600',
    color: '#374151'
  },
  previewCard: {
    display: 'flex',
    gap: '15px',
    alignItems: 'center',
    padding: '15px',
    backgroundColor: 'white',
    borderRadius: '8px',
    border: '2px solid #e5e7eb'
  },
  previewIcon: {
    width: '60px',
    height: '60px',
    objectFit: 'contain',
    borderRadius: '8px'
  },
  previewName: {
    margin: '0 0 5px 0',
    fontSize: '16px',
    fontWeight: '600',
    color: '#111827'
  },
  previewDesc: {
    margin: '0 0 8px 0',
    fontSize: '13px',
    color: '#6b7280'
  },
  previewSlug: {
    fontSize: '12px',
    color: '#667eea',
    backgroundColor: '#ede9fe',
    padding: '4px 8px',
    borderRadius: '4px',
    fontFamily: 'monospace'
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
    width: '80px',
    height: '80px',
    objectFit: 'cover',
    borderRadius: '8px',
    border: '2px solid #e5e7eb'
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
  progressMessage: {
    padding: '12px 16px',
    backgroundColor: '#dbeafe',
    color: '#1e40af',
    borderRadius: '8px',
    marginBottom: '12px',
    fontSize: '14px',
    fontWeight: '500',
    textAlign: 'center'
  },
  radioGroup: {
    display: 'flex',
    gap: '20px',
    marginBottom: '15px',
    padding: '10px',
    backgroundColor: '#f9fafb',
    borderRadius: '8px',
    border: '1px solid #e5e7eb'
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#374151',
    cursor: 'pointer',
    fontWeight: '500'
  },
  radioInput: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
    accentColor: '#667eea'
  }
};

export default AgregarPlazoletaPage;
