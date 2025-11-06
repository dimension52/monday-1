import React, { useState, useMemo, useEffect } from 'react';
import {
  Card,
  VStack,
  HStack,
  Text,
  Heading,
  Input,
  Button,
  Box,
  Spinner,
  Badge,
  Alert,
  Field,
  createListCollection,
  Select,
  Portal,
  IconButton,
  Textarea
} from '@chakra-ui/react';
import { Plus, Search, User, RefreshCw } from 'lucide-react';
import useIndividualsDatabase from '../hooks/useIndividualsDatabase';
import { createItem, columnValues, notice, openItemCard, executeGraphQL, changeColumnValue } from '../../api';
import { trackApiCall } from '../utils/apiTracking';
import { updateCachedIndividual } from '../utils/cacheUtils';
import { isTestModeEnabled } from '../utils/testModeUtils';
import { capitalizeBySentence } from '../utils/textUtils';

const AddInteractionWidget = ({ boardId, settings, onInteractionAdded }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [details, setDetails] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [organizationName, setOrganizationName] = useState('');
  const [isCreatingIndividual, setIsCreatingIndividual] = useState(false);
  const [refreshingIndividualId, setRefreshingIndividualId] = useState(null);
  const [localOrganizations, setLocalOrganizations] = useState({});

  const {
      individuals: dbIndividuals,
      boardName,
      loading,
      error,
      rateLimited,
      settingsConfigured,
      fetchOrganizationForIndividual
    } = useIndividualsDatabase(settings);
  
  // Local state for individuals that can be updated without refetch
  const [localIndividuals, setLocalIndividuals] = useState([]);
  
  // Sync local state with database on initial load or updates
  React.useEffect(() => {
    if (dbIndividuals.length > 0) {
      setLocalIndividuals(dbIndividuals);
    }
  }, [dbIndividuals]);

  // Category options based on board structure (excluding leave categories)
  const categoryOptions = createListCollection({
    items: [
      { label: 'Email', value: '3' },
      { label: 'Phone', value: '156' },
      { label: 'Visit', value: '105' },
      { label: 'Event', value: '0' },
      { label: 'Hospitality', value: '2' }
    ]
  });

  // Filter individuals based on search term (using localIndividuals)
    const filteredIndividuals = useMemo(() => {
      if (!searchTerm.trim()) return [];
    
      return localIndividuals
        .filter(person =>
          person.name.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .slice(0, 8); // Limit to 8 suggestions
    }, [localIndividuals, searchTerm]);

  // Fetch organization for a specific individual using the hook's helper
                    const handleRefreshOrganization = async (individualId) => {
                    if (!individualId) return;
    
        setRefreshingIndividualId(individualId);
    
            try {
            const organizationName = await fetchOrganizationForIndividual(individualId);
        
              if (organizationName) {
                // Update local state
                setLocalOrganizations(prev => ({
                ...prev,
                  [individualId]: organizationName
                  }));
          
              // Update cache so it persists
            updateCachedIndividual(individualId, organizationName, settings?.individualsBoardId);
          
        // Update local individuals list
          setLocalIndividuals(prev =>
        prev.map(ind =>
          ind.id === individualId
            ? { ...ind, organization: organizationName }
            : ind
          )
            );
          
              // If this is the currently selected person, update their org display
                if (selectedPerson?.id === individualId) {
                setOrganizationName(organizationName);
              }
          
              notice({
                          message: "Organization updated successfully!",
            type: "success"
              });
              } else {
                notice({
                  message: "No organization linked to this individual",
                    type: "info"
                    });
                }
              } catch (error) {
            console.error('Error fetching organization:', error);
              notice({
              message: "Failed to fetch organization",
                type: "error"
              });
            } finally {
              setRefreshingIndividualId(null);
                }
                };

    const handlePersonSelect = (person) => {
                  setSelectedPerson(person);
                  setSearchTerm(person.name);
                  setShowSuggestions(false);
    
          // Check local state first, then person's organization
          const org = localOrganizations[person.id] || person.organization || '';
          setOrganizationName(org);
          };

  const handleSearchChange = (e) => {
          const value = e.target.value;
          setSearchTerm(value);
          setSelectedPerson(null);
          setOrganizationName('');
        setShowSuggestions(value.trim().length > 0);
    };

  const handleCreateNewIndividual = async () => {
              if (!searchTerm.trim()) return;

                setIsCreatingIndividual(true);
              try {
          const INDIVIDUALS_BOARD_ID = settings?.individualsBoardId;
        
          if (!INDIVIDUALS_BOARD_ID) {
            notice({
              message: "Configuration error: Individuals board ID not set. Please configure settings.",
              type: "error"
            });
            setIsCreatingIndividual(false);
            return;
          }
      
          // Capitalize first letter of each word, lowercase the rest
                    const capitalizeName = (name) => {
          return name
            .trim()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
        };
      
        const formattedName = capitalizeName(searchTerm);
      
          // Create new individual with formatted name
                    const response = await createItem(INDIVIDUALS_BOARD_ID, formattedName, {});
              trackApiCall('Create Individual', 'createItem', true);
      
                  const newIndividualId = response?.create_item?.id;
      
          if (newIndividualId) {
                // Create the new individual object
          const newIndividual = {
                    id: newIndividualId,
                      name: formattedName,
                    organization: '' // No organization initially
                      };
          
          // Add to local individuals list immediately (sorted alphabetically)
          setLocalIndividuals(prev => {
    const updated = [...prev, newIndividual];
          return updated.sort((a, b) => a.name.localeCompare(b.name));
                            });
          
                            notice({
                                                        message: `New individual "${formattedName}" created!`,
                                            type: "success"
                                });
        
            // Open the item card for the newly created individual
                        openItemCard({ itemId: newIndividualId });
        
                    // Clear search and show success
                setSearchTerm('');
                      setShowSuggestions(false);
          } else {
                            throw new Error('Failed to get new individual ID');
                            }
                            } catch (err) {
                                                        trackApiCall('Create Individual', 'createItem', false, err);
                                            console.error('Error creating individual:', err);
                                notice({
                                      message: "Failed to create new individual. Please try again.",
                                        type: "error"
                                        });
                                        } finally {
          setIsCreatingIndividual(false);
    }
          };

      const handleCreateInteraction = async () => {
        if (!selectedPerson || !selectedCategory) {
        notice({ message: "Please select both a person and category", type: "error" });
          return;
          }

      setIsCreating(true);
        try {
      // Get today's date in YYYY-MM-DD format (local timezone)
    const today = new Date();
        const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        // Create interaction item with just the person's name
              const interactionName = selectedPerson.name;
      
        const columnData = {
                  date4: columnValues.date(todayStr),
                  color_mktvenp7: { index: parseInt(selectedCategory) },
                  [settings.interactionToIndividualColumnId]: columnValues.boardRelation([selectedPerson.id])
                };

                // Add details if provided - capitalize by sentence case
                                if (details.trim()) {
                                  columnData.text_mkwjayvt = capitalizeBySentence(details.trim());
                                }

        // If direct organization column is configured, populate it
        if (settings.interactionToOrganisationColumnId && settings.interactionToOrganisationColumnId.trim()) {
          // Get organization ID from the selected individual
          const individual = localIndividuals.find(ind => ind.id === selectedPerson.id);
          
          if (individual) {
            // Fetch organization ID using linked_items
            try {
              const orgQuery = `
                query {
                  items(ids: [${individual.id}]) {
                    id
                    linked_items(link_to_item_column_id: "${settings.individualToOrganisationColumnId}", linked_board_id: ${settings.organisationsBoardId}) {
                      id
                      name
                    }
                  }
                }
              `;
              
              const orgResponse = await executeGraphQL(orgQuery);
              
              if (orgResponse?.items?.[0]?.linked_items?.length > 0) {
                const orgId = orgResponse.items[0].linked_items[0].id;
                // Add organization to column data
                columnData[settings.interactionToOrganisationColumnId] = columnValues.boardRelation([orgId]);
              }
            } catch (orgError) {
              console.warn('Failed to fetch organization for interaction:', orgError);
              // Continue without organization - non-critical
            }
          }
        }

        await createItem(boardId, interactionName, columnData);
                trackApiCall('Create Interaction', 'createItem', true);

                        // Update "Last Contacted" date in Individuals Database
                if (settings?.individualsBoardId && settings?.lastContactedColumnId) {
                  try {
                    await changeColumnValue(
                      selectedPerson.id,
                      settings.individualsBoardId,
                      settings.lastContactedColumnId,
                      columnValues.date(todayStr)
                    );
                    trackApiCall('Update Last Contacted', 'changeColumnValue', true);
                  } catch (updateError) {
                    // Non-critical error - interaction was created successfully
                    trackApiCall('Update Last Contacted', 'changeColumnValue', false, updateError);
                    console.warn('Failed to update Last Contacted date:', updateError);
                    // Continue without showing error to user since interaction was created
                  }
                }

                        // Reset form
                                                  setSearchTerm('');
                                                  setSelectedPerson(null);
                                                  setSelectedCategory('');
                                                  setDetails('');
                                      setShowSuggestions(false);
                                      setOrganizationName('');

        notice({
          message: `Interaction with ${selectedPerson.name} created successfully!`,
          type: "success"
        });

        // Notify parent component
        onInteractionAdded?.();
      } catch (err) {
              trackApiCall('Create Interaction', 'createItem', false, err);
              console.error('Error creating interaction:', err);
                notice({
                message: "Failed to create interaction. Please try again.",
              type: "error"
            });
            } finally {
        setIsCreating(false);
      }
    };

  const getCategoryLabel = (value) => {
    const category = categoryOptions.items.find(item => item.value === value);
    return category?.label || 'Unknown';
  };



  // Check if settings are configured - bypass in test mode
          const testModeActive = isTestModeEnabled();
  
              if (!testModeActive && !settingsConfigured && !loading) {
                return (
                  <Card.Root variant="elevated" boxShadow="lg">
                  <Card.Body gap={4}>
                  <VStack gap={2} textAlign="center">
                <HStack gap={2} justify="center">
              <Box color="blue.500">
            <Plus size={20} />
          </Box>
        <Heading size="md" color="fg">
                                                                            Add Interaction
                                                                          </Heading>
              </HStack>
                </VStack>
                <Alert.Root variant="subtle" colorPalette="orange">
                <Alert.Indicator />
                  <Alert.Title>Configuration Required</Alert.Title>
                <Alert.Description>
              Please click the Settings button and run Auto-Detect to configure the Individuals and Organisations databases.
            </Alert.Description>
          </Alert.Root>
        </Card.Body>
      </Card.Root>
        );
      }
  
    // In test mode, show full UI but disabled for troubleshooting
      const isDisabledByTestMode = testModeActive;

    if (error && !rateLimited) {
      return (
        <Card.Root variant="elevated" boxShadow="lg">
          <Card.Body>
            <Alert.Root variant="subtle" colorPalette="red">
              <Alert.Indicator />
              <Alert.Title>Failed to Load Individuals</Alert.Title>
              <Alert.Description>Unable to fetch data from PS Individuals Database</Alert.Description>
            </Alert.Root>
          </Card.Body>
        </Card.Root>
      );
    }

    if (rateLimited) {
      return (
        <Card.Root variant="elevated" boxShadow="lg">
          <Card.Body gap={6}>
            <VStack gap={2} textAlign="center">
              <HStack gap={2} justify="center">
                <Box color="blue.500">
                  <Plus size={20} />
                </Box>
                <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                                                                            Add Interaction
                                                                          </Heading>
              </HStack>
              <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                                                                        Log a new interaction with someone from your database
                                                                      </Text>
            </VStack>
            <Box
              minH="300px"
              display="flex"
              alignItems="center"
              justifyContent="center"
              bg="bg.muted"
              borderRadius="lg"
            >
              <VStack gap={3}>
                <Box color="fg.muted">
                  <Plus size={48} />
                </Box>
                <Text color="fg.muted" textAlign="center">
                  No interaction data available
                </Text>
              </VStack>
            </Box>
          </Card.Body>
        </Card.Root>
      );
    }

    return (
                      <Card.Root variant="elevated" boxShadow="lg">
                        <Card.Body gap={6} bg={{ base: 'white', _dark: 'gray.800' }} borderRadius="lg">
                  {/* Header */}
                                                                        <VStack gap={2} textAlign="center">
                                                                          <HStack gap={2} justify="center">
                                                                            <Box color="blue.500">
                                                                              <Plus size={20} />
                                                                            </Box>
                                                                            <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                                                                                                                                        Add Interaction
                                                                                                                                      </Heading>
                                                                          </HStack>
                                                                          <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                                                                            Log a new interaction with someone from your database
                                                                          </Text>
                                                                        </VStack>

                                {/* Test Mode Warning - Removed per user request */}

              {/* Loading State - Show spinner in content area */}
              {loading ? (
                              <Box minH="400px" display="flex" alignItems="center" justifyContent="center">
                                <VStack gap={3}>
                                  <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
                                                      <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">Loading individuals...</Text>
                                </VStack>
                              </Box>
              ) : (
                <>

        {/* Search Field */}
                <Field.Root>
                                                  <Field.Label color={{ base: "gray.900", _dark: "gray.200" }}>Search Person</Field.Label>
                                                  <Box position="relative">
                                                    <Input
                                                                                              placeholder="Start typing a name..."
                                                                                              value={searchTerm}
                                                                                              onChange={handleSearchChange}
                                                                                              onFocus={() => setShowSuggestions(searchTerm.trim().length > 0)}
                                                                                              onBlur={() => {
                                                                                                              // Delay hiding suggestions to allow for clicks on buttons inside dropdown
                                                                                                              setTimeout(() => setShowSuggestions(false), 300);
                                                                                                            }}
                                                                                              pl="10"
                                                                                            disabled={isDisabledByTestMode}
                                                                                            color={{ base: "gray.900", _dark: "white" }}
                                                                                            borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                            _focus={{ borderColor: { base: "blue.500", _dark: "gray.500" } }}
                                                                                            />
                    <Box position="absolute" left="3" top="50%" transform="translateY(-50%)" color="fg.muted">
                                          <Search size={16} />
                                        </Box>

            {/* Search Suggestions */}
                        {showSuggestions && filteredIndividuals.length > 0 && (
                          <Box
                            position="absolute"
                            top="100%"
                            left="0"
                            right="0"
                            zIndex="dropdown"
                            bg={{ base: "white", _dark: "gray.800" }}
                            border="1px solid"
                            borderColor={{ base: "gray.200", _dark: "gray.600" }}
                            borderRadius="md"
                            boxShadow="xl"
                            maxH="200px"
                            overflowY="auto"
                            mt={1}
                          >
                            {filteredIndividuals.map((person) => (
                                                          <Box
                                                                                                                      key={person.id}
                                                                                                                      p={3}
                                                                                                                      cursor="pointer"
                                                                                                                      bg={{ base: "white", _dark: "gray.800" }}
                                                                                                                      _hover={{ bg: { base: "gray.50", _dark: "gray.700" } }}
                                                                                                                      onClick={() => handlePersonSelect(person)}
                                                                                                                      borderBottom="1px solid"
                                                                                                                      borderColor={{ base: "gray.200", _dark: "gray.600" }}
                                                                                                                      _last={{ borderBottom: "none" }}
                                                                                                                    >
                                                                                                                      <HStack gap={2} align="start">
                                                                                                                        <User size={14} color="var(--chakra-colors-gray-600)" />
                                                                                                                                                                                                                                                <VStack gap={0} align="start" flex="1">
                                                                                                                                                                                                                                                  <Text fontSize="sm" color={{ base: "gray.900", _dark: "white" }} fontWeight="medium">
                                                                                                                                                                                                                                                                                                                                                                                                      {person.name}
                                                                                                                                                                                                                                                                                                                                                                                                    </Text>
                                                                                                                          {localOrganizations[person.id] || person.organization ? (
                                                                                                                                                            <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                                                                                                                                                              {localOrganizations[person.id] || person.organization}
                                                                                                                                                            </Text>
                                                                                                                                                          ) : (
                                                                                                                        <HStack gap={1}>
                                                                                                                                                                                                                                              <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.300" }}>
                                                                                                                                                                                                                                                                                                                                                                  Load Organisation
                                                                                                                                                                                                                                                                                                                                                                            </Text>
                                                                                                                                                                                                                                                                                                                                                                            <IconButton
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            variant="ghost"
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            size="xs"
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            onMouseDown={(e) => {
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              e.preventDefault();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              e.stopPropagation();
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            handleRefreshOrganization(person.id);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            }}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            disabled={refreshingIndividualId === person.id}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          aria-label="Load organization"
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          color={{ base: "gray.600", _dark: "white" }}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          _hover={{ bg: { base: "gray.100", _dark: "gray.900" } }}
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            >
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          <RefreshCw size={12} className={refreshingIndividualId === person.id ? 'animate-spin' : ''} />
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          </IconButton>
                                                                                                                            </HStack>
                                                                                                                          )}
                                                                                                                        </VStack>
                                                                                                                      </HStack>
                                                                                                                    </Box>
                                                        ))}
                          </Box>
                        )}
          </Box>
          <Field.HelperText color={{ base: "gray.600", _dark: "gray.400" }}>
                          Search and select a person from {boardName || 'Individuals Database'}
                        </Field.HelperText>
                  </Field.Root>

        {/* Confirmation Display - Always reserves space with room for 2-line org names */}
                                                                        <Box
                                                                                                                                                          p={3}
                                                                                                                                                            bg={selectedPerson ? { base: "blue.50", _dark: "blue.900" } : searchTerm.trim() ? { base: "green.50", _dark: "green.900" } : { base: "gray.100", _dark: "gray.700" }}
                                                                                                                                                            borderRadius="lg"
                                                                                                                                                            border="1px solid"
                                                                                                                                                            borderColor={selectedPerson ? { base: "blue.200", _dark: "blue.700" } : searchTerm.trim() ? { base: "green.200", _dark: "green.700" } : { base: "gray.200", _dark: "gray.600" }}
                                                                                                                                                            minH="105px"
                                                                                                                                                          display="flex"
                                                                                                                                                            alignItems="center"
                                                                                                                                      cursor={selectedPerson || searchTerm.trim() ? "pointer" : "default"}
                                                                                                  onClick={() => {
                                                                                                                  if (isCreatingIndividual) return;
                                                                                                                    if (selectedPerson) {
                                                                                                                      openItemCard({ itemId: selectedPerson.id });
                                                                                                                  } else if (searchTerm.trim()) {
                                                                                                                handleCreateNewIndividual();
                                                                                                                }
                                                                                                                }}
                                                                                                    transition="all 0.2s ease-in-out"
                                                                                                    _hover={selectedPerson ? {
                                                                                                  transform: "translateY(-1px)",
                                                                                                boxShadow: "md",
                                                                                                                                              borderColor: "blue.emphasized"
                                                                                                                                                } : searchTerm.trim() ? {
                                                                                                                                              transform: "translateY(-1px)",
                                                                                                                                              boxShadow: "md",
                                                                                                                                                borderColor: "green.emphasized",
                                                                                                                                              bg: { base: "green.100", _dark: "green.800" }
                                                                                                                                            } : {}}
                                                                                                                                          opacity={isCreatingIndividual ? 0.6 : 1}
                                                                                                                                        pointerEvents={isCreatingIndividual ? "none" : "auto"}
                                                                                                                        >
                                              {selectedPerson ? (
                                                                                              <VStack gap={2} align="start" w="full">
                                                                                                                <HStack gap={2} w="full">
                                                                                                                <User size={16} color="var(--chakra-colors-blue-600)" />
                                                                                                                                                                                                                                <Text fontSize="sm" fontWeight="medium" color={{ base: "blue.700", _dark: "blue.200" }} flex="1" noOfLines={1}>
                                                                                                                                                                                                                              {selectedPerson.name}
                                                                                                                                                                                                                                </Text>
                                                                                                              <Badge colorPalette="blue" variant="subtle" size="sm">
                                                                                                            ✓
                                                                                                              </Badge>
                                                                                                                </HStack>
                                                                                                              {organizationName ? (
                                                                                                                                                                                                                          <Text
                                                                                                                                                                                                                                                                                                                                                                                fontSize="xs"
                                                                                                                                                                                                                                                                                                                                                                                  color={{ base: "gray.600", _dark: "gray.400" }}
                                                                                                                                                                                                                                                                                                                                                                                pl="6"
                                                                                                                                                                                                                                                                                                                                                                                lineClamp={2}
                                                                                                                                                                                                                                                                                                                                                                                lineHeight="1.5"
                                                                                                                                                                                                                                                                                                                                                                              wordBreak="break-word"
                                                                                                                                                                                                                                                                                                                                                                              >
                                                                                                                                                                                                                                                                                                                                                                                {organizationName}
                                                                                                                                                                                                                                                                                                                                                                              </Text>
                                                                                                                                                  ) : (
                                                                                                                                                <HStack gap={1} pl="6">
                                                                                                                                              <Text fontSize="xs" color={{ base: "blue.600", _dark: "blue.300" }}>
                                                                                                                                                                                                                                                                                                                                        Load Organisation
                                                                                                                                                                                                                                                                                                                                      </Text>
                                                                                                                                                                                                                                                                                                    {selectedPerson?.id && (
                                                                                                                                                                                                                                                                                                      <IconButton
                                                                                                                                                                                                                                                                                                        variant="ghost"
                                                                                                                                                                                                                                                                                                        size="xs"
                                                                                                                                                                                                                                                                                                        onClick={(e) => {
                                                                                                                                                                                                                                                                                                          e.stopPropagation();
                                                                                                                                                                                                                                                                                                          handleRefreshOrganization(selectedPerson.id);
                                                                                                                                                                                                                                                                                                        }}
                                                                                                                                                                                                                                                                                                        disabled={refreshingIndividualId === selectedPerson.id}
                                                                                                                                                                                                                                                                                                        aria-label="Load organization"
                                                                                                                                                                                                                                                                                                      >
                                                                                                                                                                                                                                                                                                        <RefreshCw size={12} className={refreshingIndividualId === selectedPerson.id ? 'animate-spin' : ''} />
                                                                                                                                                                                                                                                                                                      </IconButton>
                                                                                                                                                                                                                                                                                                    )}
                                                                                                                                                    </HStack>
                                                                                                                                          )}
                          </VStack>
                        ) : searchTerm.trim() ? (
                    <VStack gap={2} w="full" textAlign="center">
                                          <HStack gap={2} justify="center">
                                            <Plus size={16} color="var(--chakra-colors-green-600)" />
                                                                    <Text fontSize="sm" fontWeight="medium" color={{ base: "green.700", _dark: "green.200" }}>
                                                                      {isCreatingIndividual ? 'Creating...' : 'Create New Individual'}
                                                                    </Text>
                                                                  </HStack>
                                                                  <Text fontSize="xs" color={{ base: "green.600", _dark: "green.300" }}>
                                                                    Click to add "{searchTerm.trim()}" to database
                                                                  </Text>
                                        </VStack>
                  ) : (
                    <VStack gap={1} w="full" textAlign="center">
                      <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.300" }}>
                        No person selected
                      </Text>
                      <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.400" }}>
                        Search above to select someone
                      </Text>
                    </VStack>
                  )}
                </Box>

        {/* Category Selection */}
                <Field.Root>
                                                                  <Field.Label color={{ base: "gray.900", _dark: "gray.200" }}>Interaction Category</Field.Label>
                                                                  <Select.Root
                                                                                                        collection={categoryOptions}
                                                                                                        value={selectedCategory ? [selectedCategory] : []}
                                                                                                        onValueChange={({ value }) => setSelectedCategory(value[0] || '')}
                                                                                                        placeholder="Select interaction type..."
                                                                                                      disabled={isDisabledByTestMode}
                                                                                                        >
                                                                    <Select.HiddenSelect />
                                                                                        <Select.Control
                                                                                          borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                            _focus={{ borderColor: { base: "blue.500", _dark: "gray.500" } }}
                                                                                          >
                                                      <Select.Trigger color={{ base: "gray.900", _dark: "white" }}>
                                                        <Select.ValueText placeholder="Select interaction type..." />
                                                      </Select.Trigger>
                                                    <Select.IndicatorGroup>
                                                        <Select.Indicator />
                                                      </Select.IndicatorGroup>
                                                    </Select.Control>
                    <Portal>
                      <Select.Positioner>
                        <Select.Content>
                          {categoryOptions.items.map((item) => (
                            <Select.Item item={item} key={item.value}>
                              {item.label}
                              <Select.ItemIndicator />
                            </Select.Item>
                          ))}
                        </Select.Content>
                      </Select.Positioner>
                    </Portal>
                  </Select.Root>
                  <Field.HelperText color={{ base: "gray.600", _dark: "gray.400" }}>
                                      Choose the type of interaction you had
                                    </Field.HelperText>
                </Field.Root>

                {/* Details Text Input - Static height container */}
                                                                <Field.Root>
                                                                  <Field.Label color={{ base: "gray.900", _dark: "gray.200" }}>Details</Field.Label>
                                                                  <Box h="100px" w="full">
                                                                    <Textarea
                                                                                                                              value={details}
                                                                                                              onChange={(e) => setDetails(e.target.value)}
                                                                                                                              placeholder="Add any notes or details about this interaction..."
                                                                                                                              h="full"
                                                                                                                              w="full"
                                                                                                                              resize="none"
                                                                                                                            disabled={isDisabledByTestMode}
                                                                                                                            color={{ base: "gray.900", _dark: "white" }}
                                                                                                                            borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                                                            _focus={{ borderColor: { base: "blue.500", _dark: "gray.500" } }}
                                                                                                                            />
                                  </Box>
                                    <Field.HelperText color={{ base: "gray.600", _dark: "gray.400" }}>
                                                                      Additional context or notes about the interaction
                                                                    </Field.HelperText>
                                </Field.Root>

        {/* Create Button */}
                        <Button
                                                  colorPalette="blue"
                                                  size="lg"
                                                  onClick={handleCreateInteraction}
                                                  disabled={!selectedPerson || !selectedCategory || isCreating || isDisabledByTestMode}
                                                  loading={isCreating}
                                                  w="full"
                                                >
                                                  <Plus size={16} />
                                                  {isCreating ? 'Creating...' : 'Create Interaction'}
                                                </Button>
              </>
            )}
          </Card.Body>
        </Card.Root>
          );
        };

export default AddInteractionWidget;