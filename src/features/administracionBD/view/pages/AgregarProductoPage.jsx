/**
 * =========================================
 * VISTA ADMINISTRATIVA: Agregar Producto
 * =========================================
 * 
 * Formulario simplificado para insertar productos en la BD.
 * Permite subir imágenes y guardar en Supabase fácilmente.
 * 
 * Campos: nombre, descripcion, precio, categoria, cantidad, imágenes
 */

'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import styles from './AgregarProductoPage.module.css';

const AgregarProductoPage = () => {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio_base: '',
    cantidad: '',
    categoria_id: '',
    tienda_id: '',
    calificacion_promedio: 0,
    total_valoracion: 0,
    estado_producto: 'publicado' // Valores válidos: 'publicado', 'agotado', 'eliminado', 'inactivo'
  });

  const [imagenes, setImagenes] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Categorías disponibles (coincidir con PRODUCT_CATEGORIES)
  const categorias = [
    { id: 'technology', nombre: 'Tecnología' },
    { id: 'automotive', nombre: 'Automóviles' },
    { id: 'fashion', nombre: 'Moda' },
    { id: 'food', nombre: 'Comida' },
    { id: 'toys', nombre: 'Juguetes' },
    { id: 'beauty', nombre: 'Belleza' },
    { id: 'sports', nombre: 'Deportes' },
    { id: 'home', nombre: 'Hogar' },
    { id: 'health', nombre: 'Salud' },
    { id: 'services', nombre: 'Servicios' },
    { id: 'professional', nombre: 'Profesionales' }
  ];

  // Cargar tiendas al montar
  useEffect(() => {
    cargarTiendas();
  }, []);

  const cargarTiendas = async () => {
    try {
      const response = await fetch('/api/tiendas');
      if (response.ok) {
        const data = await response.json();
        setTiendas(data.tiendas || []);
      }
    } catch (error) {
      console.error('Error al cargar tiendas:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    
    if (files.length + imagenes.length > 5) {
      setMessage({ type: 'error', text: 'Máximo 5 imágenes permitidas' });
      return;
    }

    // Guardar archivos
    setImagenes(prev => [...prev, ...files]);

    // Crear previews
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews(prev => [...prev, reader.result]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setImagenes(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validaciones
    if (!formData.nombre || !formData.precio_base || !formData.cantidad || !formData.categoria_id || !formData.tienda_id) {
      setMessage({ type: 'error', text: 'Por favor completa todos los campos requeridos' });
      return;
    }

    if (imagenes.length === 0) {
      setMessage({ type: 'error', text: 'Debes subir al menos una imagen' });
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Crear FormData para enviar archivos
      const formDataToSend = new FormData();
      
      // Agregar datos del producto
      Object.keys(formData).forEach(key => {
        formDataToSend.append(key, formData[key]);
      });

      // Agregar imágenes
      imagenes.forEach((imagen, index) => {
        formDataToSend.append(`imagen_${index}`, imagen);
      });
      formDataToSend.append('total_imagenes', imagenes.length);

      // Enviar a la API
      const response = await fetch('/api/admin/productos', {
        method: 'POST',
        body: formDataToSend
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({ 
          type: 'success', 
          text: `Producto "${formData.nombre}" creado exitosamente con ID: ${data.productoId}` 
        });
        
        // Limpiar formulario
        setFormData({
          nombre: '',
          descripcion: '',
          precio_base: '',
          cantidad: '',
          categoria_id: '',
          tienda_id: '',
          calificacion_promedio: 0,
          total_valoracion: 0,
          estado_producto: 'publicado'
        });
        setImagenes([]);
        setImagePreviews([]);

        // Scroll al top para ver mensaje
        window.scrollTo({ top: 0, behavior: 'smooth' });

      } else {
        setMessage({ 
          type: 'error', 
          text: data.error || 'Error al crear el producto' 
        });
      }

    } catch (error) {
      console.error('Error:', error);
      setMessage({ 
        type: 'error', 
        text: 'Error al conectar con el servidor' 
      });
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (value) => {
    if (!value) return '';
    return new Intl.NumberFormat('es-CO').format(value);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button 
          onClick={() => router.back()}
          className={styles.backButton}
        >
          ← Volver
        </button>
        <h1>Agregar Producto</h1>
        <p>Inserta productos fácilmente en la base de datos</p>
      </div>

      {message.text && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form}>
        
        {/* Información Básica */}
        <div className={styles.section}>
          <h2>📦 Información Básica</h2>
          
          <div className={styles.formGroup}>
            <label htmlFor="nombre">Nombre del Producto *</label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleInputChange}
              placeholder="Ej: MacBook Pro 14, Camiseta Nike..."
              required
              maxLength={100}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="descripcion">Descripción</label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleInputChange}
              placeholder="Describe el producto..."
              rows="4"
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="precio_base">Precio (COP) *</label>
              <input
                type="number"
                id="precio_base"
                name="precio_base"
                value={formData.precio_base}
                onChange={handleInputChange}
                placeholder="49900"
                required
                min="0"
                step="1"
              />
              {formData.precio_base && (
                <small className={styles.helper}>
                  ${formatPrice(formData.precio_base)} COP
                </small>
              )}
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="cantidad">Cantidad en Stock *</label>
              <input
                type="number"
                id="cantidad"
                name="cantidad"
                value={formData.cantidad}
                onChange={handleInputChange}
                placeholder="100"
                required
                min="0"
              />
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label htmlFor="categoria_id">Categoría *</label>
              <select
                id="categoria_id"
                name="categoria_id"
                value={formData.categoria_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categorias.map(cat => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="tienda_id">Tienda *</label>
              <select
                id="tienda_id"
                name="tienda_id"
                value={formData.tienda_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Selecciona una tienda</option>
                {tiendas.map(tienda => (
                  <option key={tienda.id} value={tienda.id}>
                    {tienda.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="estado_producto">Estado</label>
            <select
              id="estado_producto"
              name="estado_producto"
              value={formData.estado_producto}
              onChange={handleInputChange}
            >
              <option value="publicado">Publicado</option>
              <option value="agotado">Agotado</option>
              <option value="inactivo">Inactivo</option>
              <option value="eliminado">Eliminado</option>
            </select>
          </div>
        </div>

        {/* Imágenes */}
        <div className={styles.section}>
          <h2>🖼️ Imágenes del Producto</h2>
          <p className={styles.sectionDescription}>
            Sube hasta 5 imágenes (máx 5MB cada una)
          </p>

          <div className={styles.uploadArea}>
            <input
              type="file"
              id="imagenes"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className={styles.fileInput}
            />
            <label htmlFor="imagenes" className={styles.uploadLabel}>
              <span className={styles.uploadIcon}>📷</span>
              <span>Haz clic o arrastra imágenes aquí</span>
              <span className={styles.uploadHint}>JPG, PNG, WEBP (máx 5MB)</span>
            </label>
          </div>

          {imagePreviews.length > 0 && (
            <div className={styles.previewGrid}>
              {imagePreviews.map((preview, index) => (
                <div key={index} className={styles.previewItem}>
                  <img src={preview} alt={`Preview ${index + 1}`} />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className={styles.removeButton}
                  >
                    ✕
                  </button>
                  <span className={styles.imageOrder}>#{index + 1}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Botones de acción */}
        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => router.back()}
            className={styles.cancelButton}
            disabled={loading}
          >
            Cancelar
          </button>
          <button
            type="submit"
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? 'Guardando...' : '✓ Guardar Producto'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AgregarProductoPage;
