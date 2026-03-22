/**
 * =========================================
 * COMPONENTE: TeamMemberCard
 * =========================================
 * 
 * Card individual de miembro del equipo
 * Layout horizontal: foto izquierda, info derecha
 */

import React, { useEffect, useState } from 'react';
import styles from '../styles/ContactModal.module.css';

const normalizeImageUrl = (value = '') => {
  const raw = String(value || '').trim();
  if (!raw) return '';

  // Convert Google Drive share URL into a direct thumbnail endpoint for <img>.
  const driveMatch = raw.match(/drive\.google\.com\/file\/d\/([^/]+)/i);
  if (driveMatch?.[1]) {
    return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1200`;
  }

  return raw;
};

const resolvePhotoCandidates = (miembro) => {
  const photo = normalizeImageUrl(miembro?.foto_url);

  return [photo].filter(Boolean);
};

export const TeamMemberCard = ({ miembro }) => {
  if (!miembro) return null;

  const { nombre, rol, funcion } = miembro;
  const normalizedName = String(nombre || '').trim().toLowerCase();
  const normalizedRole = String(rol || '').trim().toLowerCase();
  const shouldShowRole = normalizedRole && normalizedRole !== normalizedName;
  const photoCandidates = resolvePhotoCandidates(miembro);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [imageError, setImageError] = useState(false);
  const currentPhoto = photoCandidates[candidateIndex] || '';

  // Reset state when card receives a different member.
  useEffect(() => {
    setCandidateIndex(0);
    setImageError(false);
  }, [miembro?.id, miembro?.nombre, miembro?.foto_url]);

  const handleImageError = () => {
    const hasMoreCandidates = candidateIndex < photoCandidates.length - 1;

    if (hasMoreCandidates) {
      setCandidateIndex((prev) => prev + 1);
      return;
    }

    setImageError(true);
  };

  return (
    <div className={styles.memberCard}>
      {/* Foto circular - Izquierda */}
      <div className={styles.memberPhotoContainer}>
        {!imageError && currentPhoto ? (
          <img
            src={currentPhoto}
            alt={nombre}
            className={styles.memberPhoto}
            onError={handleImageError}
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
        {shouldShowRole ? <p className={styles.memberRole}>{rol}</p> : null}

        {/* Función */}
        <p className={styles.memberDescription}>{funcion}</p>
      </div>
    </div>
  );
};

export default TeamMemberCard;

