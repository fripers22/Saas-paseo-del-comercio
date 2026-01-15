import { useState } from 'react';
import { initialBusinessDays } from '../../../../../shared/data/CreateStore/storeData';

export const useBusinessDays = () => {
  const [businessDays, setBusinessDays] = useState(initialBusinessDays);
  const [defaultOpenTime, setDefaultOpenTime] = useState('08:00');
  const [defaultCloseTime, setDefaultCloseTime] = useState('22:00');

  const toggleDaySelection = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          selected: !day.selected,
          openTime: !day.selected && !day.closed ? defaultOpenTime : day.openTime,
          closeTime: !day.selected && !day.closed ? defaultCloseTime : day.closeTime
        } : day
      )
    );
  };

  const toggleDayClosed = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          closed: !day.closed,
          selected: !day.closed ? false : day.selected
        } : day
      )
    );
  };

  const applyHoursToSelectedDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.selected && !day.closed 
          ? { 
              ...day, 
              openTime: defaultOpenTime,
              closeTime: defaultCloseTime
            } 
          : day
      )
    );
  };

  const selectAllDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        selected: true,
        closed: false,
        openTime: defaultOpenTime,
        closeTime: defaultCloseTime
      }))
    );
  };

  const deselectAllDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        selected: false 
      }))
    );
  };

  const selectWeekdays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => {
        const isWeekday = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.id);
        return {
          ...day, 
          selected: isWeekday,
          closed: isWeekday ? false : day.closed,
          openTime: isWeekday ? defaultOpenTime : day.openTime,
          closeTime: isWeekday ? defaultCloseTime : day.closeTime
        };
      })
    );
  };

  const selectWeekend = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => {
        const isWeekend = ['saturday', 'sunday'].includes(day.id);
        return {
          ...day, 
          selected: isWeekend,
          closed: isWeekend ? false : day.closed,
          openTime: isWeekend ? defaultOpenTime : day.openTime,
          closeTime: isWeekend ? defaultCloseTime : day.closeTime
        };
      })
    );
  };

  const markAllClosed = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        closed: true,
        selected: false
      }))
    );
  };

  return {
    businessDays,
    setBusinessDays,
    defaultOpenTime,
    setDefaultOpenTime,
    defaultCloseTime,
    setDefaultCloseTime,
    toggleDaySelection,
    toggleDayClosed,
    applyHoursToSelectedDays,
    selectAllDays,
    deselectAllDays,
    selectWeekdays,
    selectWeekend,
    markAllClosed
  };
};