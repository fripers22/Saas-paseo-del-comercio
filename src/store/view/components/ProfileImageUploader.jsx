import React, { useRef, useState } from "react";
// CSS importado en _app.jsx

const ProfileImageUploader = () => {
  const [image, setImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef();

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

  const handleImageChange = (e) => {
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
        if (e.target) e.target.value = ''; // Limpiar input
        return;
      }

      // Crear FileReader
      const reader = new FileReader();
      
      reader.onload = (event) => {
        try {
          if (event.target?.result) {
            setImage(event.target.result);
            setShowModal(true);
          }
        } catch (err) {
          setError('Error al procesar la imagen.');
        } finally {
          setLoading(false);
        }
      };
      
      reader.onerror = () => {
        setError('Error al cargar la imagen. Inténtelo de nuevo.');
        setLoading(false);
      };
      
      // Iniciar lectura del archivo
      reader.readAsDataURL(file);
      
      // Limpiar input para permitir resubida
      if (e.target) e.target.value = '';
      
    } catch (err) {
      console.error('Error en handleImageChange:', err);
      setError('Error inesperado. Inténtelo de nuevo.');
      setLoading(false);
    }
  };

  const handleUploadClick = () => {
    try {
      if (loading) return;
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
        {loading ? (
          <div className="profile-loading">
            <div className="loading-spinner"></div>
            <span>Cargando...</span>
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
          disabled={loading}
        />
      </div>
      
      {/* Modal de éxito */}
      {showModal && (
        <div className="profile-modal-overlay" onClick={closeModal}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-success-icon">✓</div>
            <h2>Imagen subida correctamente</h2>
            <p>Tu foto de perfil ha sido actualizada</p>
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
