import { IconReceipt, IconBuildingStore, IconFolderOpen, IconMail, IconBrandWhatsapp, IconTag, IconCalendar, IconCalendarX, IconClock, IconMapPin } from '@tabler/icons-react';
import styles from './_summary.module.css';

export const SummarySection = ({ storeData, tags, businessDays }) => {
  const selectedDaysCount = businessDays.filter(day => day.selected && !day.closed).length;
  const closedDaysCount = businessDays.filter(day => day.closed).length;
  const openDays = businessDays.filter(day => day.selected && !day.closed);

  const getScheduleSummary = () => {
    const selectedDays = businessDays.filter(day => day.selected && !day.closed);
    
    if (selectedDays.length === 0) {
      return 'No hay días seleccionados';
    }

    const scheduleMap = {};
    selectedDays.forEach(day => {
      const key = `${day.openTime}-${day.closeTime}`;
      if (!scheduleMap[key]) {
        scheduleMap[key] = [];
      }
      scheduleMap[key].push(day.label);
    });

    return Object.entries(scheduleMap).map(([schedule, days]) => {
      const [open, close] = schedule.split('-');
      return `${days.join(', ')}: ${open} - ${close}`;
    }).join(' | ');
  };

  return (
    <div className={styles["form-summary"]}>
      <h3>
        <span className={styles['title-content']}>
          <IconReceipt size={22} />
          <span>Resumen de tu Tienda</span>
        </span>
      </h3>
      <div className={styles["summary-content"]}>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconBuildingStore size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Nombre</span>
            <span className={styles["summary-value"]}>{storeData.name || 'No definido'}</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconFolderOpen size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Categoría</span>
            <span className={styles["summary-value"]}>{storeData.category || 'No seleccionada'}</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconMail size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Email</span>
            <span className={styles["summary-value"]}>{storeData.contactEmail || 'No definido'}</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconBrandWhatsapp size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>WhatsApp</span>
            <span className={styles["summary-value"]}>{storeData.socialMedia.whatsapp || 'No agregado'}</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconTag size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Etiquetas</span>
            <span className={styles["summary-value"]}>{tags.length} con iconos</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconCalendar size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Días atención</span>
            <span className={styles["summary-value"]}>{selectedDaysCount} días seleccionados</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconCalendarX size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Días cerrados</span>
            <span className={styles["summary-value"]}>{closedDaysCount} días</span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconClock size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Horario</span>
            <span className={styles["summary-value"]}>
              {openDays.length > 0 ? getScheduleSummary() : 'No configurado'}
            </span>
          </div>
        </div>
        <div className={styles["summary-item"]}>
          <span className={styles["summary-icon"]}><IconMapPin size={20} /></span>
          <div className={styles["summary-text"]}>
            <span className={styles["summary-label"]}>Ubicación</span>
            <span className={styles["summary-value"]}>
              {storeData.location.enabled ? (storeData.location.address ? 'Con mapa' : 'Sin dirección') : 'No activada'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};