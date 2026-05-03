/**
 * =========================================
 * COMPONENTE: ConfiguracionForm
 * =========================================
 * 
 * Formulario para editar configuración global
 * (WhatsApp, títulos, logos, etc)
 */

import React, { useState, useEffect } from 'react';
import styles from '../styles/AdminEquipo.module.css';

export const ConfiguracionForm = ({ config, onSuccess }) => {
  const [formData, setFormData] = useState({
    numero_whatsapp: '',
    Correo: '',
    titulo_seccion: '',
    descripcion_general: '',
  });
  const [logoUpload, setLogoUpload] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (config) {
      setFormData({
        numero_whatsapp: config.numero_whatsapp || '',
        Correo: config.Correo || '',
        titulo_seccion: config.titulo_seccion || '',
        descripcion_general: config.descripcion_general || '',
      });
    }
  }, [config]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const uploadLogo = async (file, logoType) => {
    try {
      if (!file) throw new Error('No se seleccionó archivo');
      if (!file.type.startsWith('image/')) {
        throw new Error('Solo se aceptan imágenes');
      }
      if (file.size > 2 * 1024 * 1024) {
        throw new Error('La imagen no puede superar 2MB');
      }

      const formDataFile = new FormData();
      formDataFile.append('image', file);

      const res = await fetch('/api/equipo-marketing/upload-image', {
        method: 'POST',
        body: formDataFile,
      });

      if (!res.ok) throw new Error('Error al subir imagen');
      const data = await res.json();
      return data.url_imagen || data.url;
    } catch (err) {
      throw err;
    }
  };

  const handleLogoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setLoading(true);
      setMessage('Subiendo logo...');
      const url = await uploadLogo(file, 'logo');
      setLogoUpload(url);
      setMessage('✅ Logo subido exitosamente');
    } catch (err) {
      setMessage(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setMessage('Guardando cambios...');

      const updates = {
        numero_whatsapp: formData.numero_whatsapp,
        Correo: formData.Correo,
        titulo_seccion: formData.titulo_seccion,
        descripcion_general: formData.descripcion_general,
      };

      if (logoUpload) {
        updates.logo = logoUpload;
      }

      // Usar fetch directamente para actualizar
      const res = await fetch('/api/equipo-marketing/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          configId: config.id,
          ...updates,
        }),
      });

      if (!res.ok) throw new Error('Error al guardar configuración');
      const data = await res.json();
      
      setMessage('✅ Configuración guardada exitosamente');
      setTimeout(() => {
        onSuccess?.(data.data);
      }, 1000);
    } catch (err) {
      setMessage(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.configuracionForm}>
      <h2>⚙️ Configuración Global</h2>
      
      <form onSubmit={handleSubmit}>
        {/* Título Sección */}
        <div className={styles.formGroup}>
          <label htmlFor="titulo">Título de la Sección</label>
          <input
            type="text"
            id="titulo"
            name="titulo_seccion"
            value={formData.titulo_seccion}
            onChange={handleInputChange}
            placeholder="Ej: Equipo de Marketing"
            disabled={loading}
          />
        </div>

        {/* Descripción */}
        <div className={styles.formGroup}>
          <label htmlFor="descripcion">Descripción General</label>
          <textarea
            id="descripcion"
            name="descripcion_general"
            value={formData.descripcion_general}
            onChange={handleInputChange}
            placeholder="Describe el equipo y los servicios"
            rows="4"
            disabled={loading}
          />
        </div>

        {/* Correo */}
        <div className={styles.formGroup}>
          <label htmlFor="correo">Correo Electrónico</label>
          <input
            type="email"
            id="correo"
            name="Correo"
            value={formData.Correo}
            onChange={handleInputChange}
            placeholder="Ej: equipo@empresa.com"
            disabled={loading}
          />
        </div>

        {/* WhatsApp */}
        <div className={styles.formGroup}>
          <label htmlFor="whatsapp">Número de WhatsApp</label>
          <input
            type="tel"
            id="whatsapp"
            name="numero_whatsapp"
            value={formData.numero_whatsapp}
            onChange={handleInputChange}
            placeholder="Ej: +57 300 1234567"
            disabled={loading}
          />
        </div>

        {/* Logo Botón Flotante */}
        <div className={styles.formGroup}>
          <label htmlFor="logoFloating">Logo Botón Flotante</label>
          <input
            type="file"
            id="logoFloating"
            accept="image/*"
            onChange={handleLogoChange}
            disabled={loading}
          />
          <small>Recomendado: 30x30px, máx 2MB</small>
          {(logoUpload || config?.logo) && (
            <div className={styles.logoPreview}>
              <img 
                src={logoUpload || config.logo} 
                alt="Logo Botón"
                style={{ width: '30px', height: '30px', borderRadius: '50%' }}
              />
              <span>✅ Logo configurado</span>
            </div>
          )}
        </div>

        {/* Mensaje */}
        {message && (
          <div className={styles.message}>
            {message}
          </div>
        )}

        {/* Botón guardar */}
        <button
          type="submit"
          className={styles.btnGuardar}
          disabled={loading}
        >
          {loading ? '⏳ Guardando...' : '💾 Guardar Configuración'}
        </button>
      </form>
    </div>
  );
};

export default ConfiguracionForm;
