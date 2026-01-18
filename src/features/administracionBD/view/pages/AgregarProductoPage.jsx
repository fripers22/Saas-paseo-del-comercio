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
  
  // Nuevos estados para características y etiquetas
  const [caracteristicas, setCaracteristicas] = useState([]);
  const [nuevaCaracteristica, setNuevaCaracteristica] = useState({ nombre: '', valor: '', unidad: '' });
  
  const [etiquetas, setEtiquetas] = useState([]);
  const [nuevaEtiqueta, setNuevaEtiqueta] = useState({ nombre: '', icono: '', color: '#8b5cf6' });
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Lista predefinida de iconos para etiquetas
  const iconosPredefinidos = [
    { icono: '🔥', nombre: 'Popular', color: '#ef4444' },
    { icono: '⭐', nombre: 'Destacado', color: '#fbbf24' },
    { icono: '🎁', nombre: 'Oferta', color: '#10b981' },
    { icono: '✨', nombre: 'Nuevo', color: '#8b5cf6' },
    { icono: '💎', nombre: 'Premium', color: '#3b82f6' },
    { icono: '⚡', nombre: 'Rápido', color: '#f59e0b' },
    { icono: '🏆', nombre: 'Top', color: '#fbbf24' },
    { icono: '💰', nombre: 'Económico', color: '#10b981' },
    { icono: '🎯', nombre: 'Recomendado', color: '#ec4899' },
    { icono: '🌟', nombre: 'Exclusivo', color: '#6366f1' },
    { icono: '🔖', nombre: 'Promoción', color: '#f43f5e' },
    { icono: '💥', nombre: 'Liquidación', color: '#dc2626' },
    { icono: '🎉', nombre: 'Especial', color: '#8b5cf6' },
    { icono: '🚀', nombre: 'Lanzamiento', color: '#0ea5e9' },
    { icono: '❤️', nombre: 'Favorito', color: '#f43f5e' },
    { icono: '🔔', nombre: 'Novedad', color: '#f59e0b' },
    { icono: '🏅', nombre: 'Calidad', color: '#fbbf24' },
    { icono: '⏰', nombre: 'Limitado', color: '#ef4444' },
    { icono: '🎊', nombre: 'Temporada', color: '#a855f7' },
    { icono: '💯', nombre: 'Mejor Precio', color: '#10b981' }
  ];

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

  // Funciones para manejar características
  const agregarCaracteristica = () => {
    if (!nuevaCaracteristica.nombre || !nuevaCaracteristica.valor) {
      setMessage({ type: 'error', text: 'La característica debe tener nombre y valor' });
      return;
    }
    setCaracteristicas(prev => [...prev, { ...nuevaCaracteristica, id: Date.now() }]);
    setNuevaCaracteristica({ nombre: '', valor: '', unidad: '' });
  };

  const eliminarCaracteristica = (id) => {
    setCaracteristicas(prev => prev.filter(c => c.id !== id));
  };

  // Funciones para manejar etiquetas
  const agregarEtiqueta = () => {
    if (!nuevaEtiqueta.nombre) {
      setMessage({ type: 'error', text: 'La etiqueta debe tener un nombre' });
      return;
    }
    setEtiquetas(prev => [...prev, { ...nuevaEtiqueta, id: Date.now() }]);
    setNuevaEtiqueta({ nombre: '', icono: '', color: '#8b5cf6' });
  };

  const seleccionarIconoPredefinido = (iconoData) => {
    setNuevaEtiqueta({
      nombre: iconoData.nombre,
      icono: iconoData.icono,
      color: iconoData.color
    });
  };

  const eliminarEtiqueta = (id) => {
    setEtiquetas(prev => prev.filter(e => e.id !== id));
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

      // Agregar características
      formDataToSend.append('caracteristicas', JSON.stringify(caracteristicas));
      
      // Agregar etiquetas
      formDataToSend.append('etiquetas', JSON.stringify(etiquetas));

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
        setCaracteristicas([]);
        setEtiquetas([]);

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
              <label htmlFor="calificacion_promedio">Calificación Promedio (0-5)</label>
              <input
                type="number"
                id="calificacion_promedio"
                name="calificacion_promedio"
                value={formData.calificacion_promedio}
                onChange={handleInputChange}
                placeholder="4.5"
                min="0"
                max="5"
                step="0.1"
              />
              <small className={styles.helper}>
                ⭐ Calificación simulada (0.0 a 5.0 estrellas)
              </small>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="total_valoracion">Total de Valoraciones</label>
              <input
                type="number"
                id="total_valoracion"
                name="total_valoracion"
                value={formData.total_valoracion}
                onChange={handleInputChange}
                placeholder="150"
                min="0"
              />
              <small className={styles.helper}>
                💬 Número simulado de reseñas
              </small>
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

        {/* Características Técnicas */}
        <div className={styles.section}>
          <h2>⚙️ Características Técnicas</h2>
          <p className={styles.sectionDescription}>
            Agrega especificaciones del producto (opcional)
          </p>

          <div className={styles.caracteristicasForm}>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Nombre</label>
                <input
                  type="text"
                  value={nuevaCaracteristica.nombre}
                  onChange={(e) => setNuevaCaracteristica(prev => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Ej: Pantalla, Memoria RAM..."
                  maxLength={50}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Valor</label>
                <input
                  type="text"
                  value={nuevaCaracteristica.valor}
                  onChange={(e) => setNuevaCaracteristica(prev => ({ ...prev, valor: e.target.value }))}
                  placeholder="Ej: 14 pulgadas, 16"
                  maxLength={100}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Unidad</label>
                <input
                  type="text"
                  value={nuevaCaracteristica.unidad}
                  onChange={(e) => setNuevaCaracteristica(prev => ({ ...prev, unidad: e.target.value }))}
                  placeholder="Ej: GB, pulgadas"
                  maxLength={20}
                />
              </div>
              <button
                type="button"
                onClick={agregarCaracteristica}
                className={styles.addButton}
              >
                + Agregar
              </button>
            </div>
          </div>

          {caracteristicas.length > 0 && (
            <div className={styles.listaItems}>
              {caracteristicas.map(caract => (
                <div key={caract.id} className={styles.item}>
                  <div className={styles.itemContent}>
                    <strong>{caract.nombre}:</strong> {caract.valor} {caract.unidad}
                  </div>
                  <button
                    type="button"
                    onClick={() => eliminarCaracteristica(caract.id)}
                    className={styles.deleteButton}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Etiquetas */}
        <div className={styles.section}>
          <h2>🏷️ Etiquetas</h2>
          <p className={styles.sectionDescription}>
            Selecciona de la lista predefinida o crea etiquetas personalizadas (opcional)
          </p>

          {/* Iconos predefinidos */}
          <div className={styles.iconosPredefinidos}>
            <h3 className={styles.subsectionTitle}>Etiquetas predefinidas:</h3>
            <div className={styles.iconosGrid}>
              {iconosPredefinidos.map((iconoData, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => seleccionarIconoPredefinido(iconoData)}
                  className={styles.iconoPredefinido}
                  style={{ 
                    backgroundColor: iconoData.color + '20', 
                    border: `2px solid ${iconoData.color}`,
                    color: iconoData.color 
                  }}
                  title={`Agregar: ${iconoData.nombre}`}
                >
                  <span className={styles.iconoEmoji}>{iconoData.icono}</span>
                  <span className={styles.iconoNombre}>{iconoData.nombre}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Formulario personalizado */}
          <div className={styles.etiquetasForm}>
            <h3 className={styles.subsectionTitle}>O crea una etiqueta personalizada:</h3>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>Nombre</label>
                <input
                  type="text"
                  value={nuevaEtiqueta.nombre}
                  onChange={(e) => setNuevaEtiqueta(prev => ({ ...prev, nombre: e.target.value }))}
                  placeholder="Ej: Nuevo, Oferta, Popular"
                  maxLength={30}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Icono (emoji)</label>
                <input
                  type="text"
                  value={nuevaEtiqueta.icono}
                  onChange={(e) => setNuevaEtiqueta(prev => ({ ...prev, icono: e.target.value }))}
                  placeholder="Ej: 🔥, ⭐, 🎁"
                  maxLength={2}
                />
              </div>
              <div className={styles.formGroup}>
                <label>Color</label>
                <input
                  type="color"
                  value={nuevaEtiqueta.color}
                  onChange={(e) => setNuevaEtiqueta(prev => ({ ...prev, color: e.target.value }))}
                  style={{ height: '40px' }}
                />
              </div>
              <button
                type="button"
                onClick={agregarEtiqueta}
                className={styles.addButton}
              >
                + Agregar
              </button>
            </div>
          </div>

          {etiquetas.length > 0 && (
            <div className={styles.listaItems}>
              <h3 className={styles.subsectionTitle}>Etiquetas agregadas:</h3>
              {etiquetas.map(etq => (
                <div key={etq.id} className={styles.item} style={{ backgroundColor: etq.color + '20', border: `1px solid ${etq.color}` }}>
                  <div className={styles.itemContent}>
                    {etq.icono} <strong>{etq.nombre}</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => eliminarEtiqueta(etq.id)}
                    className={styles.deleteButton}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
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
