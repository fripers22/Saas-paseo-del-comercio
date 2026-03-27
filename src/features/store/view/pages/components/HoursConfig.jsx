import { IconCheck, IconClock, IconClockOff } from '@tabler/icons-react';
import styles from './business-days.module.css'; // Asumo que usas el mismo módulo CSS que DaySelector

export const HoursConfig = ({
  unwrapped = false,
  defaultOpenTime,
  setDefaultOpenTime,
  defaultCloseTime,
  setDefaultCloseTime,
  selectedDaysCount,
  applyHoursToSelectedDays,
  formatTime
}) => {
  const content = (
    <>
      <div className={styles["hours-header"]}>
        <h4 className={styles["hours-block-title"]}>⏰ Horario para días seleccionados</h4>
        <p className={styles["hours-subtitle"]}>Configura la apertura y cierre</p>
      </div>
      
      <div className={styles["hours-form"]}>
        <div className={styles["hours-inputs-row"]}>
          <div className={styles["time-input-block"]}>
            <div className={styles["time-icon-label"]}>
              <IconClock size={18} />
              <span>Apertura</span>
            </div>
            <input
              type="time"
              className={styles["time-input"]}
              value={defaultOpenTime}
              onChange={(e) => setDefaultOpenTime(e.target.value)}
            />
            <span className={styles["time-formatted"]}>{formatTime(defaultOpenTime)}</span>
          </div>
          
          <div className={styles["time-divider"]}>→</div>
          
          <div className={styles["time-input-block"]}>
            <div className={styles["time-icon-label"]}>
              <IconClockOff size={18} />
              <span>Cierre</span>
            </div>
            <input
              type="time"
              className={styles["time-input"]}
              value={defaultCloseTime}
              onChange={(e) => setDefaultCloseTime(e.target.value)}
            />
            <span className={styles["time-formatted"]}>{formatTime(defaultCloseTime)}</span>
          </div>
        </div>
        
        <button 
          type="button" 
          className={`${styles["apply-hours-btn"]} ${selectedDaysCount === 0 ? styles["btn-disabled"] : ''}`}
          onClick={applyHoursToSelectedDays}
          disabled={selectedDaysCount === 0}
        >
          <IconCheck size={18} />
          <span>Aplicar a {selectedDaysCount} {selectedDaysCount === 1 ? 'día' : 'días'}</span>
        </button>
        
        {selectedDaysCount === 0 && (
          <p className={styles["hours-info"]}>
            💡 Selecciona días arriba para aplicar horarios
          </p>
        )}
      </div>
    </>
  );

  if (unwrapped) {
    return content;
  }

  return <div className={styles["hours-config-container"]}>{content}</div>;
};