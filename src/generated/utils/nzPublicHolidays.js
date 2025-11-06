// New Zealand Public Holidays utility
// This includes the main national public holidays - some regions may have additional holidays

const getNZPublicHolidays = (year) => {
  const holidays = [];
  
  // Fixed date holidays
  holidays.push(
    new Date(year, 0, 1),   // New Year's Day
    new Date(year, 0, 2),   // Day after New Year's Day
    new Date(year, 1, 6),   // Waitangi Day
    new Date(year, 3, 25),  // ANZAC Day
    new Date(year, 11, 25), // Christmas Day
    new Date(year, 11, 26)  // Boxing Day
  );
  
  // Variable date holidays (approximate - these change each year)
  // For production use, these should be updated annually or fetched from an API
  const yearSpecificHolidays = {
    2024: [
      new Date(2024, 2, 29),  // Good Friday
      new Date(2024, 3, 1),   // Easter Monday
      new Date(2024, 5, 3),   // King's Birthday
      new Date(2024, 5, 28),  // Matariki
      new Date(2024, 9, 28)   // Labour Day
    ],
    2025: [
      new Date(2025, 3, 18),  // Good Friday
      new Date(2025, 3, 21),  // Easter Monday
      new Date(2025, 5, 2),   // King's Birthday
      new Date(2025, 5, 20),  // Matariki
      new Date(2025, 9, 27)   // Labour Day
    ],
    2026: [
      new Date(2026, 3, 3),   // Good Friday
      new Date(2026, 3, 6),   // Easter Monday
      new Date(2026, 5, 1),   // King's Birthday
      new Date(2026, 5, 19),  // Matariki
      new Date(2026, 9, 26)   // Labour Day
    ]
  };
  
  if (yearSpecificHolidays[year]) {
    holidays.push(...yearSpecificHolidays[year]);
  }
  
  return holidays;
};

export const isNZPublicHoliday = (date) => {
  const year = date.getFullYear();
  const holidays = getNZPublicHolidays(year);
  
  return holidays.some(holiday => 
    holiday.getDate() === date.getDate() && 
    holiday.getMonth() === date.getMonth() && 
    holiday.getFullYear() === date.getFullYear()
  );
};

export const getNZPublicHolidayName = (date) => {
  if (!isNZPublicHoliday(date)) return null;
  
  const day = date.getDate();
  const month = date.getMonth();
  
  // Fixed date holidays
  if (month === 0 && day === 1) return "New Year's Day";
  if (month === 0 && day === 2) return "Day after New Year's";
  if (month === 1 && day === 6) return "Waitangi Day";
  if (month === 3 && day === 25) return "ANZAC Day";
  if (month === 11 && day === 25) return "Christmas Day";
  if (month === 11 && day === 26) return "Boxing Day";
  
  // Variable holidays (simplified check)
  if (month === 2 || month === 3) {
    // March/April - likely Easter
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 5) return "Good Friday";
    if (dayOfWeek === 1) return "Easter Monday";
  }
  
  if (month === 5) {
    if (day <= 7) return "King's Birthday";
    if (day >= 19) return "Matariki";
  }
  
  if (month === 9 && day >= 24) return "Labour Day";
  
  return "Public Holiday";
};