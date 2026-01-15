import { IconCheck } from '@tabler/icons-react';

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
    <div className="hours-config-container">
      <h4>Configurar horario para días seleccionados:</h4>
      <div className="hours-form">
        <div className="hours-input-group">
          <div className="time-field">
            <label>apertura:</label>
            <div className="time-input-wrapper">
              <input
                type="time"
                className="time-input"
                value={defaultOpenTime}
                onChange={(e) => setDefaultOpenTime(e.target.value)}
              />
              <span className="time-format">{formatTime(defaultOpenTime)}</span>
            </div>
          </div>
          
          <div className="time-separator"></div>
          
          <div className="time-field">
            <label>cierre:</label>
            <div className="time-input-wrapper">
              <input
                type="time"
                className="time-input"
                value={defaultCloseTime}
                onChange={(e) => setDefaultCloseTime(e.target.value)}
              />
              <span className="time-format">{formatTime(defaultCloseTime)}</span>
            </div>
          </div>
        </div>
        
        <button 
          type="button" 
          className="apply-hours-btn"
          onClick={applyHoursToSelectedDays}
          disabled={selectedDaysCount === 0}
        >
          <IconCheck size={16} style={{ marginRight: '8px' }} />
          Aplicar a {selectedDaysCount} días seleccionados
        </button>
        
        <p className="hours-help">
          El horario configurado se aplicará a todos los días seleccionados
        </p>
      </div>
    </div>
  );
};