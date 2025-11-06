// Rate limit detection and handling utilities

/**
 * Check if an error is a rate limit error from Monday.com API
 * @param {Error} error - The error to check
 * @returns {boolean} - True if this is a rate limit error
 */
export const isRateLimitError = (error) => {
  if (!error) return false;
  
  // Check error message
  if (error?.message?.includes('DAILY_LIMIT_EXCEEDED')) return true;
  if (error?.message?.includes('Daily limit exceeded')) return true;
  
  // Check response errors array
  if (error?.response?.errors) {
    return error.response.errors.some(err => 
      err?.extensions?.code === 'DAILY_LIMIT_EXCEEDED' ||
      err?.message?.includes('Daily limit exceeded')
    );
  }
  
  // Check errors array directly
  if (Array.isArray(error?.errors)) {
    return error.errors.some(err =>
      err?.extensions?.code === 'DAILY_LIMIT_EXCEEDED' ||
      err?.message?.includes('Daily limit exceeded')
    );
  }
  
  return false;
};

/**
 * Create a user-friendly rate limit error
 * @returns {Error} - Formatted error for rate limits
 */
export const createRateLimitError = () => {
  return new Error('API rate limit exceeded. Some features may be temporarily unavailable. The app will recover automatically when the limit resets.');
};