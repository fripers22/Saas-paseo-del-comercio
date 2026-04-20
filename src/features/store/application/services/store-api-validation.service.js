export function sanitizeText(value) {
  if (!value) return value;

  return String(value)
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

export function isValidEmail(email) {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email));
}

export function validateBusinessSchedules(schedules = []) {
  for (const schedule of schedules) {
    if (schedule.cerrado) continue;

    const [openHour, openMinute] = String(schedule.apertura || '00:00').split(':').map(Number);
    const [closeHour, closeMinute] = String(schedule.cierre || '00:00').split(':').map(Number);

    const openInMinutes = (openHour * 60) + openMinute;
    const closeInMinutes = (closeHour * 60) + closeMinute;

    if (openInMinutes >= closeInMinutes) {
      return { valid: false, day: schedule.dia_semana };
    }
  }

  return { valid: true };
}
