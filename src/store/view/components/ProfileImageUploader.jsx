import React, { useRef, useState } from "react";
import "./ProfileImageUploader.css";

const ProfileImageUploader = () => {
  const [image, setImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const fileInputRef = useRef();

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImage(ev.target.result);
        setShowModal(true);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const closeModal = () => setShowModal(false);

  return (
    <div className="profile-image-uploader">
      <div className="profile-image-container" onClick={handleUploadClick}>
        {image ? (
          <img src={image} alt="Perfil" className="profile-image" />
        ) : (
          <div className="profile-image-placeholder">Subir imagen</div>
        )}
        <input
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          ref={fileInputRef}
          onChange={handleImageChange}
        />
      </div>
      {showModal && (
        <div className="profile-modal-overlay" onClick={closeModal}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            <h2>Imagen subida correctamente</h2>
            <button onClick={closeModal}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileImageUploader;
