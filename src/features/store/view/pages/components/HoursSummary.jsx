import { IconClock, IconX } from '@tabler/icons-react';

export const HoursSummary = ({ businessDays, formatTime }) => {
  const openDays = businessDays.filter(day => day.selected && !day.closed);

  return (
    <div className="hours-summary-container">
      <h4>Resumen de horarios:</h4>
      
      {openDays.length > 0 ? (
        <div className="summary-grid">
          {openDays.map(day => (
            <div key={day.id} className="summary-day-item">
              <div className="summary-day-header">
                <span className="summary-day-name">{day.label}</span>
                <span className="summary-day-status">Activo</span>
              </div>
              <div className="summary-day-hours">
                <IconClock size={14} style={{ marginRight: '5px' }} />
                {formatTime(day.openTime)} - {formatTime(day.closeTime)}
              </div>
            </div>
          ))}
          
          {businessDays.filter(day => day.closed).map(day => (
            <div key={day.id} className="summary-day-item">
              <div className="summary-day-header">
                <span className="summary-day-name">{day.label}</span>
                <span className="summary-day-status closed">Cerrado</span>
              </div>
              <div className="summary-day-hours">
                <IconX size={14} style={{ marginRight: '5px' }} />
                No disponible
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-summary">
          <div className="empty-icon">📅</div>
          <p>No hay días seleccionados para mostrar</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            Selecciona días en las casillas superiores y configura sus horarios
          </p>
        </div>
      )}
    </div>
  );
};