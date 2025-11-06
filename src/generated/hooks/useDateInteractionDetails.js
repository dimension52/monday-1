import { useState, useEffect } from 'react';
import { getPaginatedBoardItemsWithColumnValues, executeGraphQL } from '../../api';
import { formatLocalDate } from '../utils/dateUtils';
import { isRateLimitError } from '../utils/rateLimitUtils';

const useDateInteractionDetails = (boardId, selectedDate) => {
  const [interactions, setInteractions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [rateLimited, setRateLimited] = useState(false);

  useEffect(() => {
    if (!boardId || !selectedDate) {
      setInteractions([]);
      return;
    }

    const fetchDateInteractions = async () => {
      setLoading(true);
      setError(null);

      try {
        const targetDateStr = formatLocalDate(selectedDate);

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
          
          if (!response?.boards?.[0]?.items_page) {
            break;
          }

          const itemsPage = response.boards[0].items_page;
          const items = itemsPage.items || [];
          
          allItems = [...allItems, ...items];
          
          cursor = itemsPage.cursor;
          hasMoreData = cursor && items.length === 100;
        }

        // Filter items for the selected date
        const dateInteractions = allItems.filter(item => {
          const dateColumn = item.column_values?.find(col => col.id === 'date4');
          if (dateColumn?.value) {
            try {
              const dateValue = JSON.parse(dateColumn.value);
              return dateValue.date === targetDateStr;
            } catch (e) {
              return false;
            }
          }
          return false;
        });

        // Process interactions with category information
        const processedInteractions = dateInteractions.map(item => {
          const categoryColumn = item.column_values?.find(col => col.id === 'color_mktvenp7');
          let category = 'Unknown';
          let categoryColor = '#9ca3af';

          if (categoryColumn?.text) {
            category = categoryColumn.text;
            // Extract color from settings if available
            try {
              const categoryValue = JSON.parse(categoryColumn.value || '{}');
              if (categoryValue.index !== undefined) {
                // Map category indices to colors (from board context)
                const colorMap = {
                  0: { label: 'Event', color: '#037f4c' },
                  1: { label: 'Resene Event', color: '#00c875' },
                  2: { label: 'Hospitality', color: '#9cd326' },
                  3: { label: 'Email', color: '#216edf' },
                  4: { label: 'Sick Leave', color: '#333333' },
                  6: { label: 'Public Holiday', color: '#757575' },
                  7: { label: 'Annual Leave', color: '#a9bee8' },
                  105: { label: 'Visit', color: '#66ccff' },
                  156: { label: 'Phone', color: '#579bfc' }
                };
                
                const categoryInfo = colorMap[categoryValue.index];
                if (categoryInfo) {
                  category = categoryInfo.label;
                  categoryColor = categoryInfo.color;
                }
              }
            } catch (e) {
              console.warn('Failed to parse category value:', e);
            }
          }

          return {
            id: item.id,
            name: item.name,
            category,
            categoryColor
          };
        });

        setInteractions(processedInteractions);
      } catch (err) {
        if (isRateLimitError(err)) {
          setRateLimited(true);
          console.warn('Rate limit hit in useDateInteractionDetails - showing empty state');
          setInteractions([]);
        } else {
          console.error('Error fetching date interactions:', err);
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDateInteractions();
  }, [boardId, selectedDate]);

  return { interactions, loading, error, rateLimited };
};

export default useDateInteractionDetails;