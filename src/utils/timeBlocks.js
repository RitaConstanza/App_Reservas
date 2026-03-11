export const DAYS_OF_WEEK = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

export const generateWeeklyBlocks = () => {
  const timeLabels = [];
  const startHour = 8;
  const startMinute = 10;
  
  // End time is 16:45
  const endHour = 16;
  const endMinute = 45;
  
  let currentTotalMinutes = startHour * 60 + startMinute;
  const endTotalMinutes = endHour * 60 + endMinute;
  
  const blockDuration = 45;

  // Generate time intervals
  while (currentTotalMinutes < endTotalMinutes) {
    const nextTotalMinutes = currentTotalMinutes + blockDuration;
    
    const h1 = Math.floor(currentTotalMinutes / 60).toString().padStart(2, '0');
    const m1 = (currentTotalMinutes % 60).toString().padStart(2, '0');
    
    const actualNext = Math.min(nextTotalMinutes, endTotalMinutes);
    const h2 = Math.floor(actualNext / 60).toString().padStart(2, '0');
    const m2 = (actualNext % 60).toString().padStart(2, '0');
    
    timeLabels.push(`${h1}:${m1} - ${h2}:${m2}`);
    currentTotalMinutes = nextTotalMinutes;
  }
  
  // Generate block objects for each day
  const weeklyBlocks = {};
  
  DAYS_OF_WEEK.forEach(day => {
    const isWeekend = day === 'Sábado' || day === 'Domingo';
    weeklyBlocks[day] = timeLabels.map((timeLabel, index) => ({
      id: `${day}-${index}`,
      day,
      timeLabel,
      isAvailable: !isWeekend, // Weekends are disabled by default
      isWeekend,
      reserverName: null,
      reserverId: null
    }));
  });
  
  return { timeLabels, weeklyBlocks, DAYS_OF_WEEK };
};
