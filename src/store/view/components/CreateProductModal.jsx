'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../../shared/context/ThemeContext';
import {
  productCategories,
  productStatusOptions,
  initialProductData,
  exampleProductData,
  exampleSimpleTags,
  exampleCustomDetails
  } from '../../../shared/data/CreateProduct/productData';

export function CreateProductModal({ isOpen, onClose, onProductCreated }) {
  const { isDark } = useTheme();
  
  // Estados principales
  const [productData, setProductData] = useState(initialProductData);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [storeId, setStoreId] = useState('');
  
  // Sistema de etiquetas simples
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  const tagIdCounter = useRef(1);
  
  // Sistema de detalles personalizados
  const [customDetails, setCustomDetails] = useState([]);
  const [newDetailTitle, setNewDetailTitle] = useState('');
  const [newDetailDescription, setNewDetailDescription] = useState('');
  const [nextDetailId, setNextDetailId] = useState(1);

  useEffect(() => {
    if (isOpen) {
      const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
      if (userStores.length > 0) {
        setStoreId(userStores[0].id);
      }
      // Bloquear scroll del body cuando el modal está abierto
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newPreviews = [];
    
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result);
        if (newPreviews.length === files.length) {
          setImagePreviews(prev => [...prev, ...newPreviews].slice(0, 5));
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  // Etiquetas simples
  const addSimpleTag = () => {
    if (newSimpleTagContent.trim() === '') return;
    
    const newTag = {
      id: tagIdCounter.current++,
      content: newSimpleTagContent.trim()
    };
    
    setSimpleTags(prev => [...prev, newTag]);
    setNewSimpleTagContent('');
  };

  const removeSimpleTag = (id) => {
    setSimpleTags(prev => prev.filter(tag => tag.id !== id));
  };

  // Detalles personalizados
  const addCustomDetail = () => {
    if (newDetailTitle.trim() === '' || newDetailDescription.trim() === '') return;
    
    const newDetail = {
      id: nextDetailId,
      title: newDetailTitle.trim(),
      description: newDetailDescription.trim(),
      iconType: 'default'
    };
    
    setCustomDetails(prev => [...prev, newDetail]);
    setNextDetailId(prev => prev + 1);
    setNewDetailTitle('');
    setNewDetailDescription('');
  };

  const removeCustomDetail = (id) => {
    setCustomDetails(prev => prev.filter(detail => detail.id !== id));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      const newProduct = {
        id: `prod-${Date.now()}`,
        id_tienda: storeId,
        ...productData,
        precio_base: Number(productData.precio_base),
        precio_original: Number(productData.precio_original),
        descuento: Number(productData.descuento),
        cantidad: Number(productData.cantidad),
        images: imagePreviews,
        simpleTags: simpleTags,
        customDetails: customDetails,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      console.log('Producto creado:', newProduct);
      setLoading(false);
      
      // Resetear formulario
      setProductData(initialProductData);
      setImagePreviews([]);
      setSimpleTags([]);
      setCustomDetails([]);
      
      // Notificar al componente padre
      if (onProductCreated) {
        onProductCreated(newProduct);
      }
      
      // Cerrar modal
      onClose();
    }, 1000);
  };

  const loadExampleData = () => {
    setProductData(exampleProductData);
    setSimpleTags(exampleSimpleTags);
    setCustomDetails(exampleCustomDetails);
  };

  if (!isOpen) return null;

  return (
    <div className="create-product-modal-overlay" onClick={onClose}>
      <div 
        className="create-product-modal-container" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal */}
        <div className="create-product-modal-header">
          <h2 className="create-product-modal-title">
            <span>📦</span>
            Crear Nuevo Producto
          </h2>
          <button 
            onClick={onClose} 
            className="create-product-modal-close"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Contenido del Modal */}
        <div className="create-product-modal-content">
          <form onSubmit={handleSubmit} className="create-product-form">
            {/* Información básica */}
            <div className="form-section">
              <h3 className="form-section-title">Información Básica</h3>
              
              <div className="form-group">
                <label htmlFor="nombre_producto">Nombre del Producto *</label>
                <input
                  type="text"
                  id="nombre_producto"
                  name="nombre_producto"
                  value={productData.nombre_producto}
                  onChange={handleChange}
                  required
                  placeholder="Ej: MacBook Pro 14&quot;"
                />
              </div>

              <div className="form-group">
                <label htmlFor="descripcion">Descripción *</label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={productData.descripcion}
                  onChange={handleChange}
                  required
                  rows="4"
                  placeholder="Describe tu producto detalladamente..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="categoria">Categoría *</label>
                  <select
                    id="categoria"
                    name="categoria"
                    value={productData.categoria}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {productCategories.map(cat => (
                      <option key={cat.id} value={cat.name}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="estado">Estado *</label>
                  <select
                    id="estado"
                    name="estado"
                    value={productData.estado}
                    onChange={handleChange}
                    required
                  >
                    {productStatusOptions.map(status => (
                      <option key={status.value} value={status.value}>
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Precios y Stock */}
            <div className="form-section">
              <h3 className="form-section-title">Precios y Stock</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="precio_base">Precio Actual (COP) *</label>
                  <input
                    type="number"
                    id="precio_base"
                    name="precio_base"
                    value={productData.precio_base}
                    onChange={handleChange}
                    required
                    min="0"
                    step="1000"
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="precio_original">Precio Original (COP)</label>
                  <input
                    type="number"
                    id="precio_original"
                    name="precio_original"
                    value={productData.precio_original}
                    onChange={handleChange}
                    min="0"
                    step="1000"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="descuento">Descuento (%)</label>
                  <input
                    type="number"
                    id="descuento"
                    name="descuento"
                    value={productData.descuento}
                    onChange={handleChange}
                    min="0"
                    max="100"
                    placeholder="0"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="cantidad">Cantidad en Stock *</label>
                  <input
                    type="number"
                    id="cantidad"
                    name="cantidad"
                    value={productData.cantidad}
                    onChange={handleChange}
                    required
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>
            </div>

            {/* Imágenes */}
            <div className="form-section">
              <h3 className="form-section-title">Imágenes del Producto</h3>
              
              <div className="form-group">
                <label htmlFor="images">Subir Imágenes (Máx 5)</label>
                <input
                  type="file"
                  id="images"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={imagePreviews.length >= 5}
                />
              </div>

              {imagePreviews.length > 0 && (
                <div className="image-previews">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="image-preview">
                      <img src={preview} alt={`Preview ${index + 1}`} />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="remove-image-btn"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Etiquetas Simples */}
            <div className="form-section">
              <h3 className="form-section-title">Etiquetas Rápidas</h3>
              
              <div className="tag-input-group">
                <input
                  type="text"
                  value={newSimpleTagContent}
                  onChange={(e) => setNewSimpleTagContent(e.target.value)}
                  placeholder="🚚 Envío GRATIS"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSimpleTag())}
                />
                <button type="button" onClick={addSimpleTag}>
                  Agregar
                </button>
              </div>

              {simpleTags.length > 0 && (
                <div className="tags-list">
                  {simpleTags.map(tag => (
                    <div key={tag.id} className="tag-item">
                      <span>{tag.content}</span>
                      <button type="button" onClick={() => removeSimpleTag(tag.id)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Detalles Personalizados */}
            <div className="form-section">
              <h3 className="form-section-title">Detalles Personalizados</h3>
              
              <div className="detail-input-group">
                <input
                  type="text"
                  value={newDetailTitle}
                  onChange={(e) => setNewDetailTitle(e.target.value)}
                  placeholder="Título del detalle"
                />
                <textarea
                  value={newDetailDescription}
                  onChange={(e) => setNewDetailDescription(e.target.value)}
                  placeholder="Descripción del detalle"
                  rows="2"
                />
                <button type="button" onClick={addCustomDetail}>
                  Agregar Detalle
                </button>
              </div>

              {customDetails.length > 0 && (
                <div className="details-list">
                  {customDetails.map(detail => (
                    <div key={detail.id} className="detail-item">
                      <div className="detail-content">
                        <strong>{detail.title}</strong>
                        <p>{detail.description}</p>
                      </div>
                      <button type="button" onClick={() => removeCustomDetail(detail.id)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Detalles Adicionales */}
            <div className="form-section">
              <h3 className="form-section-title">Detalles Adicionales (Opcional)</h3>
              
              <div className="form-group">
                <label htmlFor="detalles_adicionales">Información Extra</label>
                <textarea
                  id="detalles_adicionales"
                  name="detalles_adicionales"
                  value={productData.detalles_adicionales}
                  onChange={handleChange}
                  rows="3"
                  placeholder="Cualquier información adicional relevante..."
                />
              </div>
            </div>

            {/* Botones de acción */}
            <div className="form-actions">
              <button 
                type="button" 
                onClick={loadExampleData}
                className="btn-secondary"
              >
                Cargar Ejemplo
              </button>
              <button 
                type="button" 
                onClick={onClose}
                className="btn-cancel"
              >
                Cancelar
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="btn-submit"
              >
                {loading ? 'Creando...' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateProductModal;

/*Arreglado jovenes*/