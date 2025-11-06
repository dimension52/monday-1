// Shared date utility functions used across the application

/**
 * Format date as YYYY-MM-DD in local timezone
 * Fixes timezone issues by using local date components instead of UTC
 */
export const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Get ordinal suffix for day number (st, nd, rd, th)
 */
export const getOrdinalSuffix = (day) => {
  if (day > 3 && day < 21) return 'th';
  switch (day % 10) {
    case 1: return 'st';
    case 2: return 'nd';
    case 3: return 'rd';
    default: return 'th';
  }
};

/**
 * Check if date is a weekend (Saturday or Sunday)
 */
export const isWeekend = (date) => {
  const day = date.getDay();
  return day === 0 || day === 6;
};

/**
 * Check if date is today
 */
export const isToday = (date) => {
  return date.toDateString() === new Date().toDateString();
};

/**
 * Format date with ordinal suffix (e.g., "3rd September")
 */
export const formatDateWithOrdinal = (date) => {
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  return `${day}${getOrdinalSuffix(day)} ${month}`;
};