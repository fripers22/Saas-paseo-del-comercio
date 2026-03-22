import { IconClock, IconX } from '@tabler/icons-react';
import styles from './business-days.module.css'; // Mismo módulo que DaySelector y HoursConfig

export const HoursSummary = ({ businessDays, formatTime, unwrapped = false }) => {
  const openDays = businessDays.filter(day => day.selected && !day.closed);
  const closedDays = businessDays.filter(day => day.closed);
  const isEmpty = openDays.length === 0;

  const summaryItems = [
    ...openDays.map((day) => ({ day, status: 'active' })),
    ...closedDays.map((day) => ({ day, status: 'closed' }))
  ];

  const shouldUseFullWidth = (index) => {
    const total = summaryItems.length;
    if (total === 1) return index === 0;
    if (total === 4) return index === 3;
    if (total === 5) return index === 3 || index === 4;
    if (total === 7) return index === 6;
    return false;
  };

  const content = (
    <>
      <h4 className={styles["hours-block-title"]}>Resumen de horarios:</h4>
      
      {openDays.length > 0 ? (
        <div className={styles["summary-grid"]}>
          {summaryItems.map(({ day, status }, index) => (
            <div
              key={day.id}
              className={styles["summary-day-item"]}
              style={shouldUseFullWidth(index) ? { gridColumn: '1 / -1' } : undefined}
            >
              <div className={styles["summary-day-header"]}>
                <span className={styles["summary-day-name"]}>{day.label}</span>
                <span className={`${styles["summary-day-status"]} ${status === 'closed' ? styles["closed"] : ''}`}>
                  {status === 'closed' ? 'Cerrado' : 'Activo'}
                </span>
              </div>
              <div className={styles["summary-day-hours"]}>
                {status === 'closed' ? (
                  <>
                    <IconX size={14} style={{ marginRight: '5px' }} />
                    No disponible
                  </>
                ) : (
                  <>
                    <IconClock size={14} style={{ marginRight: '5px' }} />
                    {formatTime(day.openTime)} - {formatTime(day.closeTime)}
                  </>
                )}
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
    </>
  );

  if (unwrapped) {
    return content;
  }

  return (
    <div className={`${styles["hours-summary-container"]} ${isEmpty ? styles["hours-summary-empty-state"] : ''}`}>
      {content}
    </div>
  );
};