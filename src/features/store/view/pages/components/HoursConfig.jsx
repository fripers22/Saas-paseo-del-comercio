import { IconCheck } from '@tabler/icons-react';
import styles from './business-days.module.css'; // Asumo que usas el mismo módulo CSS que DaySelector

export const HoursConfig = ({
  defaultOpenTime,
  setDefaultOpenTime,
  defaultCloseTime,
  setDefaultCloseTime,
  selectedDaysCount,
  applyHoursToSelectedDays,
  formatTime
}) => {
  return (
    <div className={styles["hours-config-container"]}>
      <h4>Configurar horario para días seleccionados:</h4>
      <div className={styles["hours-form"]}>
        <div className={styles["hours-input-group"]}>
          <div className={styles["time-field"]}>
            <label>apertura:</label>
            <div className={styles["time-input-wrapper"]}>
              <input
                type="time"
                className={styles["time-input"]}
                value={defaultOpenTime}
                onChange={(e) => setDefaultOpenTime(e.target.value)}
              />
              <span className={styles["time-format"]}>{formatTime(defaultOpenTime)}</span>
            </div>
          </div>
          
          <div className={styles["time-separator"]}></div>
          
          <div className={styles["time-field"]}>
            <label>cierre:</label>
            <div className={styles["time-input-wrapper"]}>
              <input
                type="time"
                className={styles["time-input"]}
                value={defaultCloseTime}
                onChange={(e) => setDefaultCloseTime(e.target.value)}
              />
              <span className={styles["time-format"]}>{formatTime(defaultCloseTime)}</span>
            </div>
          </div>
        </div>
        
        <button 
          type="button" 
          className={styles["apply-hours-btn"]}
          onClick={applyHoursToSelectedDays}
          disabled={selectedDaysCount === 0}
        >
          <IconCheck size={16} style={{ marginRight: '8px' }} />
          Aplicar a {selectedDaysCount} días seleccionados
        </button>
        
        <p className={styles["hours-help"]}>
          El horario configurado se aplicará a todos los días seleccionados
        </p>
      </div>
    </div>
  );
};