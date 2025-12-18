'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { useTheme } from '../../../../shared/context/ThemeContext';
// Importar datos desde archivo externo
import {
  productCategories,
  productStatusOptions,
  initialProductData,
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails
} from '../../data/productData';

export function CreateProductPage() {
  const navigate = useNavigate();
  
  // ========== USAR TEMA GLOBAL ==========
  const { theme, toggleTheme, isDark } = useTheme();
  
  // ========== BACKGROUND DINÁMICO SEGÚN TEMA GLOBAL ==========
  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? 'linear-gradient(135deg, #121212 0%, #1e1e1e 100%)'
      : ' url(/assets/ImagesBackgroundHome/difuminada2.png)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background 0.3s ease'
  };
  
  // ========== ESTADOS PRINCIPALES ==========
  const [productData, setProductData] = useState(initialProductData);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showExampleModal, setShowExampleModal] = useState(false);
  const [showClearFormModal, setShowClearFormModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false); // Nuevo estado para modal de seguridad
  const [newProductId, setNewProductId] = useState('');
  const [storeId, setStoreId] = useState('');

  // ========== SISTEMA 1: ETIQUETAS SIMPLES ==========
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  const tagIdCounter = useRef(1);

  // ========== SISTEMA 2: DETALLES PERSONALIZADOS ==========
  const [customDetails, setCustomDetails] = useState([]);
  const [newDetailTitle, setNewDetailTitle] = useState('');
  const [newDetailDescription, setNewDetailDescription] = useState('');
  const [nextDetailId, setNextDetailId] = useState(1);

  useEffect(() => {
    // Obtener la tienda actual del usuario
    const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
    if (userStores.length > 0) {
      setStoreId(userStores[0].id);
    }
  }, []);

  // ========== FUNCIÓN PARA DETECTAR DATOS DE EJEMPLO ==========
  const isExampleData = () => {
    // Verificar datos básicos del producto
    const isProductDataExample = 
      productData.nombre_producto === exampleProductData.nombre_producto &&
      productData.descripcion === exampleProductData.descripcion &&
      productData.precio_base === exampleProductData.precio_base &&
      productData.cantidad === exampleProductData.cantidad &&
      productData.categoria === exampleProductData.categoria &&
      productData.estado === exampleProductData.estado;
    
    // Verificar etiquetas simples (comparar contenido)
    const isSimpleTagsExample = 
      simpleTags.length === exampleSimpleTags.length &&
      simpleTags.every((tag, index) => 
        index < exampleSimpleTags.length && 
        tag.content === exampleSimpleTags[index].content
      );
    
    // Verificar detalles personalizados
    const isCustomDetailsExample = 
      customDetails.length === exampleCustomDetails.length &&
      customDetails.every((detail, index) => 
        index < exampleCustomDetails.length && 
        detail.title === exampleCustomDetails[index].title &&
        detail.description === exampleCustomDetails[index].description
      );
    
    return isProductDataExample && isSimpleTagsExample && isCustomDetailsExample;
  };

  // ========== FUNCIONES PARA ETIQUETAS SIMPLES ==========
  const addSimpleTag = () => {
    if (newSimpleTagContent.trim() === '') {
      alert('Por favor ingresa un texto para la etiqueta informativa');
      return;
    }
    
    const newTag = {
      id: `tag_${tagIdCounter.current}`,
      content: newSimpleTagContent.trim()
    };
    
    tagIdCounter.current += 1;
    setSimpleTags([...simpleTags, newTag]);
    setNewSimpleTagContent('');
  };

  const removeSimpleTag = (id) => {
    setSimpleTags(simpleTags.filter(tag => tag.id !== id));
  };

  // ========== FUNCIONES PARA DETALLES PERSONALIZADOS ==========
  const addCustomDetail = () => {
    if (newDetailTitle.trim() === '') {
      alert('Por favor ingresa un título para el detalle');
      return;
    }
    
    if (newDetailDescription.trim() === '') {
      alert('Por favor ingresa una descripción para el detalle');
      return;
    }
    
    const newDetail = {
      id: `detail_${nextDetailId}`,
      title: newDetailTitle.trim(),
      description: newDetailDescription.trim(),
      iconType: getIconType(newDetailTitle)
    };
    
    setCustomDetails([...customDetails, newDetail]);
    setNewDetailTitle('');
    setNewDetailDescription('');
    setNextDetailId(prev => prev + 1);
  };

  // Función para determinar el tipo de icono basado en el título
  const getIconType = (title) => {
    const titleLower = title.toLowerCase();
    if (titleLower.includes('ingrediente') || titleLower.includes('material') || titleLower.includes('composición')) {
      return 'ingredients';
    } else if (titleLower.includes('entrega') || titleLower.includes('envío') || titleLower.includes('tiempo')) {
      return 'delivery';
    } else if (titleLower.includes('consejo') || titleLower.includes('tip') || titleLower.includes('recomendación')) {
      return 'tips';
    }
    return 'default';
  };

  const removeCustomDetail = (id) => {
    setCustomDetails(customDetails.filter(detail => detail.id !== id));
  };

  const updateCustomDetailTitle = (id, newTitle) => {
    setCustomDetails(customDetails.map(detail => 
      detail.id === id ? { 
        ...detail, 
        title: newTitle,
        iconType: getIconType(newTitle)
      } : detail
    ));
  };

  const updateCustomDetailDescription = (id, newDescription) => {
    setCustomDetails(customDetails.map(detail => 
      detail.id === id ? { ...detail, description: newDescription } : detail
    ));
  };

  // ========== FUNCIONES DE MANEJO DE FORMULARIO ==========
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        const newImage = reader.result;
        setProductData(prev => ({
          ...prev,
          images: [...prev.images, newImage]
        }));
        setImagePreviews([...imagePreviews, newImage]);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index) => {
    setProductData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
    setImagePreviews(imagePreviews.filter((_, i) => i !== index));
  };

  // ========== FUNCIONES DE VALIDACIÓN ==========
  const validateForm = () => {
    const errors = [];
    
    if (!productData.nombre_producto.trim()) {
      errors.push('El nombre del producto es requerido');
    }
    
    if (!productData.descripcion.trim()) {
      errors.push('La descripción es requerida');
    }
    
    if (!productData.precio_base) {
      errors.push('El precio es requerido');
    } else if (parseFloat(productData.precio_base) <= 0) {
      errors.push('El precio debe ser mayor a 0');
    }
    
    if (!productData.cantidad) {
      errors.push('La cantidad es requerida');
    } else if (parseInt(productData.cantidad) < 0) {
      errors.push('La cantidad no puede ser negativa');
    }
    
    if (!productData.categoria) {
      errors.push('La categoría es requerida');
    }
    
    return errors;
  };

  // ========== FUNCIÓN PARA CREAR PRODUCTO ==========
  const handleSubmit = (e) => {
    e.preventDefault();
    
    // VALIDACIÓN DE SEGURIDAD: Detectar si son datos de ejemplo
    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }
    
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    if (!storeId) {
      alert('⚠️ No tienes una tienda creada. Primero crea una tienda.');
      navigate('/crear-tienda');
      return;
    }
    
    setLoading(true);
    
    try {
      const productId = `product_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      const newProduct = {
        id: productId,
        id_tienda: storeId,
        categoria: productData.categoria,
        nombre_producto: productData.nombre_producto,
        descripcion: productData.descripcion,
        precio_base: parseFloat(productData.precio_base),
        cantidad: parseInt(productData.cantidad),
        estado: productData.estado,
        detalles_adicionales: productData.detalles_adicionales || '',
        simpleTags: simpleTags,
        customDetails: customDetails,
        images: productData.images,
        calificacion_promedio: 0,
        total_valoraciones: 0,
        fecha_cambio: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const existingProducts = JSON.parse(localStorage.getItem(`products_${storeId}`)) || [];
      const updatedProducts = [...existingProducts, newProduct];
      localStorage.setItem(`products_${storeId}`, JSON.stringify(updatedProducts));
      
      setNewProductId(productId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error creating product:', error);
      alert('❌ Error al crear el producto. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  // ========== FUNCIONES AUXILIARES ==========
  const fillExampleData = () => {
    // Cargar datos de ejemplo sin alertas
    setProductData(exampleProductData);
    setSimpleTags(exampleSimpleTags);
    setCustomDetails(exampleCustomDetails);
    setNextDetailId(4);
    setImagePreviews([]);
  };

  const clearForm = () => {
    setProductData(initialProductData);
    setSimpleTags([]);
    setCustomDetails([]);
    setNewSimpleTagContent('');
    setNewDetailTitle('');
    setNewDetailDescription('');
    setNextDetailId(1);
    tagIdCounter.current = 1;
    setImagePreviews([]);
    setShowClearFormModal(false);
  };

  const handleGoToDashboard = () => {
    setShowSuccessModal(false);
    navigate('/dashboard');
  };

  const handleAddAnotherProduct = () => {
    setShowSuccessModal(false);
    setShowClearFormModal(true);
  };

  // ========== FUNCIONES PARA MODALES DE SEGURIDAD ==========
  const handleCloseSecurityModal = () => {
    setShowSecurityModal(false);
  };

  const handleClearAndContinue = () => {
    clearForm();
    setShowSecurityModal(false);
  };

  // Formatear precio para mostrar
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  // Obtener icono basado en el tipo
  const getIconForType = (type) => {
    switch(type) {
      case 'ingredients': return '🌿';
      case 'delivery': return '🚚';
      case 'tips': return '💡';
      default: return '📋';
    }
  };

  // ========== RENDER ==========
  return (
    <div 
      style={backgroundStyle}
      className="create-product-page-background"
    >
      <div className="create-product-container">
        <div className="create-product-header">
          <h1> Crear Nuevo Producto</h1>
          <p>Agrega productos a tu tienda virtual</p>
          <div className="header-actions">
            <button 
              type="button" 
              onClick={fillExampleData}
              className="btn-header btn-example"
            >
              📋 Ver Ejemplo
            </button>
            <button 
              type="button" 
              onClick={() => setShowClearFormModal(true)}
              className="btn-header btn-clear"
            >
              🗑️ Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-product-form">
          {/* Sección 1: Información Básica */}
          <div className="section-basic-info">
            <h2> Información Básica</h2>
            
            {/* Nombre del Producto */}
            <div className="form-group required">
              <label htmlFor="nombre_producto">
                Nombre del Producto *
              </label>
              <input
                type="text"
                id="nombre_producto"
                name="nombre_producto"
                value={productData.nombre_producto}
                onChange={handleChange}
                placeholder="Ej: Camiseta de algodón, Zapatos deportivos..."
                required
                maxLength={50}
              />
              <small className="form-help">
                Nombre descriptivo (máx. 50 caracteres)
              </small>
            </div>

            {/* Descripción */}
            <div className="form-group required">
              <label htmlFor="descripcion">
                Descripción *
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={productData.descripcion}
                onChange={handleChange}
                placeholder="Describe las características, beneficios y usos del producto..."
                rows="3"
                required
              />
            </div>

            {/* Precio, Cantidad y Categoría en fila */}
            <div className="form-group-grid">
              {/* Precio */}
              <div className="form-group required">
                <label htmlFor="precio_base">
                  Precio (COP) *
                </label>
                <input
                  type="number"
                  id="precio_base"
                  name="precio_base"
                  value={productData.precio_base}
                  onChange={handleChange}
                  placeholder="49900"
                  required
                  min="0"
                  step="1"
                />
                <small className="form-help">
                  {productData.precio_base && `$${parseInt(productData.precio_base).toLocaleString('es-CO')}`}
                </small>
              </div>

              {/* Cantidad */}
              <div className="form-group required">
                <label htmlFor="cantidad">
                  Cantidad en Stock *
                </label>
                <input
                  type="number"
                  id="cantidad"
                  name="cantidad"
                  value={productData.cantidad}
                  onChange={handleChange}
                  placeholder="50"
                  required
                  min="0"
                />
              </div>

              {/* Categoría */}
              <div className="form-group required">
                <label htmlFor="categoria">
                  Categoría *
                </label>
                <select
                  id="categoria"
                  name="categoria"
                  value={productData.categoria}
                  onChange={handleChange}
                  required
                >
                  <option value="">Selecciona una categoría</option>
                  {productCategories.map(cat => (
                    <option key={cat.id} value={cat.name}>{cat.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Estado */}
            <div className="form-group">
              <label htmlFor="estado">
                Estado del Producto
              </label>
              <select
                id="estado"
                name="estado"
                value={productData.estado}
                onChange={handleChange}
              >
                {productStatusOptions.map(status => (
                  <option key={status.value} value={status.value}>
                    {status.label}
                  </option>
                ))}
              </select>
              <small className="form-help">
                PUBLICADO: Visible para clientes | BORRADOR: Solo visible para ti
              </small>
            </div>

            {/* ========== ETIQUETAS SIMPLES ========== */}
            <div className="section-simple-tags">
              <h3> Etiquetas Informativas</h3>
              
              <div className="tag-input-group">
                <input
                  type="text"
                  value={newSimpleTagContent}
                  onChange={(e) => setNewSimpleTagContent(e.target.value)}
                  placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
                  maxLength={100}
                  className="tag-input"
                />
                <button 
                  type="button" 
                  onClick={addSimpleTag}
                  className="btn-add-tag"
                >
                  ➕ Agregar
                </button>
              </div>
              <small className="form-help">
                Agrega información adicional que quieras destacar sobre tu producto
              </small>
              
              {simpleTags.length > 0 && (
                <div className="tags-grid">
                  {simpleTags.map(tag => (
                    <div key={tag.id} className="tag-item">
                      <span className="tag-content">
                        {tag.content}
                      </span>
                      <button 
                        type="button" 
                        onClick={() => removeSimpleTag(tag.id)}
                        className="btn-remove-tag"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ========== DETALLES PERSONALIZADOS ========== */}
            <div className="section-custom-details">
              <div className="custom-details-header">
                <div>
                  <h3>ℹ️ informacion extra</h3>
                  <p>Crea cajitas con título y descripción para agregar información adicional</p>
                </div>
                <button 
                  type="button" 
                  onClick={() => {
                    addCustomDetail();
                  }}
                  className="btn-add-detail-main"
                >
                  ➕ Agregar Detalle
                </button>
              </div>
              
              {/* Formulario para agregar nuevo detalle */}
              <div className="detail-form-card">
                <div className="detail-form-grid">
                  <div className="detail-form-group">
                    <label>Título del Detalle *</label>
                    <input
                      type="text"
                      value={newDetailTitle}
                      onChange={(e) => setNewDetailTitle(e.target.value)}
                      placeholder="Ej: Material, Garantía, Tallas..."
                      maxLength={50}
                    />
                    <small className="char-counter">{newDetailTitle.length}/30</small>
                  </div>
                  
                  <div className="detail-form-group">
                    <label>Descripción *</label>
                    <textarea
                      value={newDetailDescription}
                      onChange={(e) => setNewDetailDescription(e.target.value)}
                      placeholder="Describe este detalle específico..."
                      rows="2"
                    />
                    <small className="char-counter">{newDetailDescription.length}/80</small>
                  </div>
                  
                  <button 
                    type="button" 
                    onClick={addCustomDetail}
                    disabled={!newDetailTitle.trim() || !newDetailDescription.trim()}
                    className="btn-add-detail-form"
                  >
                    ➕ Agregar
                  </button>
                </div>
              </div>
              
              {/* Lista de detalles personalizados */}
              {customDetails.length > 0 ? (
                <div className="custom-details-grid">
                  {customDetails.map(detail => (
                    <div key={detail.id} className="detail-card">
                      <button 
                        type="button" 
                        onClick={() => removeCustomDetail(detail.id)}
                        className="btn-remove-detail"
                      >
                        ×
                      </button>
                      
                      <div className="detail-card-header">
                        <div className={`detail-card-icon icon-${detail.iconType || 'default'}`}>
                          {getIconForType(detail.iconType)}
                        </div>
                        <input
                          type="text"
                          value={detail.title}
                          onChange={(e) => updateCustomDetailTitle(detail.id, e.target.value)}
                          className="detail-card-title"
                          maxLength={50}
                        />
                      </div>
                      
                      <div className="detail-card-content">
                        <textarea
                          value={detail.description}
                          onChange={(e) => updateCustomDetailDescription(detail.id, e.target.value)}
                          className="detail-card-description"
                          rows="3"
                          maxLength={200}
                        />
                      </div>
                      
                      <div className="char-counter">
                        {detail.description.length}/80 caracteres
                      </div>
                      <div className="edit-hint">
                        Haz clic para editar
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-details-state">
                  <div className="empty-details-icon">📋</div>
                  <p>No hay informacion  extra personalizada todavía.</p>
                  <p>Agrega información adicional sobre tu producto.</p>
                </div>
              )}
            </div>
          </div>

          {/* Sección 2: Imágenes */}
          <div className="section-images">
            <h2> Imágenes del Producto</h2>
            
            <div className="image-upload">
              <label>
                Imágenes (Máximo 5)
              </label>
              <div className="image-upload-area">
                {imagePreviews.length === 0 ? (
                  <>
                    <div style={{ fontSize: '48px', marginBottom: '15px' }}>📷</div>
                    <p>
                      Arrastra o haz clic para subir imágenes
                    </p>
                    <small>
                      Formatos: JPG, PNG, GIF • Máx. 5MB
                    </small>
                  </>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ fontSize: '48px', marginRight: '15px' }}>📷</div>
                    <div>
                      <p>
                        {imagePreviews.length} imagen(es) subida(s)
                      </p>
                      <small>
                        Haz clic para cambiar o agregar más (máx. 5)
                      </small>
                    </div>
                  </div>
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={handleImageUpload}
                  multiple
                  disabled={imagePreviews.length >= 5}
                />
              </div>
              
              {/* Preview de imágenes */}
              {imagePreviews.length > 0 && (
                <div className="image-previews-container">
                  <div className="images-grid">
                    {imagePreviews.map((image, index) => (
                      <div key={index} className="image-card">
                        <img 
                          src={image} 
                          alt={`Preview ${index + 1}`} 
                        />
                        <button 
                          type="button" 
                          onClick={() => removeImage(index)}
                          className="btn-remove-image"
                        >
                          ×
                        </button>
                        {index === 0 && (
                          <div className="image-primary-badge">
                            Principal
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  {imagePreviews.length >= 5 && (
                    <p className="image-upload-warning">
                      ⚠️ Límite de 5 imágenes alcanzado
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Resumen */}
          <div className="section-summary">
            <h3> Resumen del Producto</h3>
            
            <div className="summary-stats-grid">
              <div className="stat-card">
                <div className="stat-icon">💰</div>
                <div className="stat-content">
                  <div className="stat-value">
                    {productData.precio_base ? formatPrice(parseFloat(productData.precio_base)) : '$0'}
                  </div>
                  <div className="stat-label">Precio</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">📦</div>
                <div className="stat-content">
                  <div className="stat-value">
                    {productData.cantidad || '0'}
                  </div>
                  <div className="stat-label">Stock</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">🏷️</div>
                <div className="stat-content">
                  <div className="stat-value">
                    {simpleTags.length}
                  </div>
                  <div className="stat-label">Etiquetas</div>
                </div>
              </div>
              
              <div className="stat-card">
                <div className="stat-icon">📋</div>
                <div className="stat-content">
                  <div className="stat-value">
                    {customDetails.length}
                  </div>
                  <div className="stat-label">Detalles</div>
                </div>
              </div>
            </div>
            
            <div className="summary-details-card">
              <div className="details-grid">
                <div className="detail-item">
                  <div className="detail-label">Nombre</div>
                  <div className="detail-value">{productData.nombre_producto || 'No definido'}</div>
                </div>
                
                <div className="detail-item">
                  <div className="detail-label">Categoría</div>
                  <div className="detail-value">{productData.categoria || 'No definida'}</div>
                </div>
                
                <div className="detail-item">
                  <div className="detail-label">Estado</div>
                  <div className="detail-value">
                    <span className={`product-status status-${productData.estado?.toLowerCase() || 'draft'}`}>
                      {productData.estado === 'PUBLICADO' ? 'Publicado' : 
                       productData.estado === 'BORRADOR' ? 'Borrador' : 
                       productData.estado === 'AGOTADO' ? 'Agotado' : 'Sin definir'}
                    </span>
                  </div>
                </div>
                
                <div className="detail-item">
                  <div className="detail-label">Imágenes</div>
                  <div className="detail-value">{imagePreviews.length} subidas</div>
                </div>
              </div>
            </div>
          </div>

          {/* Botones de acción */}
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => navigate('/')}
              className="btn-back"
              disabled={loading}
            >
              ← Volver 
            </button>
            <button 
              type="submit" 
              className="btn-submit"
              disabled={loading || !productData.nombre_producto || !productData.precio_base}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creando...
                </>
              ) : (
                '🛒 Crear Producto'
              )}
            </button>
          </div>
        </form>
      </div>

      {/* ========== MODAL DE SEGURIDAD - SIMPLIFICADO ========== */}
      <ConfirmModal
        isOpen={showSecurityModal}
        onClose={handleCloseSecurityModal}
        onConfirm={handleClearAndContinue}
        title=" Acción No Permitida"
        type="warning"
        confirmText="Limpiar Formulario"
        cancelText="Modificar Datos"
        onCancel={handleCloseSecurityModal}
        theme={isDark ? "dark" : "light"}
        message={
          <>
            <p className="modal-message-text">
              No puedes crear un producto con datos de ejemplo.

            </p>
             <p className="modal-message-text">
                tienes  dos  opciones
            </p>
              
            <div className="modal-simple-options" style={{ margin: '20px 0' }}>
              <div style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '15px',
                margin: '10px 0'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px',
                  padding: '12px',
                  borderRadius: '8px'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>✏️</span>
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Modificar Datos</div>
                    <div style={{ fontSize: '0.9rem', color: isDark ? '#b0b0b0' : '#666' }}>
                      Cambia la información actual con tus datos reales
                    </div>
                  </div>
                </div>
                
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px',
                  padding: '12px',

                  borderRadius: '8px'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>🧹</span>
                  <div>
                    <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Limpiar Formulario</div>
                    <div style={{ fontSize: '0.9rem', color: isDark ? '#b0b0b0' : '#666' }}>
                      Comienza desde cero con datos reales
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <p style={{ 
              marginTop: '15px', 
              fontSize: '0.9rem', 
              color: isDark ? '#b0b0b0' : '#666',
              fontStyle: 'italic'
            }}>
            </p>
          </>
        }
      />

      {/* Modal de Éxito */}
      <ConfirmModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onConfirm={handleGoToDashboard}
        title=" ¡Producto Creado!"
        type="success"
        confirmText="Ver Productos"
        cancelText="Crear Otro"
        onCancel={handleAddAnotherProduct}
        message={
          <>
            <p className="modal-message-text">
              <strong>{productData.nombre_producto}</strong> ha sido creado exitosamente.
            </p>
            <p className="modal-footer-text">
              Tu producto está listo para ser publicado en tu tienda.
            </p>
          </>
        }
      />

      {/* Modal de Confirmación para Limpiar Formulario */}
      <ConfirmModal
        isOpen={showClearFormModal}
        onClose={() => setShowClearFormModal(false)}
        onConfirm={clearForm}
        title="🧹 Limpiar Formulario"
        type="info"
        confirmText="Sí, Limpiar"
        cancelText="Cancelar"
        onCancel={() => setShowClearFormModal(false)}
        message={
          <>
            <p className="modal-message-text">
              <strong>¿Estás seguro de limpiar el formulario?</strong>
            </p>
            <p className="modal-message-line">
              Se eliminarán todos los datos ingresados y comenzarás desde cero.
            </p>
          </>
        }
      />
    </div>
  );
}

export default CreateProductPage;