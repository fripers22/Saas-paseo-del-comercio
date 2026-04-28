import { IconCheck } from '@tabler/icons-react';
import styles from './business-days.module.css';

export const DaySelector = ({ businessDays, toggleDaySelection, unwrapped = false }) => {
  const selectedDaysCount = businessDays.filter(day => day.selected).length;
  const closedDaysCount = businessDays.filter(day => day.closed).length;

  const content = (
    <>
      <h4 className={styles["days-title"]}>Selecciona los días de atención:</h4>
      
      <div className={styles["days-grid"]}>
        {businessDays.map(day => (
          <div 
            key={day.id} 
            className={`${styles["day-item"]} ${day.selected ? styles["selected"] : ''} ${day.closed ? styles["closed"] : ''}`}
            onClick={() => toggleDaySelection(day.id)}
          >
            <div className={styles["day-content"]}>
              <h4 className={styles["day-name"]}>{day.label}</h4>
              {day.selected && !day.closed && (
                <div className={styles["day-hours-summary"]}>
                  <span>
                    {day.openTime && day.closeTime
                      ? `${day.openTime} - ${day.closeTime}`
                      : 'Sin horario'}
                  </span>
                </div>
              )}
              {day.closed && (
                <div className={styles["day-hours-summary"]} style={{color: 'var(--error-color)', fontSize: '0.85em'}}>
                  Cerrado
                </div>
              )}
              <div className={`${styles["day-checkbox"]} ${day.selected ? styles["selected"] : ''}`}>
                {day.selected && <IconCheck size={14} />}
              </div>
            </div>
          </div>
        ))}
      </div>
      
      <div className={styles["selected-days-info"]}>
        <span className={styles["selected-days-count"]}>
          {selectedDaysCount} días seleccionados
        </span>
        {closedDaysCount > 0 && (
          <span style={{ color: 'var(--error-color)' }}>
            • {closedDaysCount} días cerrados
          </span>
        )}
      </div>
    </>
  );

  if (unwrapped) {
    return content;
  }

  return (
    <div className={styles["days-selection-container"]}>
      {content}
    </div>
  );
};