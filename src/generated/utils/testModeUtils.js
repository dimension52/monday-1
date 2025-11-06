// Test Mode Utility
// Manages test mode state and generates incremental test data for calendar testing

const TEST_MODE_KEY = 'test_mode_enabled';

/**
 * Check if test mode is currently enabled
 * @returns {boolean}
 */
export const isTestModeEnabled = () => {
  try {
    const value = localStorage.getItem(TEST_MODE_KEY);
    return value === 'true';
  } catch (error) {
    console.warn('Failed to read test mode state:', error);
    return false;
  }
};

/**
 * Enable or disable test mode
 * @param {boolean} enabled - Whether to enable test mode
 */
export const setTestMode = (enabled) => {
  try {
    localStorage.setItem(TEST_MODE_KEY, enabled ? 'true' : 'false');
  } catch (error) {
    console.warn('Failed to set test mode state:', error);
  }
};

/**
 * Generate test data with incremental pattern for prior month (full) + current month (up to today)
 * Pattern starts at 0 and increments: 0, 1, 2, 3, 4, 5, 6, 7, 8, 0, 1, 2...
 * @returns {Object} Test interaction data matching useInteractionData structure
 */
export const generateTestData = () => {
  console.log('🧪 TEST MODE: Generating test data...');
  
  const interactions = {};
  const categoryData = {
    'Email': { label: 'Email', color: '#216edf', count: 0, dates: [] },
    'Phone': { label: 'Phone', color: '#579bfc', count: 0, dates: [] },
    'Visit': { label: 'Visit', color: '#66ccff', count: 0, dates: [] },
    'Event': { label: 'Event', color: '#037f4c', count: 0, dates: [] },
    'Hospitality': { label: 'Hospitality', color: '#9cd326', count: 0, dates: [] }
  };
  const itemsByDate = {};
  const leaveData = {};

  const categories = ['Email', 'Phone', 'Visit', 'Event', 'Hospitality'];
  
  // Get current date info
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const today = now.getDate();
  
  // Calculate prior month
  const priorMonth = currentMonth === 0 ? 11 : currentMonth - 1;
  const priorYear = currentMonth === 0 ? currentYear - 1 : currentYear;
  
  console.log(`🧪 Generating data for ${priorYear}-${priorMonth + 1} (full month) and ${currentYear}-${currentMonth + 1} (up to day ${today})`);
  
  let dayCounter = 0; // Counter for incremental pattern
  
  // PART 1: Generate for full prior month
  const daysInPriorMonth = new Date(priorYear, priorMonth + 1, 0).getDate();
  
  for (let day = 1; day <= daysInPriorMonth; day++) {
    const date = new Date(priorYear, priorMonth, day);
    const dateStr = `${priorYear}-${String(priorMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      console.log(`🧪 ${dateStr}: Skipping weekend (day ${dayOfWeek})`);
      continue;
    }
    
    // Incremental pattern: 0, 1, 2, 3, 4, 5, 6, 7, 8, then repeat
    const interactionCount = dayCounter % 9;
    dayCounter++;
    
    interactions[dateStr] = interactionCount;
    console.log(`🧪 ${dateStr}: ${interactionCount} interactions (counter: ${dayCounter})`);
    
    // Generate individual items for this date
    if (interactionCount > 0) {
      const items = [];
      
      for (let i = 0; i < interactionCount; i++) {
        // Rotate through categories
        const category = categories[i % categories.length];
        const categoryInfo = categoryData[category];
        
        items.push({
          id: `test_${dateStr}_${i}`,
          name: `Test Person ${i + 1}`,
          category: category,
          categoryColor: categoryInfo.color,
          individualId: null
        });
        
        // Update category breakdown
        categoryInfo.count++;
        categoryInfo.dates.push(dateStr);
      }
      
      itemsByDate[dateStr] = items;
      console.log(`🧪 ${dateStr}: Created ${items.length} individual items`);
    }
  }
  
  console.log(`🧪 Prior month complete. Moving to current month. Day counter at: ${dayCounter}`);
  
  // PART 2: Generate for current month up to today
  for (let day = 1; day <= today; day++) {
    const date = new Date(currentYear, currentMonth, day);
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    
    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      console.log(`🧪 ${dateStr}: Skipping weekend (day ${dayOfWeek})`);
      continue;
    }
    
    // Continue incremental pattern
    const interactionCount = dayCounter % 9;
    dayCounter++;
    
    interactions[dateStr] = interactionCount;
    console.log(`🧪 ${dateStr}: ${interactionCount} interactions (counter: ${dayCounter})`);
    
    // Generate individual items for this date
    if (interactionCount > 0) {
      const items = [];
      
      for (let i = 0; i < interactionCount; i++) {
        // Rotate through categories
        const category = categories[i % categories.length];
        const categoryInfo = categoryData[category];
        
        items.push({
          id: `test_${dateStr}_${i}`,
          name: `Test Person ${i + 1}`,
          category: category,
          categoryColor: categoryInfo.color,
          individualId: null
        });
        
        // Update category breakdown
        categoryInfo.count++;
        categoryInfo.dates.push(dateStr);
      }
      
      itemsByDate[dateStr] = items;
      console.log(`🧪 ${dateStr}: Created ${items.length} individual items`);
    }
  }

  const finalData = {
    interactions,
    categoryData,
    itemsByDate,
    leaveData
  };

  console.log('🧪 TEST MODE: Final generated data:', {
    totalDays: Object.keys(interactions).length,
    totalInteractions: Object.values(interactions).reduce((sum, count) => sum + count, 0),
    categories: Object.keys(categoryData).map(cat => `${cat}: ${categoryData[cat].count}`),
    dateRange: `${priorYear}-${priorMonth + 1} (full) + ${currentYear}-${currentMonth + 1} (to day ${today})`,
    sampleDates: Object.keys(interactions).slice(0, 5),
    interactionsObject: Object.keys(interactions).length > 0 ? 'YES' : 'NO',
    itemsByDateObject: Object.keys(itemsByDate).length > 0 ? 'YES' : 'NO'
  });

  return finalData;
};