import { IconCheck, IconX, IconClock } from '@tabler/icons-react';
import styles from './business-days.module.css';

export const DaySelector = ({ businessDays, toggleDaySelection, toggleDayClosed }) => {
  const selectedDaysCount = businessDays.filter(day => day.selected && !day.closed).length;
  const closedDaysCount = businessDays.filter(day => day.closed).length;

  return (
    <div className={styles["days-selection-container"]}>
      <h4>Selecciona los días de atención:</h4>
      
      <div className={styles["days-grid"]}>
        {businessDays.map(day => (
          <div 
            key={day.id} 
            className={`${styles["day-item"]} ${day.selected ? styles["selected"] : ''} ${day.closed ? styles["closed"] : ''}`}
            onClick={() => toggleDaySelection(day.id)}
          >
            <div className={styles["day-content"]}>
              <h4 className={styles["day-name"]}>{day.label}</h4>
              <div className={`${styles["day-checkbox"]} ${day.selected ? styles["selected"] : ''}`}>
                {day.selected && <IconCheck size={14} />}
              </div>
            </div>
            
            <button
              type="button"
              className={`${styles["day-close-btn"]} ${day.closed ? styles["closed"] : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleDayClosed(day.id);
              }}
              title={day.closed ? 'Abrir día' : 'Cerrar día'}
            >
              {day.closed ? <IconX size={14} /> : <IconClock size={14} />}
            </button>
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
    </div>
  );
};