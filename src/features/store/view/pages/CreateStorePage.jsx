import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import './CreateStorePage.css';

export function CreateStorePage() {
  const navigate = useNavigate();
  const [storeData, setStoreData] = useState({
    name: '',
    description: '',
    category: '',
    logo: '',
    banner: '',
    contactEmail: '',
    contactPhone: '',
    socialMedia: {
      instagram: '',
      facebook: '',
      tiktok: ''
    }
  });

  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [newStoreId, setNewStoreId] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    'Moda y Accesorios',
    'Belleza y Cuidado Personal',
    'Hogar y Decoración',
    'Tecnología',
    'Alimentos y Bebidas',
    'Arte y Manualidades',
    'Juguetes y Niños',
    'Deportes',
    'Libros y Papelería',
    'Otros'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSocialMediaChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [name]: value
      }
    }));
  };

  // Función para manejar subida de logo
  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tamaño máximo (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setStoreData(prev => ({
          ...prev,
          logo: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Función para manejar subida de banner
  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validar tamaño máximo (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      // Validar tipo de archivo
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result);
        setStoreData(prev => ({
          ...prev,
          banner: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    const errors = [];
    
    if (!storeData.name.trim()) {
      errors.push('El nombre de la tienda es requerido');
    }
    
    if (!storeData.description.trim()) {
      errors.push('La descripción es requerida');
    }
    
    if (!storeData.category) {
      errors.push('La categoría es requerida');
    }
    
    if (!storeData.contactEmail.trim()) {
      errors.push('El email de contacto es requerido');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
      errors.push('El email no es válido');
    }
    
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    setLoading(true);
    
    // Verificar si ya tiene una tienda
    const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
    
    if (existingStores.length > 0) {
      setShowReplaceModal(true);
      setLoading(false);
      return;
    }
    
    createNewStore();
  };

  const createNewStore = () => {
    try {
      // Crear un ID único para la tienda
      const storeId = 'store_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      // Crear objeto de tienda completo
      const newStore = {
        id: storeId,
        ...storeData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Guardar en localStorage
      localStorage.setItem(`store_${storeId}`, JSON.stringify(newStore));
      
      // Guardar también en una lista de todas las tiendas del usuario
      const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
      userStores.push(newStore);
      localStorage.setItem('userStores', JSON.stringify(userStores));
      
      // Crear un array vacío para los productos de esta tienda
      localStorage.setItem(`products_${storeId}`, JSON.stringify([]));
      
      setNewStoreId(storeId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error creating store:', error);
      alert('❌ Error al crear la tienda. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleReplaceStore = () => {
    try {
      const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
      
      if (existingStores.length > 0) {
        const oldStore = existingStores[0];
        // Eliminar tienda anterior
        localStorage.removeItem(`store_${oldStore.id}`);
        localStorage.removeItem(`products_${oldStore.id}`);
      }
      
      createNewStore();
      setShowReplaceModal(false);
      
    } catch (error) {
      console.error('Error replacing store:', error);
      alert('❌ Error al reemplazar la tienda.');
    }
  };

  // Función para generar una tienda de ejemplo con datos prellenados
  const fillExampleData = () => {
    setStoreData({
      name: 'Boutique de Moda Elegante',
      description: 'Tienda especializada en moda contemporánea y accesorios exclusivos. Ofrecemos prendas de calidad diseñadas para personas con estilo único que buscan destacar en cualquier ocasión.',
      category: 'Moda y Accesorios',
      logo: '',
      banner: '',
      contactEmail: 'ventas@boutiqueelegante.com',
      contactPhone: '+34 912 345 678',
      socialMedia: {
        instagram: 'boutique_elegante',
        facebook: 'BoutiqueEleganteOficial',
        tiktok: 'boutiqueelegante'
      }
    });
  };

  const clearForm = () => {
    setStoreData({
      name: '',
      description: '',
      category: '',
      logo: '',
      banner: '',
      contactEmail: '',
      contactPhone: '',
      socialMedia: {
        instagram: '',
        facebook: '',
        tiktok: ''
      }
    });
    setLogoPreview('');
    setBannerPreview('');
  };

  const handleGoToStore = () => {
    setShowSuccessModal(false);
    // Redirigir al dashboard en lugar de vista de tienda
    navigate('/dashboard');
  };

  const handleAddProducts = () => {
    setShowSuccessModal(false);
    // Redirigir al home por ahora (crear-producto no está migrado)
    navigate('/');
  };

  return (
    <>
      <div className="create-store-container">
        <div className="create-store-header">
          <h1>🎪 Crea tu Tienda Virtual</h1>
          <p>Comparte tus productos con el mundo en nuestro centro comercial virtual</p>
          <div className="header-actions">
            <button 
              type="button" 
              className="btn-example"
              onClick={fillExampleData}
              title="Ver ejemplo de tienda"
            >
              📋 Ver Ejemplo
            </button>
            <button 
              type="button" 
              className="btn-clear"
              onClick={clearForm}
              title="Limpiar formulario"
            >
              🗑️ Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-store-form">
          <div className="form-section">
            <h2>🏪 Información Básica</h2>
            
            <div className="form-group">
              <label htmlFor="name">Nombre de la Tienda *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={storeData.name}
                onChange={handleChange}
                placeholder="Ej: Boutique Elegante, Tech Store, Dulces Artesanales..."
                required
                maxLength={50}
              />
              <small className="form-help">Elige un nombre atractivo y memorable (máx. 50 caracteres)</small>
              <div className="char-counter">
                {storeData.name.length}/50
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Descripción *</label>
              <textarea
                id="description"
                name="description"
                value={storeData.description}
                onChange={handleChange}
                placeholder="Describe tu tienda, qué productos ofreces, tu misión, valores, historia..."
                rows="4"
                required
                maxLength={500}
              />
              <small className="form-help">Esta descripción aparecerá en la página principal de tu tienda</small>
              <div className="char-counter">
                {storeData.description.length}/500
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Categoría *</label>
              <select
                id="category"
                name="category"
                value={storeData.category}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <small className="form-help">Ayuda a los clientes a encontrar tu tienda más fácilmente</small>
            </div>
          </div>

          <div className="form-section">
            <h2>📞 Información de Contacto</h2>
            
            <div className="form-group">
              <label htmlFor="contactEmail">Email de Contacto *</label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={storeData.contactEmail}
                onChange={handleChange}
                placeholder="contacto@mitienda.com"
                required
              />
              <small className="form-help">Los clientes usarán este email para contactarte</small>
            </div>

            <div className="form-group">
              <label htmlFor="contactPhone">Teléfono (opcional)</label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={storeData.contactPhone}
                onChange={handleChange}
                placeholder="+34 123 456 789"
                pattern="[+]?[0-9\s\-]+"
              />
              <small className="form-help">Para que los clientes puedan llamarte si lo prefieren</small>
            </div>
          </div>

          <div className="form-section">
            <h2>📱 Redes Sociales (opcional)</h2>
            <p className="section-subtitle">Conecta tus redes sociales para que los clientes puedan seguirte</p>
            
            <div className="form-group">
              <label htmlFor="instagram">Instagram</label>
              <div className="social-input">
                <span className="social-prefix">@</span>
                <input
                  type="text"
                  id="instagram"
                  name="instagram"
                  value={storeData.socialMedia.instagram}
                  onChange={handleSocialMediaChange}
                  placeholder="tu_usuario"
                />
              </div>
              <small className="form-help">Solo el nombre de usuario, sin @</small>
            </div>

            <div className="form-group">
              <label htmlFor="facebook">Facebook</label>
              <div className="social-input">
                <span className="social-prefix">fb.com/</span>
                <input
                  type="text"
                  id="facebook"
                  name="facebook"
                  value={storeData.socialMedia.facebook}
                  onChange={handleSocialMediaChange}
                  placeholder="tu-pagina"
                />
              </div>
              <small className="form-help">Solo el nombre de la página, sin la URL completa</small>
            </div>

            <div className="form-group">
              <label htmlFor="tiktok">TikTok</label>
              <div className="social-input">
                <span className="social-prefix">@</span>
                <input
                  type="text"
                  id="tiktok"
                  name="tiktok"
                  value={storeData.socialMedia.tiktok}
                  onChange={handleSocialMediaChange}
                  placeholder="tu_usuario"
                />
              </div>
              <small className="form-help">Solo el nombre de usuario, sin @</small>
            </div>
          </div>

          <div className="form-section">
            <h2>🖼️ Imágenes de la Tienda</h2>
            <p className="section-subtitle">Sube imágenes para personalizar tu tienda (opcional, máximo 5MB cada una)</p>
            
            <div className="image-upload-group">
              <div className="image-upload">
                <label>Logo de la Tienda</label>
                <div className="upload-area">
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Logo preview" className="image-preview" />
                      <p className="upload-success">✓ Logo subido</p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                      <p>Arrastra o haz clic para subir</p>
                      <p className="upload-hint">Recomendado: Cuadrado, mínimo 400x400 px</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleLogoUpload}
                  />
                </div>
                {logoPreview && (
                  <button 
                    type="button" 
                    className="btn-remove"
                    onClick={() => {
                      setLogoPreview('');
                      setStoreData(prev => ({ ...prev, logo: '' }));
                    }}
                  >
                    ✕ Eliminar logo
                  </button>
                )}
              </div>

              <div className="image-upload">
                <label>Banner de la Tienda</label>
                <div className="upload-area">
                  {bannerPreview ? (
                    <>
                      <img src={bannerPreview} alt="Banner preview" className="image-preview" />
                      <p className="upload-success">✓ Banner subido</p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
                      <p>Arrastra o haz clic para subir</p>
                      <p className="upload-hint">Recomendado: 1200x300 px</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleBannerUpload}
                  />
                </div>
                {bannerPreview && (
                  <button 
                    type="button" 
                    className="btn-remove"
                    onClick={() => {
                      setBannerPreview('');
                      setStoreData(prev => ({ ...prev, banner: '' }));
                    }}
                  >
                    ✕ Eliminar banner
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-summary">
            <h3>📋 Resumen de tu Tienda</h3>
            <div className="summary-content">
              <div className="summary-item">
                <span className="summary-label">Nombre:</span>
                <span className="summary-value">{storeData.name || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Categoría:</span>
                <span className="summary-value">{storeData.category || 'No seleccionada'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Email:</span>
                <span className="summary-value">{storeData.contactEmail || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Imágenes:</span>
                <span className="summary-value">
                  {(logoPreview ? 'Logo ' : '') + (bannerPreview ? 'Banner' : '') || 'Ninguna'}
                </span>
              </div>
            </div>
          </div>

          <div className="form-notice">
            <div className="notice-icon">💾</div>
            <div className="notice-content">
              <h3>Modo Estático - Información Importante</h3>
              <p>Tu tienda se guardará en tu navegador (localStorage). Para acceder a ella más tarde, usa el mismo navegador y dispositivo.</p>
              <p>En una versión con backend, esta información se guardaría en un servidor seguro con copias de seguridad.</p>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading || !storeData.name || !storeData.description || !storeData.category || !storeData.contactEmail}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creando...
                </>
              ) : (
                '🎉 Crear Mi Tienda'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Modal de éxito */}
      <ConfirmModal
        isOpen={showSuccessModal}
        onClose={handleGoToStore}
        onConfirm={handleGoToStore}
        title="✅ ¡Tienda Creada!"
        type="success"
        confirmText="Ir a Mi Tienda"
        cancelText="Agregar Productos"
        onCancel={handleAddProducts}
        message={
          <>
            <p><strong>¡Felicidades! Tu tienda ha sido creada exitosamente.</strong></p>
            <p style={{ margin: '15px 0' }}>Nombre: <strong style={{ color: '#c9a227' }}>{storeData.name}</strong></p>
            
            <div style={{ background: 'rgba(201, 162, 39, 0.05)', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
              <p style={{ marginBottom: '10px' }}><strong>¿Qué sigue?</strong></p>
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#c9a227' }}>🏪</span>
                  <span>Personalizar el diseño de tu tienda</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#c9a227' }}>📦</span>
                  <span>Agregar tus productos</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#c9a227' }}>📱</span>
                  <span>Compartir con tus clientes</span>
                </div>
              </div>
            </div>
            
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginTop: '15px' }}>
              ⚡ Tu tienda se guardó en tu navegador. ¡No cierres esta pestaña!
            </p>
          </>
        }
      />

      {/* Modal para reemplazar tienda existente */}
      <ConfirmModal
        isOpen={showReplaceModal}
        onClose={() => setShowReplaceModal(false)}
        onConfirm={handleReplaceStore}
        title="⚠️ Ya Tienes una Tienda"
        type="warning"
        confirmText="Sí, Reemplazar"
        cancelText="Cancelar"
        message={
          <>
            <p><strong>Ya tienes una tienda creada en este navegador.</strong></p>
            <p style={{ margin: '15px 0' }}>¿Deseas reemplazarla con esta nueva tienda?</p>
            
            <div style={{ background: 'rgba(255, 152, 0, 0.05)', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
              <p style={{ marginBottom: '10px', color: '#FF9800' }}><strong>Esto eliminará:</strong></p>
              <div style={{ textAlign: 'left' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#FF9800' }}>🏪</span>
                  <span>Tu tienda actual y su configuración</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                  <span style={{ color: '#FF9800' }}>📦</span>
                  <span>Todos los productos asociados</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#FF9800' }}>📊</span>
                  <span>Estadísticas e información guardada</span>
                </div>
              </div>
            </div>
            
            <p style={{ color: '#FF9800', fontWeight: 'bold', fontSize: '1.1rem' }}>
              ⚠️ Esta acción NO se puede deshacer.
            </p>
          </>
        }
      />
    </>
  );
}

export default CreateStorePage;
