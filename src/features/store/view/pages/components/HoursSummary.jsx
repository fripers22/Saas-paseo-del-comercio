import { IconClock, IconX } from '@tabler/icons-react';
import styles from './business-days.module.css'; // Mismo módulo que DaySelector y HoursConfig

export const HoursSummary = ({ businessDays, formatTime }) => {
  const openDays = businessDays.filter(day => day.selected && !day.closed);
  const isEmpty = openDays.length === 0;

  return (
    <div className={`${styles["hours-summary-container"]} ${isEmpty ? styles["hours-summary-empty-state"] : ''}`}>
      <h4>Resumen de horarios:</h4>
      
      {openDays.length > 0 ? (
        <div className={styles["summary-grid"]}>
          {openDays.map(day => (
            <div key={day.id} className={styles["summary-day-item"]}>
              <div className={styles["summary-day-header"]}>
                <span className={styles["summary-day-name"]}>{day.label}</span>
                <span className={styles["summary-day-status"]}>Activo</span>
              </div>
              <div className={styles["summary-day-hours"]}>
                <IconClock size={14} style={{ marginRight: '5px' }} />
                {formatTime(day.openTime)} - {formatTime(day.closeTime)}
              </div>
            </div>
          ))}
          
          {businessDays.filter(day => day.closed).map(day => (
            <div key={day.id} className={styles["summary-day-item"]}>
              <div className={styles["summary-day-header"]}>
                <span className={styles["summary-day-name"]}>{day.label}</span>
                <span className={`${styles["summary-day-status"]} ${styles["closed"]}`}>Cerrado</span>
              </div>
              <div className={styles["summary-day-hours"]}>
                <IconX size={14} style={{ marginRight: '5px' }} />
                No disponible
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles["empty-summary"]}>
          <div className={styles["empty-icon"]}>📅</div>
          <p>No hay días seleccionados para mostrar</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Selecciona días en las casillas superiores y configura sus horarios
          </p>
        </div>
      )}
    </div>
  );
};