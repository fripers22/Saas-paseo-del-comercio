/**
 * =========================================
 * COMPONENTE: MarketingTeamRight
 * =========================================
 * 
 * Sección derecha del modal
 * Muestra miembros con carousel secuencial cada 5 segundos
 */

import TeamMemberCard from './TeamMemberCard';
import styles from '../styles/ContactModal.module.css';

export const MarketingTeamRight = ({ miembros, loading }) => {
  if (loading) {
    return (
      <div className={styles.rightSection}>
        <div className={styles.loadingContainer}>
          <p>Cargando equipo...</p>
        </div>
      </div>
    );
  }

  if (!miembros || miembros.length === 0) {
    return (
      <div className={styles.rightSection}>
        <h2 className={styles.rightTitle}>Nuestro Equipo</h2>
        <div className={styles.emptyState}>
          <p>No hay miembros disponibles</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.rightSection}>
      <h2 className={styles.rightTitle}>Nuestro Equipo</h2>
      <div className={styles.membersList}>
        {miembros.map((miembro, index) => (
          <div
            key={miembro.id || index}
            className={styles.memberRowWrapper}
            style={{ animationDelay: `${index * 5}s` }}
          >
            <TeamMemberCard miembro={miembro} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default MarketingTeamRight;
