/**
 * =========================================
 * CUSTOM HOOK: useEquipoMarketing
 * =========================================
 * 
 * Hook para gestionar estado y lógica del equipo de marketing
 * Similar a useProductForm para gestión de datos y UI
 * 
 * @module src/features/equipo_marketing/hooks/useEquipoMarketing
 */

import { useState, useEffect } from 'react';
import { useTheme } from '../../../shared/context/ThemeContext';

const LOCAL_MEMBER_PHOTOS = {
  'fabian andres espinosa gomez': '/assets/equipo/fabian.png',
  'angela sofia hernandez tarazona': '/assets/equipo/sofia.jpeg',
  'thomas alejandro vela villalba': '/assets/equipo/thomas.jpeg',
  'miguel angel moreno barrera': '/assets/equipo/miguel.jpeg'
};

const normalizeMemberName = (value = '') => String(value || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .trim();

const applyLocalPhotoPath = (miembro) => {
  const normalizedName = normalizeMemberName(miembro?.nombre);
  const localPhoto = LOCAL_MEMBER_PHOTOS[normalizedName];

  if (!localPhoto) return miembro;

  return {
    ...miembro,
    foto_url: localPhoto
  };
};

const applyLocalPhotoPaths = (miembros = []) => miembros.map(applyLocalPhotoPath);

export const useEquipoMarketing = () => {
  const { isDark } = useTheme();
  const [miembros, setMiembros] = useState([]);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // ========================================
  // FETCH INICIAL: Obtener datos
  // ========================================
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch miembros
        const miembrosRes = await fetch('/api/equipo-marketing/members', {
          cache: 'no-store'
        });
        if (!miembrosRes.ok) throw new Error('Error al obtener miembros');
        const miembrosData = await miembrosRes.json();
        setMiembros(applyLocalPhotoPaths(miembrosData.data || []));

        // Fetch configuración
        const configRes = await fetch('/api/equipo-marketing/config', {
          cache: 'no-store'
        });
        if (!configRes.ok) throw new Error('Error al obtener configuración');
        const configData = await configRes.json();
        setConfig(configData.data);
      } catch (err) {
        console.error('❌ Error fetching equipo marketing:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // ========================================
  // MÉTODOS: CRUD de Miembros
  // ========================================

  /**
   * Agregar nuevo miembro
   */
  const agregarMiembro = async (miembroData) => {
    try {
      const res = await fetch('/api/equipo-marketing/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(miembroData),
      });

      if (!res.ok) throw new Error('Error al crear miembro');
      const data = await res.json();
      setMiembros((prev) => applyLocalPhotoPaths([...(prev || []), data.data]));
      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Actualizar miembro existente
   */
  const actualizarMiembro = async (miembroId, updates) => {
    try {
      const res = await fetch(`/api/equipo-marketing/members/${miembroId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      if (!res.ok) throw new Error('Error al actualizar miembro');
      const data = await res.json();
      setMiembros((prev) => applyLocalPhotoPaths(
        (prev || []).map((m) => (m.id === miembroId ? data.data : m))
      ));
      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Eliminar miembro
   */
  const eliminarMiembro = async (miembroId) => {
    try {
      const res = await fetch(`/api/equipo-marketing/members/${miembroId}`, {
        method: 'DELETE',
      });

      if (!res.ok) throw new Error('Error al eliminar miembro');
      setMiembros((prev) => (prev || []).filter((m) => m.id !== miembroId));
      return true;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Obtener miembro por ID
   */
  const obtenerMiembro = async (miembroId) => {
    try {
      const res = await fetch(`/api/equipo-marketing/members/${miembroId}`);
      if (!res.ok) throw new Error('Error al obtener miembro');
      const data = await res.json();
      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  // ========================================
  // MÉTODOS: Configuración
  // ========================================

  /**
   * Actualizar configuración global
   */
  const actualizarConfiguracion = async (updates) => {
    try {
      if (!config?.id) throw new Error('Config no disponible');

      const res = await fetch('/api/equipo-marketing/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          configId: config.id,
          ...updates,
        }),
      });

      if (!res.ok) throw new Error('Error al actualizar configuración');
      const data = await res.json();
      setConfig(data.data);
      return data.data;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  /**
   * Obtener URL de WhatsApp formateada
   */
  const getWhatsAppUrl = () => {
    if (!config?.numero_whatsapp) return null;
    const numero = config.numero_whatsapp.replace(/\s+/g, '');
    const mensaje = encodeURIComponent('Hola, me gustaría conocer más sobre los servicios de marketing.');
    return `https://wa.me/${numero}?text=${mensaje}`;
  };

  // ========================================
  // MÉTODOS: Manejo de Imágenes
  // ========================================

  /**
   * Subir foto a Cloudflare R2
   * @param {File} file - Archivo de imagen
   * @returns {Promise<string>} URL de la imagen en R2
   */
  const subirFoto = async (file) => {
    try {
      if (!file) throw new Error('No se proporcionó archivo');

      // Validar tipo
      if (!file.type.startsWith('image/')) {
        throw new Error('Solo se aceptan imágenes');
      }

      // Validar tamaño
      if (file.size > 5 * 1024 * 1024) {
        throw new Error('La imagen no puede superar 5MB');
      }

      const formData = new FormData();
      formData.append('image', file);

      const response = await fetch('/api/equipo-marketing/upload-image', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Error al subir imagen');
      }

      // Retornar URL medium (mejor para BD)
      return data.url_medium || data.url;

    } catch (err) {
      console.error('❌ Error subiendo foto:', err);
      setError(err.message);
      throw err;
    }
  };

  /**
   * Crear miembro con foto
   * @param {Object} datos - {nombre, rol, funcion, file, posicion_orden}
   * @returns {Promise<Object>} Miembro creado
   */
  const crearMiembroConFoto = async (datos) => {
    try {
      let fotoUrl = null;

      // Si hay archivo, subirlo primero
      if (datos.file) {
        fotoUrl = await subirFoto(datos.file);
      }

      // Luego crear miembro con URL
      const response = await fetch('/api/equipo-marketing/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: datos.nombre,
          rol: datos.rol,
          funcion: datos.funcion,
          foto_url: fotoUrl,
          activo: datos.activo !== false,
          posicion_orden: datos.posicion_orden || 0
        })
      });

      if (!response.ok) throw new Error('Error creando miembro');

      const miembro = await response.json();
      setMiembros((prev) => applyLocalPhotoPaths([...(prev || []), miembro.data || miembro]));
      return miembro.data || miembro;

    } catch (err) {
      console.error('❌ Error creando miembro con foto:', err);
      setError(err.message);
      throw err;
    }
  };

  return {
    // Estado
    miembros,
    config,
    loading,
    error,
    showModal,
    setShowModal,
    isDark,

    // Métodos de miembros
    agregarMiembro,
    actualizarMiembro,
    eliminarMiembro,
    obtenerMiembro,

    // Métodos de configuración
    actualizarConfiguracion,
    getWhatsAppUrl,

    // Métodos de imágenes
    subirFoto,
    crearMiembroConFoto,
  };
};

export default useEquipoMarketing;
