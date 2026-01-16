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

import React, { useState } from 'react';
import { useRouter } from 'next/router';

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
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
    if (!validTypes.includes(file.type)) {
      setMessage({ 
        type: 'error', 
        text: '❌ Solo se permiten imágenes (JPG, PNG, WEBP, AVIF)' 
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
    setSelectedExistingImage(e.target.value);
  };

  // Subir imagen a Contabo S3
  const uploadImageToContabo = async (file, tipo) => {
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

    // Retornar la URL (puede venir en result.url o result.contabo.url)
    return result.url || result.contabo?.url;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });
    setUploadProgress('');

    try {
      let iconoUrl = '';
      let fondoUrl = '';
      let productosFondoUrl = '';

      // PASO 1: Subir imagen del icono si existe
      if (iconoFile) {
        setUploadProgress('📤 Subiendo icono a Contabo...');
        iconoUrl = await uploadImageToContabo(iconoFile, 'principal');
      }

      // PASO 2: Subir imagen de fondo si existe
      if (fondoFile) {
        setUploadProgress('📤 Subiendo imagen de fondo a Contabo...');
        fondoUrl = await uploadImageToContabo(fondoFile, 'fondo');
      }

      // PASO 3: Gestionar imagen de fondo de productos
      if (productosFondoSource === 'upload' && productosFondoFile) {
        setUploadProgress('📤 Subiendo imagen de productos a Contabo...');
        productosFondoUrl = await uploadImageToContabo(productosFondoFile, 'productos_fondo');
      } else if (productosFondoSource === 'existing' && selectedExistingImage) {
        productosFondoUrl = selectedExistingImage;
      }

      // PASO 4: Crear plazoleta con las URLs
      setUploadProgress('💾 Guardando plazoleta en base de datos...');
      const response = await fetch('/api/plazoletas/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          iconoUrl,
          fondoUrl,
          productosFondoUrl
        })
      });

      const result = await response.json();

      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: '✅ Plazoleta creada exitosamente con imágenes!' 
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

        // Redirigir después de 2 segundos
        setTimeout(() => {
          router.push('/');
        }, 2000);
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
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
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
              Formatos: JPG, PNG, WEBP, AVIF. Máximo 5MB. Se subirá automáticamente a Contabo S3.
            </small>
          </div>

          {/* Subir Fondo */}
          <div style={styles.formGroup}>
            <label style={styles.label}>Imagen de Fondo</label>
            <div style={styles.fileInputWrapper}>
              <input
                type="file"
                id="fondoFile"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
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
              Formatos: JPG, PNG, WEBP, AVIF. Máximo 5MB. Se subirá automáticamente a Contabo S3.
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
                    accept="image/jpeg,image/jpg,image/png,image/webp,image/avif"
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
                    <img src={selectedExistingImage} alt="Vista previa" style={styles.previewImage} />
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                      {existingImages.find(img => img.value === selectedExistingImage)?.label}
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
              onClick={() => router.push('/')}
              style={styles.buttonSecondary}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              style={styles.buttonPrimary}
              disabled={loading}
            >
              {loading ? '⏳ Guardando...' : '💾 Crear Plazoleta'}
            </button>
          </div>
        </form>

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
