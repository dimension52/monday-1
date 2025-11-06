import { useState, useEffect } from 'react';
import { executeGraphQL, getPaginatedBoardItemsWithColumnValues, getBoardDetails } from '../../api';
import { getCachedIndividuals, setCachedIndividuals } from '../utils/cacheUtils';
import { isRateLimitError, createRateLimitError } from '../utils/rateLimitUtils';
import { trackApiCall } from '../utils/apiTracking';

const useIndividualsDatabase = (settings) => {
  const [individuals, setIndividuals] = useState([]);
  const [boardName, setBoardName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rateLimited, setRateLimited] = useState(false);
  const [settingsConfigured, setSettingsConfigured] = useState(false);
  const [lastBoardId, setLastBoardId] = useState(null);

  useEffect(() => {
    const fetchIndividuals = async () => {
      // Check if settings are configured
      if (!settings?.individualsBoardId || !settings?.organisationsBoardId) {
        setSettingsConfigured(false);
        setLoading(false);
        return;
      }

      setSettingsConfigured(true);
      
      // CRITICAL: If board ID changed, reset state to force fresh fetch
      if (lastBoardId && lastBoardId !== settings.individualsBoardId) {
        setIndividuals([]);
        setBoardName('');
        setLoading(true);
      }
      
      setLastBoardId(settings.individualsBoardId);
      
      const INDIVIDUALS_BOARD_ID = settings.individualsBoardId;
      const ORGANISATIONS_BOARD_ID = settings.organisationsBoardId;

      // Check cache first (board-specific)
      const cachedData = getCachedIndividuals(INDIVIDUALS_BOARD_ID);
      if (cachedData) {
        setIndividuals(cachedData);
        setLoading(false);

        // Also fetch board name if we don't have it
        if (!boardName) {
          try {
            const boardResponse = await getBoardDetails(INDIVIDUALS_BOARD_ID);
            const board = boardResponse?.boards?.[0];
            if (board?.name) {
              setBoardName(board.name);
            }
          } catch (err) {
            console.warn('Failed to fetch board name:', err);
          }
        }

        return; // Use cached data, no API calls needed!
      }

      // Cache miss or expired - fetch from API
      setLoading(true);
      setError(null);
      setRateLimited(false);

      try {
        // Fetch board name first
        try {
          const boardResponse = await getBoardDetails(INDIVIDUALS_BOARD_ID);
          const board = boardResponse?.boards?.[0];
          if (board?.name) {
            setBoardName(board.name);
          }
        } catch (err) {
          console.warn('Failed to fetch board name:', err);
        }
        
        let allItems = [];
        let cursor = null;
        let hasMoreData = true;

        // Fetch all individuals with optimized query (NO subitems, NO column_values to reduce complexity)
        while (hasMoreData) {
          // Ultra-minimal query - just id and name, no column_values needed
          // OPTIMIZATION: Increased limit to 500 (maximum) to reduce API calls
          const query = `
            query {
              boards(ids: [${INDIVIDUALS_BOARD_ID}]) {
                items_page(limit: 500${cursor ? `, cursor: "${cursor}"` : ''}) {
                  cursor
                  items {
                    id
                    name
                  }
                }
              }
            }
          `;

          const response = await executeGraphQL(query);
          trackApiCall('Individuals Database Fetch', 'executeGraphQL (custom query, no subitems)', true);
          
          if (!response?.boards?.[0]?.items_page) {
            break;
          }

          const itemsPage = response.boards[0].items_page;
          const items = itemsPage.items || [];
          
          allItems = [...allItems, ...items];
          
          cursor = itemsPage.cursor;
          hasMoreData = cursor && items.length === 500;
        }

        // OPTIMIZATION: Don't fetch organizations upfront - use lazy loading instead
        // This dramatically reduces initial load time and API calls
        // Organizations will be fetched on-demand when:
        // 1. A person is selected in the dropdown
        // 2. Today's interactions are displayed
        
        const individualsWithoutOrgs = allItems.map(item => ({
          id: item.id,
          name: item.name || 'Unnamed Individual',
          organization: '' // Empty - will be filled on-demand
        }));

        const sortedIndividuals = individualsWithoutOrgs.sort((a, b) => a.name.localeCompare(b.name));
        
        // Cache the results for future use (with board ID)
        setCachedIndividuals(sortedIndividuals, INDIVIDUALS_BOARD_ID);
        
        setIndividuals(sortedIndividuals);
      } catch (err) {
        if (isRateLimitError(err)) {
          setRateLimited(true);
          setError(createRateLimitError());
          console.warn('⚠️ RATE LIMIT: No individuals data available (cache empty). Please try again after limit resets.');
          
          // Set empty data
          setIndividuals([]);
        } else {
          console.error('Error fetching individuals:', err);
          setError(err);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchIndividuals();
  }, [settings?.individualsBoardId, settings?.organisationsBoardId, settings?.individualToOrganisationColumnId]);

  // Helper function to fetch organization for a single individual
  const fetchOrganizationForIndividual = async (individualId) => {
    if (!individualId || !settings?.organisationsBoardId || !settings?.individualToOrganisationColumnId) {
      return null;
    }
    
    try {
      const query = `
        query {
          items(ids: [${individualId}]) {
            id
            linked_items(link_to_item_column_id: "${settings.individualToOrganisationColumnId}", linked_board_id: ${settings.organisationsBoardId}) {
              id
              name
            }
          }
        }
      `;
      
      const response = await executeGraphQL(query);
      trackApiCall('Single Organization Lookup', 'executeGraphQL (linked_items)', true);
      
      if (response?.items?.[0]?.linked_items?.length > 0) {
        return response.items[0].linked_items[0].name;
      }
      return null;
    } catch (error) {
      trackApiCall('Single Organization Lookup', 'executeGraphQL (linked_items)', false, error);
      console.warn('Failed to fetch organization:', error);
      return null;
    }
  };

  return {
    individuals,
    boardName,
    loading,
    error,
    rateLimited,
    settingsConfigured,
    fetchOrganizationForIndividual
  };
};

export default useIndividualsDatabase;