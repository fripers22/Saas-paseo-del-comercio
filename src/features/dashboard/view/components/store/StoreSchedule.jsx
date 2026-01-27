import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreSchedule.module.css';

export default function StoreSchedule({ schedules, isMobile, isTablet }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  // Función para convertir formato 24h a 12h AM/PM
  const convertTo12Hour = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minutes} ${ampm}`;
  };

  // Crear array de 7 días con sus horarios correspondientes
  const getDaysSchedule = () => {
    const days = [
      { id: 1, name: 'Lun', fullName: 'Lunes', color: '#10b981' },
      { id: 2, name: 'Mar', fullName: 'Martes', color: '#3b82f6' },
      { id: 3, name: 'Mié', fullName: 'Miércoles', color: '#ef4444' },
      { id: 4, name: 'Jue', fullName: 'Jueves', color: '#10b981' },
      { id: 5, name: 'Vie', fullName: 'Viernes', color: '#3b82f6' },
      { id: 6, name: 'Sáb', fullName: 'Sábado', color: '#ef4444' },
      { id: 7, name: 'Dom', fullName: 'Domingo', color: '#10b981' }
    ];

    return days.map(day => {
      const schedule = schedules.find(h => h.dia_semana === day.id);
      return {
        ...day,
        hasSchedule: !!schedule,
        isClosed: schedule?.cerrado || false,
        apertura: schedule?.apertura || null,
        cierre: schedule?.cierre || null
      };
    });
  };

  const daysSchedule = getDaysSchedule();

  return (
    <div className={styles.container}>
      <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
        🕒 Horarios de Atención
      </h3>
      
      {/* Grid con domingo centrado */}
      <div 
        className={`${styles.scheduleGrid} ${isMobile ? styles.mobile : ''} ${isTablet ? styles.tablet : ''}`}
      >
        {daysSchedule.map((day) => (
          <div
            key={day.id}
            className={`${styles.dayCard} ${!day.hasSchedule || day.isClosed ? styles.inactive : ''}`}
            style={{
              background: day.hasSchedule 
                ? `linear-gradient(135deg, ${day.color}15 0%, ${day.color}25 100%)`
                : (isDarkMode ? 'rgba(55, 65, 81, 0.2)' : 'rgba(243, 244, 246, 0.2)'),
              borderColor: day.hasSchedule 
                ? `${day.color}40`
                : (isDarkMode ? 'rgba(75, 85, 99, 0.2)' : 'rgba(229, 231, 235, 0.2)'),
              boxShadow: (day.hasSchedule && !day.isClosed) ? `0 4px 12px ${day.color}20` : 'none'
            }}
          >
            <div 
              className={styles.dayName}
              style={{
                color: day.hasSchedule ? day.color : (isDarkMode ? '#9ca3af' : '#6b7280')
              }}
            >
              {day.name}
            </div>
            
            {day.hasSchedule ? (
              day.isClosed ? (
                <div className={styles.closedLabel}>
                  Cerrado
                </div>
              ) : (
                <div className={`${styles.timeRange} ${isDarkMode ? styles.dark : ''}`}>
                  {convertTo12Hour(day.apertura)}
                  <br />-<br />
                  {convertTo12Hour(day.cierre)}
                </div>
              )
            ) : (
              <div className={`${styles.noData} ${isDarkMode ? styles.dark : ''}`}>
                Sin datos
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
