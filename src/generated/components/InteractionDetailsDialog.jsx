import {
  Dialog,
  Portal,
  Button,
  CloseButton,
  Stack,
  Text,
  VStack,
  HStack,
  Badge,
  SimpleGrid,
  Spinner,
  Box,
  Heading
} from '@chakra-ui/react';
import { Calendar, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import useDateInteractionDetails from '../hooks/useDateInteractionDetails';
import { openItemCard } from '../../api';

const InteractionDetailsDialog = ({ isOpen, onClose, selectedDate, boardId }) => {
  const { interactions, loading, error, rateLimited } = useDateInteractionDetails(boardId, selectedDate);

  // Check if this is a leave day by examining interaction categories
  const leaveDay = interactions.find(interaction => 
    interaction.category === 'Sick Leave' || interaction.category === 'Annual Leave'
  );

  // Generate category breakdown
  const categoryBreakdown = interactions.reduce((acc, interaction) => {
    const category = interaction.category;
    if (!acc[category]) {
      acc[category] = {
        count: 0,
        color: interaction.categoryColor,
        items: []
      };
    }
    acc[category].count += 1;
    acc[category].items.push(interaction);
    return acc;
  }, {});

  // Check if this is an elapsed workday with no actual interactions
  const today = new Date();
  const isElapsedWorkday = selectedDate && selectedDate < today && interactions.length === 0;

  // Assessment logic based on interaction count
  const getInteractionAssessment = (count) => {
    // Special case for elapsed workdays with no interactions
    if (isElapsedWorkday) {
      return {
        message: "Engagement levels very low.",
        type: "very-poor",
        icon: <TrendingDown size={16} />,
        color: "red"
      };
    }
    
    if (count === 0) {
      return {
        message: "No interactions recorded for this day.",
        type: "neutral",
        icon: <Minus size={16} />,
        color: "gray"
      };
    } else if (count >= 1 && count <= 3) {
      return {
        message: "Engagement levels very low.",
        type: "very-poor",
        icon: <TrendingDown size={16} />,
        color: "red"
      };
    } else if (count >= 4 && count <= 6) {
      return {
        message: "Engagement levels low.",
        type: "poor",
        icon: <TrendingDown size={16} />,
        color: "orange"
      };
    } else if (count === 7) {
      return {
        message: "Nearly there! Close to achieving target engagement.",
        type: "nearly-there",
        icon: <TrendingUp size={16} />,
        color: "blue"
      };
    } else if (count >= 8 && count <= 9) {
      return {
        message: "Target achieved! Excellent engagement performance.",
        type: "target-achieved",
        icon: <TrendingUp size={16} />,
        color: "green"
      };
    } else {
      return {
        message: "Outstanding performance! Exceptional engagement levels achieved.",
        type: "outstanding",
        icon: <TrendingUp size={16} />,
        color: "purple"
      };
    }
  };

  const dateString = selectedDate?.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const assessment = getInteractionAssessment(interactions.length);

  return (
    <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && onClose()}>
      <Portal>
        <Dialog.Backdrop bg={{ base: 'blackAlpha.600', _dark: 'blackAlpha.800' }} />
        <Dialog.Positioner>
          <Dialog.Content
            size="lg"
            maxH="80vh"
            overflowY="auto"
            bg={{ base: 'white', _dark: 'gray.800' }}
            borderWidth="1px"
            borderColor={{ base: 'gray.200', _dark: 'gray.700' }}
          >
            <Dialog.Header>
              <HStack gap={3}>
                <Box
                  bg="blue.100"
                  p={2}
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Calendar size={20} color="var(--chakra-colors-blue-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title>Interaction Details</Dialog.Title>
                  <Dialog.Description>
                    {dateString}
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body>
              {loading ? (
                <VStack gap={3}>
                  <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
                  <Text color={{ base: "gray.600", _dark: "gray.300" }}>Loading interaction details...</Text>
                </VStack>
              ) : rateLimited ? (
                <Box p={4} bg="orange.50" borderRadius="md" border="1px solid" borderColor="orange.200">
                  <VStack gap={2}>
                    <Text color="orange.700" fontWeight="semibold">Rate Limit Reached</Text>
                    <Text color="orange.600" textStyle="sm">
                      Unable to load interaction details. Please try again later.
                    </Text>
                  </VStack>
                </Box>
              ) : error ? (
                <Box p={4} bg="red.50" borderRadius="md" border="1px solid" borderColor="red.200">
                  <Text color="red.700">Failed to load interaction details</Text>
                </Box>
              ) : leaveDay ? (
                <VStack gap={6} align="stretch">
                  <Box
                    p={6}
                    bg="gray.50"
                    borderRadius="xl"
                    border="1px solid"
                    borderColor="gray.200"
                    textAlign="center"
                  >
                    <VStack gap={3}>
                      <Box
                        w="12"
                        h="12"
                        bg="white"
                        borderRadius="full"
                        display="flex"
                        alignItems="center"
                        justifyContent="center"
                        fontSize="xl"
                        border="1px solid"
                        borderColor="gray.200"
                        boxShadow="sm"
                      >
                        {leaveDay.category === 'Sick Leave' ? '🤒' : '🏖️'}
                      </Box>
                      <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        Away on {leaveDay.category}
                      </Heading>
                      <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                        {leaveDay.category === 'Sick Leave'
                          ? 'Taking time to recover and get better.'
                          : 'Enjoying some well-deserved time off.'
                        }
                      </Text>
                    </VStack>
                  </Box>
                </VStack>
              ) : (
                <VStack gap={6} align="stretch">
                  {/* Assessment Summary */}
                  <Box
                    p={4}
                    bg={`${assessment.color}.50`}
                    borderRadius="xl"
                    border="1px solid"
                    borderColor={`${assessment.color}.200`}
                  >
                    <HStack gap={3} mb={2}>
                      <Box color={`${assessment.color}.600`}>
                        {assessment.icon}
                      </Box>
                      <Heading size="sm" color={`${assessment.color}.800`}>
                        Assessment: {isElapsedWorkday ? "0" : interactions.length} Interactions
                      </Heading>
                    </HStack>
                    <Text color={`${assessment.color}.700`} textStyle="sm">
                      {assessment.message}
                    </Text>
                  </Box>

                  {/* Category Breakdown */}
                  {Object.keys(categoryBreakdown).length > 0 && (
                    <Stack gap={4}>
                      <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>Category Breakdown</Heading>
                      <SimpleGrid columns={{ base: 1, md: 2 }} gap={3}>
                        {Object.entries(categoryBreakdown).map(([category, data]) => (
                          <Box
                            key={category}
                            p={3}
                            bg="bg.muted"
                            borderRadius="lg"
                            border="1px solid"
                            borderColor="border.muted"
                          >
                            <HStack justify="space-between" mb={2}>
                              <HStack gap={2}>
                                <Box
                                  w={3}
                                  h={3}
                                  borderRadius="full"
                                  bg={data.color}
                                />
                                <Text fontWeight="medium" textStyle="sm">
                                  {category}
                                </Text>
                              </HStack>
                              <Badge colorPalette="blue" variant="subtle">
                                {data.count}
                              </Badge>
                            </HStack>
                            
                            {/* Individual interactions */}
                            <VStack gap={1} align="stretch">
                              {data.items.slice(0, 3).map((item, index) => (
                                <Text
                                  key={item.id}
                                  textStyle="xs"
                                  color="fg.muted"
                                  pl={2}
                                  borderLeft="2px solid"
                                  borderColor="border.muted"
                                  cursor="pointer"
                                  _hover={{ color: "blue.600", borderColor: "blue.300" }}
                                  onClick={() => {
                                    openItemCard({ itemId: item.id });
                                  }}
                                >
                                  {item.name}
                                </Text>
                              ))}
                              {data.items.length > 3 && (
                                <Text textStyle="xs" color={{ base: 'gray.500', _dark: 'gray.500' }} fontStyle="italic">
                                  +{data.items.length - 3} more...
                                </Text>
                              )}
                            </VStack>
                          </Box>
                        ))}
                      </SimpleGrid>
                    </Stack>
                  )}

                  {/* No interactions message */}
                  {interactions.length === 0 && !leaveDay && (
                    <Box
                      p={6}
                      textAlign="center"
                      bg="gray.50"
                      borderRadius="xl"
                      border="1px solid"
                      borderColor="gray.200"
                    >
                      <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                        No interactions recorded for this date.
                      </Text>
                    </Box>
                  )}
                </VStack>
              )}
            </Dialog.Body>

            <Dialog.Footer>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </Dialog.Footer>

            <Dialog.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Dialog.CloseTrigger>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  );
};

export default InteractionDetailsDialog;