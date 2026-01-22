import { IconCalendar } from '@tabler/icons-react';
import { IconCheck, IconCalendar as IconCalendar2, IconSun, IconX, IconAlertCircle } from '@tabler/icons-react';
import { DaySelector } from './DaySelector';
import { HoursConfig } from './HoursConfig';
import { HoursSummary } from './HoursSummary';
import styles from './business-days.module.css';

export const BusinessDaysSection = (props) => {
  const {
    businessDays,
    defaultOpenTime,
    setDefaultOpenTime,
    defaultCloseTime,
    setDefaultCloseTime,
    toggleDaySelection,
    toggleDayClosed,
    applyHoursToSelectedDays,
    selectAllDays,
    selectWeekdays,
    selectWeekend,
    deselectAllDays,
    markAllClosed,
    fieldErrors = {}
  } = props;

  const selectedDaysCount = businessDays.filter(day => day.selected && !day.closed).length;
  
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'pm' : 'am';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div className={styles["business-days-section"]} id="business-days-section">
      <div className={styles["business-days-header"]}>
        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
          <IconCalendar size={22} />
          Horarios de Atención *
        </h3>
        <p>Selecciona los días de atención y configura los horarios</p>
        {fieldErrors.businessDays && (
          <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
            {fieldErrors.businessDays}
          </small>
        )}
      </div>

      <DaySelector
        businessDays={businessDays}
        toggleDaySelection={toggleDaySelection}
        toggleDayClosed={toggleDayClosed}
      />

      <HoursConfig
        defaultOpenTime={defaultOpenTime}
        setDefaultOpenTime={setDefaultOpenTime}
        defaultCloseTime={defaultCloseTime}
        setDefaultCloseTime={setDefaultCloseTime}
        selectedDaysCount={selectedDaysCount}
        applyHoursToSelectedDays={applyHoursToSelectedDays}
        formatTime={formatTime}
      />

      <HoursSummary
        businessDays={businessDays}
        formatTime={formatTime}
      />

      <div className={styles["days-actions"]}>
        <button 
          type="button" 
          className={`${styles["days-action-btn"]} ${styles["select-all"]}`}
          onClick={selectAllDays}
        >
          <IconCheck size={16} style={{ marginRight: '8px' }} />
          Seleccionar Todos
        </button>
        <button 
          type="button" 
          className={styles["days-action-btn"]}
          onClick={selectWeekdays}
        >
          <IconCalendar2 size={16} style={{ marginRight: '8px' }} />
          Solo Laborales
        </button>
        <button 
          type="button" 
          className={styles["days-action-btn"]}
          onClick={selectWeekend}
        >
          <IconSun size={16} style={{ marginRight: '8px' }} />
          fin de semana
        </button>
        <button 
          type="button" 
          className={styles["days-action-btn"]}
          onClick={deselectAllDays}
        >
          <IconX size={16} style={{ marginRight: '8px' }} />
          Limpiar Selección
        </button>
        <button 
          type="button" 
          className={`${styles["days-action-btn"]} ${styles["clear-all"]}`}
          onClick={markAllClosed}
        >
          <IconAlertCircle size={16} style={{ marginRight: '8px' }} />
          Marcar Todos Cerrados
        </button>
      </div>
    </div>
  );
};