// Cache utilities for localStorage management
// Provides caching for individuals database to reduce API calls

const CACHE_KEY = 'individuals_cache_v2'; // v2 includes board ID
const CACHE_VERSION = 2;
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

/**
 * Get cached individuals data if valid (< 24 hours old) and matches board ID
 * @param {string} boardId - The individuals board ID to match against cache
 * @returns {Array|null} Cached individuals or null if expired/missing/wrong board
 */
export const getCachedIndividuals = (boardId) => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const parsed = JSON.parse(cached);
    
    // Validate cache structure
    if (!parsed.individuals || !parsed.timestamp || !parsed.boardId || parsed.version !== CACHE_VERSION) {
      clearCache();
      return null;
    }

    // Check if board ID matches (prevent cache conflicts between different boards)
    if (parsed.boardId !== boardId) {
      return null; // Don't clear - might be valid cache for another board
    }

    // Check if cache is still valid (< 24 hours old)
    const now = Date.now();
    const age = now - parsed.timestamp;
    
    if (age > CACHE_TTL) {
      clearCache();
      return null;
    }

    return parsed.individuals;
  } catch (error) {
    console.warn('Failed to read cache:', error);
    clearCache();
    return null;
  }
};

/**
 * Save individuals data to cache with current timestamp and board ID
 * @param {Array} individuals - Array of individual objects
 * @param {string} boardId - The individuals board ID this data belongs to
 */
export const setCachedIndividuals = (individuals, boardId) => {
  try {
    const cacheData = {
      individuals,
      boardId,
      timestamp: Date.now(),
      version: CACHE_VERSION
    };
    
    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.warn('Failed to write cache:', error);
    // If storage is full, clear cache and try again
    if (error.name === 'QuotaExceededError') {
      clearCache();
      try {
        localStorage.setItem(CACHE_KEY, JSON.stringify({
          individuals,
          boardId,
          timestamp: Date.now(),
          version: CACHE_VERSION
        }));
      } catch (retryError) {
        console.error('Failed to cache even after clearing:', retryError);
      }
    }
  }
};

/**
 * Update a single individual in the cache
 * Useful when fetching organization for one person
 * @param {string} personId - ID of person to update
 * @param {string} organization - Organization name
 * @param {string} boardId - The individuals board ID
 */
export const updateCachedIndividual = (personId, organization, boardId) => {
  try {
    const cached = getCachedIndividuals(boardId);
    if (!cached) return;

    const updated = cached.map(person => 
      person.id === personId 
        ? { ...person, organization }
        : person
    );

    setCachedIndividuals(updated, boardId);
  } catch (error) {
    console.warn('Failed to update cache:', error);
  }
};

/**
 * Clear the cache completely
 */
export const clearCache = () => {
  try {
    localStorage.removeItem(CACHE_KEY);
  } catch (error) {
    console.warn('Failed to clear cache:', error);
  }
};

/**
 * Get cache age in milliseconds
 * @returns {number|null} Age in ms or null if no cache
 */
export const getCacheAge = () => {
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const parsed = JSON.parse(cached);
    if (!parsed.timestamp) return null;

    return Date.now() - parsed.timestamp;
  } catch (error) {
    return null;
  }
};

/**
 * Check if cache is valid
 * @returns {boolean}
 */
export const isCacheValid = () => {
  const age = getCacheAge();
  return age !== null && age < CACHE_TTL;
};