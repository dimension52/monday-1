import { useMemo, useState } from 'react';
import {
  Card,
  VStack,
  HStack,
  Text,
  Heading,
  Table,
  Badge,
  Skeleton,
  Box,
  IconButton,
  Spinner
} from '@chakra-ui/react';
import { Calendar, RefreshCw } from 'lucide-react';
import { openItemCard, executeGraphQL } from '../../api';
import { formatLocalDate } from '../utils/dateUtils';
import useIndividualsDatabase from '../hooks/useIndividualsDatabase';
import { updateCachedIndividual } from '../utils/cacheUtils';

const TodaysInteractionsTable = ({ interactionData, loading, rateLimited = false, settings }) => {
  // OPTIMIZATION: Don't load full individuals database - we only need organization lookups on-demand
  // This dramatically reduces initial load time for this widget
  const { fetchOrganizationForIndividual } = useIndividualsDatabase(settings);
  
  // Track which items are currently being refreshed
  const [refreshingItems, setRefreshingItems] = useState(new Set());
  const [localOrganizations, setLocalOrganizations] = useState({});

  // Fetch organization for a specific individual using the hook's helper
  const handleRefreshOrganization = async (individualId, interactionId) => {
    if (!individualId) return;

    // Add to refreshing set
    setRefreshingItems(prev => new Set([...prev, interactionId]));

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
      }
    } catch (error) {
      console.error('Error fetching organization:', error);
    } finally {
      // Remove from refreshing set
      setRefreshingItems(prev => {
        const newSet = new Set(prev);
        newSet.delete(interactionId);
        return newSet;
      });
    }
  };

  // Get today's individual interactions from passed data
  // OPTIMIZATION: Don't look up organizations from database - they're lazy-loaded via refresh button
  const interactions = useMemo(() => {
    if (!interactionData?.itemsByDate) return [];

    const today = new Date();
    const todayStr = formatLocalDate(today);
    const todayItems = interactionData.itemsByDate[todayStr] || [];

    // Only use local state for organization lookups (populated via refresh button)
    return todayItems.map(item => ({
      ...item,
      organization: localOrganizations[item.individualId] || ''
    }));
  }, [interactionData, localOrganizations]);

  if (rateLimited) {
    return (
      <Card.Root variant="elevated" boxShadow="lg">
        <Card.Body gap={6}>
          <VStack gap={2} textAlign="center">
            <HStack gap={2} justify="center">
              <Box color="blue.500">
                <Calendar size={20} />
              </Box>
              <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                Today's Interactions
              </Heading>
            </HStack>
            <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
              View today's logged interactions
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
              <Box color={{ base: 'gray.600', _dark: 'gray.400' }}>
                <Calendar size={48} />
              </Box>
              <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textAlign="center">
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
      <Card.Body gap={4} bg={{ base: 'white', _dark: 'gray.800' }} borderRadius="lg">
        {/* Header */}
        <VStack gap={2} textAlign="center">
          <HStack gap={2} justify="center">
            <Box color="blue.500">
              <Calendar size={20} />
            </Box>
            <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
              Today's Interactions
            </Heading>
          </HStack>
          <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
            View today's logged interactions
          </Text>
        </VStack>

        {/* Content Area - Show spinner only when loading interactions data */}
        {loading ? (
          <Box minH="400px" display="flex" alignItems="center" justifyContent="center">
            <VStack gap={3}>
              <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
              <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">Loading today's interactions...</Text>
            </VStack>
          </Box>
        ) : (
          <>
            {/* Table Container - Increased size */}
            <Box borderWidth="1px" borderColor={{ base: 'gray.200', _dark: 'gray.600' }} rounded="md" minH="400px" position="relative">
              <Table.ScrollArea maxH="400px">
                <Table.Root size={{ base: 'sm', md: 'md' }} variant="outline">
                  <Table.Header bg={{ base: 'gray.50', _dark: 'gray.900' }}>
                    <Table.Row borderBottomWidth="2px" borderColor={{ base: 'gray.200', _dark: 'gray.700' }}>
                      <Table.ColumnHeader minW="180px" maxW="250px" color={{ base: 'gray.900', _dark: 'gray.100' }}>Name</Table.ColumnHeader>
                      <Table.ColumnHeader display={{ base: 'none', md: 'table-cell' }} minW="120px" maxW="180px" color={{ base: 'gray.900', _dark: 'gray.100' }}>Organisation</Table.ColumnHeader>
                      <Table.ColumnHeader textAlign="center" minW="100px" maxW="120px" color={{ base: 'gray.900', _dark: 'gray.100' }}>Category</Table.ColumnHeader>
                    </Table.Row>
                  </Table.Header>
                  <Table.Body>
                    {interactions.length > 0 ? (
                      // Show actual data
                      interactions.map((interaction) => (
                        <Table.Row
                          key={interaction.id}
                          cursor="pointer"
                          onClick={(e) => {
                            if (e.target.closest('button')) return;
                            openItemCard({ itemId: interaction.id });
                          }}
                          _hover={{ bg: { base: 'gray.50', _dark: 'gray.700' } }}
                        >
                          <Table.Cell>
                            <VStack align="start" gap={1}>
                              <Text fontWeight="medium" textStyle={{ base: 'xs', md: 'sm' }} lineClamp={1}>
                                {interaction.name}
                              </Text>
                              <HStack gap={1} display={{ base: 'flex', md: 'none' }}>
                                {interaction.organization ? (
                                  <Text color="fg.muted" textStyle="xs" lineClamp={1}>
                                    {interaction.organization}
                                  </Text>
                                ) : (
                                  <>
                                    <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="xs">
                                      No organisation
                                    </Text>
                                    {interaction.individualId && (
                                      <IconButton
                                        variant="ghost"
                                        size="xs"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleRefreshOrganization(interaction.individualId, interaction.id);
                                        }}
                                        disabled={refreshingItems.has(interaction.id)}
                                        aria-label="Refresh organization"
                                      >
                                        <RefreshCw size={12} className={refreshingItems.has(interaction.id) ? 'animate-spin' : ''} />
                                      </IconButton>
                                    )}
                                  </>
                                )}
                              </HStack>
                            </VStack>
                          </Table.Cell>
                          <Table.Cell display={{ base: 'none', md: 'table-cell' }}>
                            {interaction.organization ? (
                              <Text textStyle="sm" color={{ base: 'gray.600', _dark: 'gray.400' }} lineClamp={1}>
                                {interaction.organization}
                              </Text>
                            ) : (
                              <HStack gap={1}>
                                <Text textStyle="sm" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                                  No organisation
                                </Text>
                                {interaction.individualId && (
                                  <IconButton
                                    variant="ghost"
                                    size="xs"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleRefreshOrganization(interaction.individualId, interaction.id);
                                    }}
                                    disabled={refreshingItems.has(interaction.id)}
                                    aria-label="Refresh organization"
                                  >
                                    <RefreshCw size={12} className={refreshingItems.has(interaction.id) ? 'animate-spin' : ''} />
                                  </IconButton>
                                )}
                              </HStack>
                            )}
                          </Table.Cell>
                          <Table.Cell textAlign="center">
                            <Badge
                              size={{ base: 'sm', md: 'md' }}
                              variant="solid"
                              style={{
                                backgroundColor: interaction.categoryColor,
                                color: 'white',
                                border: '1px solid rgba(0,0,0,0.1)'
                              }}
                            >
                              {interaction.category}
                            </Badge>
                          </Table.Cell>
                        </Table.Row>
                      ))
                    ) : (
                      // Show empty state
                      <Table.Row>
                        <Table.Cell colSpan={3}>
                          <Box
                            p={8}
                            textAlign="center"
                            bg={{ base: 'gray.100', _dark: 'gray.700' }}
                            borderRadius="lg"
                          >
                            <VStack gap={2}>
                              <Box color={{ base: "gray.600", _dark: "gray.400" }}>
                                <Calendar size={32} />
                              </Box>
                              <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">
                                No interactions recorded today
                              </Text>
                              <Text color={{ base: "gray.600", _dark: "gray.400" }} textStyle="xs">
                                Use the Add Interaction widget to log your first interaction
                              </Text>
                            </VStack>
                          </Box>
                        </Table.Cell>
                      </Table.Row>
                    )}
                  </Table.Body>
                </Table.Root>
              </Table.ScrollArea>
            </Box>

            {/* Summary */}
            <HStack justify="space-between" pt={2} borderTop="1px solid" borderColor={{ base: 'gray.200', _dark: 'gray.700' }}>
              <Text textStyle="sm" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                Total interactions today
              </Text>
              <Badge colorPalette="blue" variant="solid" size="sm">
                {interactions.length}
              </Badge>
            </HStack>
          </>
        )}
      </Card.Body>
    </Card.Root>
  );
};

export default TodaysInteractionsTable;