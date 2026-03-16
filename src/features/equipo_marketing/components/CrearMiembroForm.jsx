/**
 * =========================================
 * COMPONENTE: CrearMiembroForm
 * =========================================
 * 
 * Formulario para crear/editar miembro del equipo de marketing
 * Con subida de foto a Cloudflare R2
 */

import { useState, useEffect } from 'react';
import { useEquipoMarketing } from '../hooks/useEquipoMarketing';
import styles from '../styles/ContactModal.module.css';

export const CrearMiembroForm = ({ miembroAEditar, onSuccess, onClose }) => {
  const { crearMiembroConFoto, actualizarMiembro, subirFoto } = useEquipoMarketing();
  
  const [formData, setFormData] = useState({
    nombre: '',
    rol: '',
    funcion: '',
    file: null,
    posicion_orden: 0
  });

  // Llenar formulario si es edición
  useEffect(() => {
    if (miembroAEditar) {
      setFormData({
        nombre: miembroAEditar.nombre || '',
        rol: miembroAEditar.rol || '',
        funcion: miembroAEditar.funcion || '',
        file: null,
        posicion_orden: miembroAEditar.posicion_orden || 0
      });
      setPreview(miembroAEditar.foto_url || null);
    }
  }, [miembroAEditar]);

  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar tipo
    if (!file.type.startsWith('image/')) {
      setError('Solo se aceptan imágenes');
      return;
    }

    // Validar tamaño
    if (file.size > 5 * 1024 * 1024) {
      setError('La imagen no puede superar 5MB');
      return;
    }

    setFormData(prev => ({ ...prev, file }));
    setError(null);

    // Mostrar preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // Validar campos
      if (!formData.nombre.trim()) {
        throw new Error('Nombre es requerido');
      }
      if (!formData.rol.trim()) {
        throw new Error('Rol es requerido');
      }
      if (!formData.funcion.trim()) {
        throw new Error('Función es requerida');
      }

      // Si es edición
      if (miembroAEditar) {
        let fotoUrl = miembroAEditar.foto_url; // Mantener foto anterior por defecto

        // Si hay archivo nuevo, subirlo
        if (formData.file) {
          fotoUrl = await subirFoto(formData.file);
        }

        // Actualizar miembro
        const miembro = await actualizarMiembro(miembroAEditar.id, {
          nombre: formData.nombre,
          rol: formData.rol,
          funcion: formData.funcion,
          foto_url: fotoUrl,
          posicion_orden: formData.posicion_orden
        });

        setSuccess('✅ Miembro actualizado exitosamente');
        
        setTimeout(() => {
          if (onSuccess) onSuccess(miembro);
          if (onClose) onClose();
        }, 1500);
      } else {
        // Si es creación
        if (!formData.file) {
          throw new Error('Debes subir una foto');
        }

        // Crear miembro
        const miembro = await crearMiembroConFoto(formData);
        
        setSuccess('✅ Miembro creado exitosamente');
        setFormData({ 
          nombre: '', 
          rol: '', 
          funcion: '', 
          file: null,
          posicion_orden: 0
        });
        setPreview(null);
        
        setTimeout(() => {
          if (onSuccess) onSuccess(miembro);
          if (onClose) onClose();
        }, 1500);
      }

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '2rem' }}>
      <h2 style={{ marginBottom: '1.5rem', color: '#232323' }}>
        {miembroAEditar ? '✏️ Editar Miembro del Equipo' : '➕ Agregar Miembro del Equipo'}
      </h2>

      {error && (
        <div style={{
          background: '#ffe0e0',
          color: '#c41e3a',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1rem',
          border: '1px solid #ffb3b3'
        }}>
          ❌ {error}
        </div>
      )}

      {success && (
        <div style={{
          background: '#e0ffe0',
          color: '#1b7a1b',
          padding: '1rem',
          borderRadius: '8px',
          marginBottom: '1rem',
          border: '1px solid #b3ffb3'
        }}>
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {/* Nombre */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#232323'
          }}>
            Nombre *
          </label>
          <input
            type="text"
            value={formData.nombre}
            onChange={(e) => handleInputChange('nombre', e.target.value)}
            placeholder="Ej: Juan García"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '1rem',
              boxSizing: 'border-box',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* Rol */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#232323'
          }}>
            Rol *
          </label>
          <input
            type="text"
            value={formData.rol}
            onChange={(e) => handleInputChange('rol', e.target.value)}
            placeholder="Ej: Community Manager"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '1rem',
              boxSizing: 'border-box',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* Función */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#232323'
          }}>
            Función *
          </label>
          <textarea
            value={formData.funcion}
            onChange={(e) => handleInputChange('funcion', e.target.value)}
            placeholder="Describe sus responsabilidades en el equipo..."
            rows="4"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '1rem',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              resize: 'vertical'
            }}
          />
        </div>

        {/* Posición (orden) */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#232323'
          }}>
            Posición en orden (opcional)
          </label>
          <input
            type="number"
            value={formData.posicion_orden}
            onChange={(e) => handleInputChange('posicion_orden', parseInt(e.target.value) || 0)}
            placeholder="0"
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.75rem',
              border: '1px solid #ddd',
              borderRadius: '8px',
              fontSize: '1rem',
              boxSizing: 'border-box',
              fontFamily: 'inherit'
            }}
          />
        </div>

        {/* Foto */}
        <div style={{ marginBottom: '1.5rem' }}>
          <label style={{
            display: 'block',
            marginBottom: '0.5rem',
            fontWeight: '600',
            color: '#232323'
          }}>
            Foto del miembro {!miembroAEditar && '*'}
            {miembroAEditar && <span style={{ color: '#999', fontWeight: 'normal' }}> (opcional, dejar en blanco para mantener actual)</span>}
          </label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            disabled={loading}
            style={{
              display: 'block',
              width: '100%',
              padding: '0.5rem',
              border: '2px dashed #c9a227',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              background: '#fafafa'
            }}
          />
          {preview && (
            <div style={{ marginTop: '1rem' }}>
              <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '0.5rem' }}>
                Vista previa:
              </p>
              <img 
                src={preview} 
                alt="preview" 
                style={{
                  maxWidth: '150px',
                  height: 'auto',
                  borderRadius: '8px',
                  border: '2px solid #c9a227'
                }}
              />
            </div>
          )}
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            type="submit" 
            disabled={loading}
            style={{
              flex: 1,
              background: loading ? '#ccc' : '#c9a227',
              color: '#fff',
              padding: '1rem',
              border: 'none',
              borderRadius: '8px',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: '1rem',
              fontWeight: '600',
              transition: 'all 0.3s ease'
            }}
          >
            {loading ? '⏳ Procesando...' : (miembroAEditar ? '💾 Actualizar Miembro' : '✅ Crear Miembro')}
          </button>
          
          {onClose && (
            <button 
              type="button" 
              onClick={onClose}
              disabled={loading}
              style={{
                flex: 1,
                background: '#f0f0f0',
                color: '#666',
                padding: '1rem',
                border: 'none',
                borderRadius: '8px',
                cursor: loading ? 'not-allowed' : 'pointer',
                fontSize: '1rem',
                fontWeight: '600',
                transition: 'all 0.3s ease'
              }}
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default CrearMiembroForm;
