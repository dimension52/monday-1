import { useState, useEffect, useCallback } from 'react';
import { getPaginatedBoardItemsWithColumnValues, executeGraphQL } from '../../api';
import { formatLocalDate } from '../utils/dateUtils';
import { isRateLimitError, createRateLimitError } from '../utils/rateLimitUtils';
import { trackApiCall } from '../utils/apiTracking';
import { isTestModeEnabled, generateTestData } from '../utils/testModeUtils';

const useInteractionData = (boardId, settings) => {
  const [interactionData, setInteractionData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dateRange, setDateRange] = useState(null);
  const [rateLimited, setRateLimited] = useState(false);

  const fetchInteractionData = useCallback(async () => {
    // CRITICAL: Check test mode FIRST - bypass all API calls if enabled
    if (isTestModeEnabled()) {
      setLoading(true);
      
      // Simulate loading delay for realism
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const testData = generateTestData();
      setInteractionData(testData);
      
      // Set date range to current year
      const now = new Date();
      setDateRange({
        earliest: new Date(now.getFullYear(), 0, 1),
        latest: new Date(now.getFullYear(), 11, 31),
        hasData: true
      });
      
      setLoading(false);
      setError(null);
      setRateLimited(false);
      return;
    }

    if (!boardId || !settings?.individualsBoardId) return;

    setLoading(true);
    setError(null);

    try {
      let allItems = [];
      let cursor = null;
      let hasMoreData = true;

      // Fetch all items with optimized query (NO subitems to reduce complexity)
      while (hasMoreData) {
        // Custom query without subitems - dramatically reduces complexity
        const query = `
          query {
            boards(ids: [${boardId}]) {
              items_page(limit: 100${cursor ? `, cursor: "${cursor}"` : ''}) {
                cursor
                items {
                  id
                  name
                  column_values(ids: ["date4", "color_mktvenp7"]) {
                    id
                    text
                    value
                    type
                  }
                }
              }
            }
          }
        `;

        const response = await executeGraphQL(query);
        trackApiCall('Board Items Fetch', 'executeGraphQL (custom query, no subitems)', true);
        
        if (!response?.boards?.[0]?.items_page) {
          throw new Error('No interaction data found');
        }

        const itemsPage = response.boards[0].items_page;
        const items = itemsPage.items || [];
        
        allItems = [...allItems, ...items];
        
        // Check if there are more pages
        cursor = itemsPage.cursor;
        hasMoreData = cursor && items.length === 100;
      }
      
      // STEP 1: Group interactions by date, track leave days, build category data, AND store individual items (WITHOUT individualIds yet)
      const dataByDate = {};
      const leaveByDate = {};
      const categoryBreakdown = {};
      const itemsByDate = {}; // Store individual items per date with individualId
      const allDates = [];

      // Category mapping
      const categoryMap = {
        0: { label: 'Event', color: '#037f4c' },
        2: { label: 'Hospitality', color: '#9cd326' },
        3: { label: 'Email', color: '#216edf' },
        105: { label: 'Visit', color: '#66ccff' },
        156: { label: 'Phone', color: '#579bfc' }
      };

      allItems.forEach((item) => {
        const dateColumn = item.column_values?.find(col => col.id === 'date4');
        const categoryColumn = item.column_values?.find(col => col.id === 'color_mktvenp7');
        
        if (dateColumn?.value) {
          try {
            const dateValue = JSON.parse(dateColumn.value);
            const dateStr = dateValue.date;
            
            if (dateStr) {
              dataByDate[dateStr] = (dataByDate[dateStr] || 0) + 1;
              allDates.push(dateStr);

              // Process category data
              if (categoryColumn?.value) {
                try {
                  const categoryValue = JSON.parse(categoryColumn.value);
                  const categoryIndex = categoryValue.index;
  
                  // Check for Sick Leave (index 4) or Annual Leave (index 7)
                  if (categoryIndex === 4) {
                    leaveByDate[dateStr] = 'Sick Leave';
                  } else if (categoryIndex === 7) {
                    leaveByDate[dateStr] = 'Annual Leave';
                  }
  
                  // Count categories (exclude leave categories from breakdown)
                  if (categoryIndex !== 4 && categoryIndex !== 7) {
                    const category = categoryMap[categoryIndex];
                    if (category) {
                      const key = category.label;
                      if (!categoryBreakdown[key]) {
                        categoryBreakdown[key] = {
                          label: category.label,
                          color: category.color,
                          count: 0,
                          dates: []
                        };
                      }
                      categoryBreakdown[key].count++;
                      categoryBreakdown[key].dates.push(dateStr);
          
                      // Store individual item details for this date
                      // individualId will be populated later for today's items only
                      if (!itemsByDate[dateStr]) {
                        itemsByDate[dateStr] = [];
                      }
                      itemsByDate[dateStr].push({
                        id: item.id,
                        name: item.name,
                        category: category.label,
                        categoryColor: category.color,
                        individualId: null // Will be populated for today's items only
                      });
                    }
                  }
                } catch (categoryParseError) {
                  console.warn('Failed to parse category value:', categoryColumn.value);
                }
              }
            }
          } catch (parseError) {
            console.warn('Failed to parse date value:', parseError);
          }
        }
      });

      // STEP 2: Fetch individual IDs ONLY for today's interactions using linked_items
      // This is the ONLY way to get board relation data - the column itself always returns null
      const today = new Date();
      const todayStr = formatLocalDate(today);
      const todayItems = itemsByDate[todayStr] || [];
      
      if (todayItems.length > 0 && settings?.interactionToIndividualColumnId && settings?.individualsBoardId) {
        const todayItemIds = todayItems.map(item => item.id);
        const individualsMap = {}; // Map of interactionId -> individualId
        
        const chunkSize = 25; // Monday API limit for items(ids: [...])
        for (let i = 0; i < todayItemIds.length; i += chunkSize) {
          const chunk = todayItemIds.slice(i, i + chunkSize);
          
          const query = `
            query {
              items(ids: [${chunk.join(',')}]) {
                id
                linked_items(link_to_item_column_id: "${settings.interactionToIndividualColumnId}", linked_board_id: ${settings.individualsBoardId}) {
                  id
                }
              }
            }
          `;
          
          try {
            const response = await executeGraphQL(query);
            trackApiCall("Today's Interactions Lookup", 'executeGraphQL (linked_items)', true);
            if (response?.items) {
              response.items.forEach(item => {
                const linkedIndividuals = item.linked_items || [];
                if (linkedIndividuals.length > 0) {
                  individualsMap[item.id] = linkedIndividuals[0].id;
                }
              });
            }
          } catch (error) {
            trackApiCall("Today's Interactions Lookup", 'executeGraphQL (linked_items)', false, error);
            if (isRateLimitError(error)) {
              console.warn('Rate limit hit while fetching today\'s individuals - continuing without individual data');
              break;
            }
            console.warn('Error fetching individuals for today\'s chunk:', error);
          }
          
          // Small delay between chunks
          if (i + chunkSize < todayItemIds.length) {
            await new Promise(resolve => setTimeout(resolve, 50));
          }
        }
        
        // Update today's items with individualIds
        itemsByDate[todayStr] = todayItems.map(item => ({
          ...item,
          individualId: individualsMap[item.id] || null
        }));
      }

      // Calculate date range for navigation
      if (allDates.length > 0) {
        const sortedDates = allDates.sort();
        const earliestDate = new Date(sortedDates[0]);
        const latestDate = new Date(sortedDates[sortedDates.length - 1]);
        
        setDateRange({
          earliest: earliestDate,
          latest: latestDate,
          hasData: true
        });
      } else {
        setDateRange({ hasData: false });
      }

      setInteractionData({
        interactions: dataByDate,
        leaveData: leaveByDate,
        categoryData: categoryBreakdown,
        itemsByDate: itemsByDate
      });
    } catch (err) {
      trackApiCall('Board Items Fetch', 'getPaginatedBoardItemsWithColumnValues', false, err);
      if (isRateLimitError(err)) {
        setRateLimited(true);
        setError(createRateLimitError());
        console.warn('⚠️ RATE LIMIT: Using empty data. App will recover when limit resets.');
        
        // Set empty data instead of crashing
        setInteractionData({ interactions: {}, leaveData: {}, categoryData: {}, itemsByDate: {} });
        setDateRange({ hasData: false });
      } else {
        console.error('Error fetching interaction data:', err);
        setError(err);
      }
    } finally {
      setLoading(false);
    }
  }, [boardId, settings?.individualsBoardId, settings?.organisationsBoardId, settings?.interactionToIndividualColumnId, settings?.individualToOrganisationColumnId]);

  const refetch = useCallback(() => {
    fetchInteractionData();
  }, [fetchInteractionData]);

  useEffect(() => {
    fetchInteractionData();
  }, [fetchInteractionData]);

  return {
    interactionData,
    loading,
    error,
    refetch,
    dateRange,
    rateLimited
  };
};

export default useInteractionData;