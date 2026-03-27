import { IconCalendar } from '@tabler/icons-react';
import { DaySelector } from './DaySelector';
import { HoursConfig } from './HoursConfig';
import { HoursSummary } from './HoursSummary';
import styles from './business-days.module.css';

export const BusinessDaysSection = (props) => {
  const {
    flat = false,
    unified = false,
    businessDays,
    defaultOpenTime,
    setDefaultOpenTime,
    defaultCloseTime,
    setDefaultCloseTime,
    toggleDaySelection,
    applyHoursToSelectedDays,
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

  const content = (
    <>
      <div className={styles["business-days-header"]} id={unified ? 'business-days-section' : undefined}>
        <h3>
          <span className={styles['title-content']}>
            <IconCalendar size={22} />
            <span>Horarios</span>
          </span>
        </h3>
        <p>Selecciona los días de atención y configura los horarios</p>
        {fieldErrors.businessDays && (
          <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '5px' }}>
            {fieldErrors.businessDays}
          </small>
        )}
      </div>

      <div className={styles["schedule-layout"]}>
        <div className={styles["schedule-top"]}>
          <DaySelector
            businessDays={businessDays}
            toggleDaySelection={toggleDaySelection}
            unwrapped={unified}
          />
        </div>

        <div className={styles["schedule-bottom"]}>
          <div className={styles["schedule-bottom-left"]}>
            <HoursConfig
              unwrapped={unified}
              defaultOpenTime={defaultOpenTime}
              setDefaultOpenTime={setDefaultOpenTime}
              defaultCloseTime={defaultCloseTime}
              setDefaultCloseTime={setDefaultCloseTime}
              selectedDaysCount={selectedDaysCount}
              applyHoursToSelectedDays={applyHoursToSelectedDays}
              formatTime={formatTime}
            />
          </div>

          <div className={styles["schedule-bottom-right"]}>
            <HoursSummary
              unwrapped={unified}
              businessDays={businessDays}
              formatTime={formatTime}
            />
          </div>
        </div>
      </div>
    </>
  );

  if (unified) {
    return content;
  }

  return (
    <div className={`${styles["business-days-section"]} ${flat ? styles["flat-section"] : ''}`} id="business-days-section">
      {content}
    </div>
  );
};