code.javascript
javascript

// API Call Tracking Utility
// Tracks all API calls by feature for debugging and optimization

const TRACKING_KEY = 'api_tracking_v1';
const MAX_HISTORY_ITEMS = 100; // Keep last 100 calls per feature

/**
 * Get current tracking data from localStorage
 */
const getTrackingData = () => {
  try {
    const data = localStorage.getItem(TRACKING_KEY);
    return data ? JSON.parse(data) : {};
  } catch (error) {
    console.warn('Failed to read API tracking data:', error);
    return {};
  }
};

/**
 * Save tracking data to localStorage
 */
const saveTrackingData = (data) => {
  try {
    localStorage.setItem(TRACKING_KEY, JSON.stringify(data));
  } catch (error) {
    console.warn('Failed to save API tracking data:', error);
  }
};

/**
 * Track an API call
 * @param {string} feature - Feature/component name (e.g., "Board Items Fetch")
 * @param {string} method - API method called (e.g., "getPaginatedBoardItems")
 * @param {boolean} success - Whether the call succeeded
 * @param {Error|null} error - Error if failed
 */
export const trackApiCall = (feature, method, success = true, error = null) => {
  const data = getTrackingData();
  
  const callRecord = {
    timestamp: Date.now(),
    method,
    success,
    error: error ? error.message : null
  };
  
  if (!data[feature]) {
    data[feature] = {
      count: 0,
      successCount: 0,
      errorCount: 0,
      lastCall: null,
      history: []
    };
  }
  
  // Update metrics
  data[feature].count++;
  if (success) {
    data[feature].successCount++;
  } else {
    data[feature].errorCount++;
  }
  data[feature].lastCall = callRecord.timestamp;
  
  // Add to history (keep last MAX_HISTORY_ITEMS)
  data[feature].history.unshift(callRecord);
  if (data[feature].history.length > MAX_HISTORY_ITEMS) {
    data[feature].history = data[feature].history.slice(0, MAX_HISTORY_ITEMS);
  }
  
  saveTrackingData(data);
};

/**
 * Get all API metrics
 * @returns {Object} Metrics by feature
 */
export const getApiMetrics = () => {
  return getTrackingData();
};

/**
 * Get summary metrics
 * @returns {Object} Summary statistics
 */
export const getApiSummary = () => {
  const data = getTrackingData();
  
  let totalCalls = 0;
  let totalSuccess = 0;
  let totalErrors = 0;
  let rateLimitErrors = 0;
  
  Object.values(data).forEach(feature => {
    totalCalls += feature.count;
    totalSuccess += feature.successCount;
    totalErrors += feature.errorCount;
    
    // Count rate limit errors
    rateLimitErrors += feature.history.filter(call => 
      call.error && call.error.includes('rate limit')
    ).length;
  });
  
  return {
    totalCalls,
    totalSuccess,
    totalErrors,
    rateLimitErrors,
    successRate: totalCalls > 0 ? ((totalSuccess / totalCalls) * 100).toFixed(1) : 0,
    features: Object.keys(data).length
  };
};

/**
 * Clear all tracking data
 */
export const clearMetrics = () => {
  try {
    localStorage.removeItem(TRACKING_KEY);
  } catch (error) {
    console.warn('Failed to clear API tracking data:', error);
  }
};

/**
 * Export metrics as JSON
 * @returns {string} JSON string of metrics
 */
export const exportMetrics = () => {
  const data = getTrackingData();
  const summary = getApiSummary();
  
  return JSON.stringify({
    exportedAt: new Date().toISOString(),
    summary,
    details: data
  }, null, 2);
};