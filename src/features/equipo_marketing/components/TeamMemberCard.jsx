/**
 * =========================================
 * COMPONENTE: TeamMemberCard
 * =========================================
 * 
 * Card individual de miembro del equipo
 * Layout horizontal: foto izquierda, info derecha
 */

import React, { useState } from 'react';
import styles from '../styles/ContactModal.module.css';

export const TeamMemberCard = ({ miembro }) => {
  if (!miembro) return null;

  const [imageError, setImageError] = useState(false);
  const { nombre, rol, funcion, foto_url } = miembro;

  return (
    <div className={styles.memberCard}>
      {/* Foto circular - Izquierda */}
      <div className={styles.memberPhotoContainer}>
        {!imageError && foto_url ? (
          <img
            src={foto_url}
            alt={nombre}
            className={styles.memberPhoto}
            onError={() => setImageError(true)}
          />
        ) : (
          <svg
            className={styles.memberPhoto}
            viewBox="0 0 100 100"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="50" cy="50" r="50" fill="#e0e0e0" />
            <circle cx="50" cy="35" r="12" fill="#999" />
            <path d="M 30 60 Q 50 45 70 60 L 70 100 L 30 100 Z" fill="#999" />
          </svg>
        )}
      </div>

      {/* Contenido - Centro/Derecha */}
      <div className={styles.memberContent}>
        {/* Nombre */}
        <h3 className={styles.memberName}>{nombre}</h3>

        {/* Rol */}
        <p className={styles.memberRole}>{rol}</p>

        {/* Función */}
        <p className={styles.memberDescription}>{funcion}</p>
      </div>
    </div>
  );
};

export default TeamMemberCard;

