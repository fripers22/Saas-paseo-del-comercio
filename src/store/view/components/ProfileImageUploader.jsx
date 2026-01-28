import React, { useRef, useState, useEffect } from "react";
import { saveProfileImage, getProfileData } from "../../../shared/data/perfil";
// CSS importado en _app.jsx

const ProfileImageUploader = () => {
  const [image, setImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef();

  // Cargar imagen existente al montar el componente desde JSON
  useEffect(() => {
    const profile = getProfileData();
    if (profile.foto_perfil && !image) {
      setImage(profile.foto_perfil);
    }
  }, [image]);

  const validateFile = (file) => {
    // Validar tipo de archivo
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      return 'Formato no válido. Use JPG, PNG, GIF o WEBP.';
    }

    // Validar tamaño (5MB máximo)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      return 'La imagen es demasiado grande. Máximo 5MB.';
    }
    
    return null; // Sin errores
  };

  const handleImageChange = async (e) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;

      // Resetear estados
      setError(null);
      setLoading(true);

      // Validar archivo
      const validationError = validateFile(file);
      if (validationError) {
        setError(validationError);
        setLoading(false);
        if (e.target) e.target.value = '';
        return;
      }

      // Crear FileReader
      const reader = new FileReader();
      
      reader.onload = async (event) => {
        try {
          if (event.target?.result) {
            const imageUrl = event.target.result;
            setImage(imageUrl);
            setLoading(false);
            setSaving(true);

            // 🔥 GUARDAR EN DATOS JSON - Simular tabla "perfil" atributo "foto_perfil"
            const result = await saveProfileImage(imageUrl);
            
            setSaving(false);

            if (result.success) {
              // Delay para evitar conflicto con useEffect
              setTimeout(() => {
                setShowModal(true);
              }, 100);
              console.log('✅ Imagen guardada en JSON:', result.data);
            } else {
              setError(result.message || 'Error al guardar la imagen');
            }
          }
        } catch (err) {
          setError('Error al procesar la imagen.');
          setLoading(false);
          setSaving(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error al cargar la imagen. Inténtelo de nuevo.');
        setLoading(false);
        setSaving(false);
      };
      
      // Iniciar lectura del archivo
      reader.readAsDataURL(file);
      
      // Limpiar input para permitir resubida
      if (e.target) e.target.value = '';
      
    } catch (err) {
      console.error('Error en handleImageChange:', err);
      setError('Error inesperado. Inténtelo de nuevo.');
      setLoading(false);
      setSaving(false);
    }
  };

  const handleUploadClick = () => {
    try {
      if (loading || saving) return;
      setError(null);
      
      if (fileInputRef.current) {
        fileInputRef.current.click();
      }
    } catch (err) {
      console.error('Error en handleUploadClick:', err);
      setError('Error al abrir el selector de archivos.');
    }
  };

  const closeModal = () => {
    try {
      setShowModal(false);
    } catch (err) {
      console.error('Error en closeModal:', err);
    }
  };

  const closeError = () => {
    try {
      setError(null);
    } catch (err) {
      console.error('Error en closeError:', err);
    }
  };

  return (
    <div className="profile-image-uploader">
      <div className="profile-image-container" onClick={handleUploadClick}>
        {(loading || saving) ? (
          <div className="profile-loading">
            <div className="loading-spinner"></div>
            <span>{loading ? 'Cargando...' : 'Guardando en JSON...'}</span>
          </div>
        ) : image ? (
          <img src={image} alt="Perfil" className="profile-image" />
        ) : (
          <div className="profile-image-placeholder">
            <span className="upload-icon">📷</span>
            <span>Subir imagen</span>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
          style={{ display: "none" }}
          ref={fileInputRef}
          onChange={handleImageChange}
          disabled={loading || saving}
        />
      </div>
      
      {/* Modal de éxito */}
      {showModal && (
        <div className="profile-modal-overlay" onClick={closeModal}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-success-icon">✓</div>
            <h2>Imagen guardada en JSON</h2>
            <p>Tu foto de perfil ha sido guardada en la tabla "perfil" con el atributo "foto_perfil"</p>
            <button onClick={closeModal} className="modal-btn-primary">
              Continuar
            </button>
          </div>
        </div>
      )}
      
      {/* Modal de error */}
      {error && (
        <div className="profile-modal-overlay" onClick={closeError}>
          <div className="profile-modal profile-modal-error" onClick={e => e.stopPropagation()}>
            <div className="modal-error-icon">⚠️</div>
            <h2>Error al subir imagen</h2>
            <p>{error}</p>
            <button onClick={closeError} className="modal-btn-secondary">
              Intentar de nuevo
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileImageUploader;
