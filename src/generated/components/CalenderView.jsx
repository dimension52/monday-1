import { Grid, Text, Box, VStack, Card, HStack, Button, SimpleGrid, useBreakpointValue, Heading, Spinner } from '@chakra-ui/react';
import { Badge, TrendingDown, X, Check, Trophy, Calendar, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import CalendarDay from './CalendarDay';
import { useState } from 'react';
import { formatLocalDate } from '../utils/dateUtils';

const CalendarView = ({ 
  currentDate, 
  interactionData, 
  onDateClick, 
  target = 8, 
  rateLimited = false,
  loading = false,
  onNavigateMonth,
  onTargetChange
}) => {
  
  // Responsive legend icon size
    const legendIconSize = useBreakpointValue({
      base: 8,
      md: 14
    });
  // Get first day of the month
  const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  
  // Get the day of week for the first day (0 = Sunday, 1 = Monday, etc.)
  const startDay = firstDay.getDay();
  
  // Days of the week headers
    const dayHeaders = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
    // Format month and year for display
    const monthYear = currentDate.toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  
    // Generate ONLY current month's days (no previous/next month overflow)
    const calendarDays = [];
  
    // Add only current month's days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      calendarDays.push({
      date,
        isCurrentMonth: true
        });
      }
  
    // Calculate how many columns to span for the first week
    const firstWeekStartCol = startDay + 1; // CSS Grid is 1-indexed
  
      // Group days into weeks for better layout
      const weeks = [];
        let currentWeek = [];
  
      calendarDays.forEach((dayData, index) => {
    const dayOfWeek = dayData.date.getDay();
    
    // Start new week on Sunday (day 0)
    if (dayOfWeek === 0 && currentWeek.length > 0) {
    weeks.push(currentWeek);
      currentWeek = [];
      }
    
        currentWeek.push(dayData);
    
      // If it's the last day, push the remaining week
    if (index === calendarDays.length - 1) {
        weeks.push(currentWeek);
      }
    });

  if (rateLimited) {
      return (
                  <Card.Root variant="elevated" boxShadow="lg">
                    <Card.Body p={{ base: 4, md: 6 }} bg={{ base: 'white', _dark: 'gray.800' }} borderRadius="lg">
            <VStack gap={4}>
              {/* Header with controls */}
                              <VStack gap={4} w="full">
                                <VStack gap={2} textAlign="center">
                                  <HStack gap={2} justify="center">
                                <Box color="blue.500">
                                <Calendar size={20} />
                                  </Box>
                                <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                                                                          Daily Interactions Heatmap
                                                                          </Heading>
                                </HStack>
                              <Text color="fg.muted" textStyle="sm">
                                                    Visual heatmap showing interaction intensity across the month
                                                  </Text>
                              </VStack>

                              {/* Navigation Controls */}
                                            <HStack justify="space-between" w="full" wrap={{ base: "wrap", md: "nowrap" }} gap={3}>
                                              <HStack gap={2}>
                                                <Button
                                                                                  variant="outline"
                                                                                  colorPalette="gray"
                                                                                  onClick={() => onNavigateMonth(-1)}
                                                                                  size="sm"
                                                                                color={{ base: "gray.700", _dark: "gray.200" }}
                                                                                  borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                >
                                                                                  <ChevronLeft />
                                                                                </Button>
                                                <Text textStyle="lg" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }} minW="200px" textAlign="center">
                                                                                  {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                                                                </Text>
                                                <Button
                                                                                  variant="outline"
                                                                                  colorPalette="gray"
                                                                                  onClick={() => onNavigateMonth(1)}
                                                                                  size="sm"
                                                                                color={{ base: "gray.700", _dark: "gray.200" }}
                                                                                  borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                >
                                                                                  <ChevronRight />
                                                                                </Button>
                                              </HStack>

                                              <Button
                                                                              variant="outline"
                                                                                colorPalette="gray"
                                                                                onClick={onTargetChange}
                                                                                size="sm"
                                                                                title="Set daily interaction target"
                                                                                color={{ base: "gray.700", _dark: "gray.200" }}
                                                                              borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                                >
                                                                                <Settings size={16} />
                                                                                Target
                                                                                </Button>
                                                </HStack>
              </VStack>

              <Box
                minH="400px"
                display="flex"
                alignItems="center"
                justifyContent="center"
                bg="bg.muted"
                borderRadius="lg"
                w="full"
              >
                <VStack gap={3}>
                  <Box color="fg.muted">
                                    <Calendar size={48} />
                                  </Box>
                                  <Text color="fg.muted" textAlign="center">
                                    No interaction data available
                                  </Text>
                </VStack>
              </Box>
            </VStack>
          </Card.Body>
        </Card.Root>
      );
    }

    return (
            <Card.Root variant="elevated" boxShadow="lg" bg={{ base: 'white', _dark: 'gray.800' }} borderWidth="1px" borderColor={{ base: 'gray.200', _dark: 'gray.700' }}>
              <Card.Body p={{ base: 4, md: 6 }}>
                  {/* Header with controls */}
                      <VStack gap={4} mb={4}>
                                          {/* Title */}
                                            <VStack gap={2} textAlign="center">
                                              <HStack gap={2} justify="center">
                                            <Box color="blue.500">
                                            <Calendar size={20} />
                                              </Box>
                                            <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                                                                                      Daily Interactions Heatmap
                                                                                      </Heading>
                                            </HStack>
                                          <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                                                                Visual heatmap showing interaction intensity across the month
                                                              </Text>
              </VStack>

              {/* Navigation Controls */}
                            <HStack justify="space-between" w="full" wrap={{ base: "wrap", md: "nowrap" }} gap={3}>
                              <HStack gap={2}>
                                <Button
                                                                  variant="outline"
                                                                  colorPalette="gray"
                                                                  onClick={() => onNavigateMonth(-1)}
                                                                  size="sm"
                                                                  color={{ base: "gray.700", _dark: "white" }}
                                                                  borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                  bg={{ base: "white", _dark: "black" }}
                                                                _hover={{ bg: { base: "gray.100", _dark: "gray.900" } }}
                                                                  >
                                                                <ChevronLeft />
                                                                </Button>
                                <Text textStyle="lg" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }} minW="200px" textAlign="center">
                                                                  {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                                                                </Text>
                                <Button
                                                                  variant="outline"
                                                                  colorPalette="gray"
                                                                  onClick={() => onNavigateMonth(1)}
                                                                  size="sm"
                                                                  color={{ base: "gray.700", _dark: "white" }}
                                                                  borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                  bg={{ base: "white", _dark: "black" }}
                                                                _hover={{ bg: { base: "gray.100", _dark: "gray.900" } }}
                                                                  >
                                                                <ChevronRight />
                                                                </Button>
                              </HStack>

                              <Button
                                                              variant="outline"
                                                                colorPalette="gray"
                                                                onClick={onTargetChange}
                                                                size="sm"
                                                                title="Set daily interaction target"
                                                                color={{ base: "gray.700", _dark: "white" }}
                                                                borderColor={{ base: "gray.300", _dark: "gray.600" }}
                                                                bg={{ base: "white", _dark: "black" }}
                                                                _hover={{ bg: { base: "gray.100", _dark: "gray.900" } }}
                                                              >
                                                                <Settings size={16} />
                                                                Target
                                                                </Button>
                                </HStack>
            </VStack>

                {/* Calendar Header */}
                    <Grid templateColumns="repeat(7, 1fr)" gap={1} mb={4}>
              {dayHeaders.map(day => (
                              <Box
                                key={day}
                                p={{ base: 1, md: 3 }}
                                                    textAlign="center"
                                                    bg={{ base: 'gray.100', _dark: 'gray.700' }}
                                                    borderRadius="md"
                                                    >
                  <Text
                    fontSize={{ base: "10px", md: "12px" }}
                    fontWeight="semibold"
                                        color={{ base: 'gray.600', _dark: 'gray.400' }}
                                        textTransform="uppercase"
                    letterSpacing="wider"
                  >
                    {day}
                  </Text>
                </Box>
              ))}
      </Grid>

      {/* Calendar Grid - Reduced height with legend moved up */}
                  <Box h={{ base: "420px", md: "520px" }}>
              {loading ? (
                                            // Show spinner in center while loading
                                            <Box h="100%" display="flex" alignItems="center" justifyContent="center">
                                                              <VStack gap={3}>
                                                                <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
                                                                <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">Loading calendar data...</Text>
                                                              </VStack>
                                                            </Box>
              ) : (
                <VStack gap={1}>
                {weeks.map((week, weekIndex) => (
                  <Grid key={weekIndex} templateColumns="repeat(7, 1fr)" gap={1} w="full">
                {/* Add empty cells for first week if month doesn't start on Sunday */}
                {weekIndex === 0 &&
                Array.from({ length: week[0].date.getDay() }, (_, emptyIndex) => (
                <Box key={`empty-${emptyIndex}`} />
                ))
                }
            
                {week.map((dayData, dayIndex) => {
                  // TIMEZONE FIX: Use local date formatting instead of ISO
                                          const dateStr = formatLocalDate(dayData.date);
                                          const interactionCount = interactionData.interactions?.[dateStr] || 0;
                                          const leaveType = interactionData.leaveData?.[dateStr] || null;
                    const isWeekend = dayData.date.getDay() === 0 || dayData.date.getDay() === 6;
                    const dayName = dayData.date.toLocaleDateString('en-US', { weekday: 'long' });
                    const dayNumber = dayData.date.getDate();
              
                      return (
                      <CalendarDay
                                                                                                                                                                                            key={`${weekIndex}-${dayIndex}`}
                                                                                                                                                                                          date={dayData.date}
                                                                                                                                                                                                                                                                                                                                                                                  interactionCount={interactionCount}
                                                                                                                                                                                                                                                                                                                                                                                  isWeekend={isWeekend}
                                                                                                                                                                                                                                                                                                                                                                                  isCurrentMonth={dayData.isCurrentMonth}
                                                                                                                                                                                                                                                                                                                                                                                    leaveType={leaveType}
                                                                                                                                                                                                                                                                                                                                                                                    onDateClick={onDateClick}
                                                                                                                                                                                                                                                                                                                                                                                    target={target}
                                                                                                                                                                                                                                                                                                                                                                                    />
                    );
                    })}
            
                    {/* Add empty cells for last week if month doesn't end on Saturday */}
                    {weekIndex === weeks.length - 1 &&
                  Array.from({ length: 6 - week[week.length - 1].date.getDay() }, (_, emptyIndex) => (
                <Box key={`empty-end-${emptyIndex}`} />
              ))
            }
                </Grid>
                              ))}
                                                                                                      </VStack>
                                                                                                    )}
                                                                                  </Box>

                              {/* Badge Legend - Always visible, positioned closer to calendar */}
                                                                                                                  <VStack gap={2} pt={1}>
                                                          <Text fontSize="sm" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }} textAlign="center">
                                                                                        Performance Badges
                                                                                      </Text>
                                                            <HStack justify="center" gap={6} wrap="wrap">
                                                              {/* Red Badge */}
                                                                                                                                                                                          <HStack gap={1}>
                                                                                                                                                                                            <Box
                                                                                                                                                                                              w={{ base: "14px", md: "18px" }}
                                                                                                                                                                                              h={{ base: "14px", md: "18px" }}
                                                                                                                                                                                              bg="red.600"
                                                                                                                                                                                              borderRadius="full"
                                                                                                                                                                                              display="flex"
                                                                                                                                                                                              alignItems="center"
                                                                                                                                                                                              justifyContent="center"
                                                                                                                                                                                              boxShadow={{ base: "0 0 0 1px white", _dark: "0 0 0 1px black" }}
                                                                                                                                                                                            >
                                                                                                                                <X
                                                                                                                                  size={legendIconSize}
                                                                                                                                  color="white"
                                                                                                                                  strokeWidth={2}
                                                                                                                                />
                                                                                                                              </Box>
                                                                <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                                                                                                  {(() => {
                                                                    if (target === 3) return "0";
                                                                    if (target === 2) return "0";
                                                                    if (target === 1) return "N/A";
                                                                    return `0-${Math.ceil(target * 0.4) - 1}`;
                                                                  })()}
                                                                </Text>
                                                              </HStack>

                                                              {/* Yellow Badge */}
                                                                                                                                                                                          <HStack gap={1}>
                                                                                                                                                                                            <Box
                                                                                                                                                                                              w={{ base: "14px", md: "18px" }}
                                                                                                                                                                                              h={{ base: "14px", md: "18px" }}
                                                                                                                                                                                              bg="yellow.500"
                                                                                                                                                                                              borderRadius="full"
                                                                                                                                                                                              display="flex"
                                                                                                                                                                                              alignItems="center"
                                                                                                                                                                                              justifyContent="center"
                                                                                                                                                                                              boxShadow={{ base: "0 0 0 1px white", _dark: "0 0 0 1px black" }}
                                                                                                                                                                                            >
                                                                                                                                <TrendingDown
                                                                                                                                  size={legendIconSize}
                                                                                                                                  color="white"
                                                                                                                                  strokeWidth={2}
                                                                                                                                />
                                                                                                                              </Box>
                                                                <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                                                                  {(() => {
                                                                    if (target === 3) return "1";
                                                                    if (target === 2) return "1";
                                                                    if (target === 1) return "0";
                                                                    const start = Math.ceil(target * 0.4);
                                                                    const end = target - 2;
                                                                    return start === end ? start : `${start}-${end}`;
                                                                  })()}
                                                                </Text>
                                                              </HStack>

                                                              {/* Green Badge */}
                                                                                                                            <HStack gap={1}>
                                                                                                                              <Box
                                                                                                                                w={{ base: "14px", md: "18px" }}
                                                                                                                                h={{ base: "14px", md: "18px" }}
                                                                                                                                bg="green.500"
                                                                                                                                borderRadius="full"
                                                                                                                                display="flex"
                                                                                                                                alignItems="center"
                                                                                                                                justifyContent="center"
                                                                                                                                boxShadow={{ base: "0 0 0 1px white", _dark: "0 0 0 1px black" }}
                                                                                                                              >
                                                                  <Check
                                                                    size={legendIconSize}
                                                                    color="white"
                                                                    strokeWidth={2}
                                                                  />
                                                                </Box>
                                                                <Text fontSize="xs" color="fg.muted">
                                                                  {(() => {
                                                                    if (target === 3) return "2-4";
                                                                    if (target === 2) return "2-3";
                                                                    if (target === 1) return "1-2";
                                                                    return `${target - 1}-${target + 1}`;
                                                                  })()}
                                                                </Text>
                                                              </HStack>

                                                              {/* Purple Badge */}
                                                                                                                            <HStack gap={1}>
                                                                                                                              <Box
                                                                                                                                w={{ base: "14px", md: "18px" }}
                                                                                                                                h={{ base: "14px", md: "18px" }}
                                                                                                                                bg="purple.500"
                                                                                                                                borderRadius="full"
                                                                                                                                display="flex"
                                                                                                                                alignItems="center"
                                                                                                                                justifyContent="center"
                                                                                                                                boxShadow={{ base: "0 0 0 1px white", _dark: "0 0 0 1px black" }}
                                                                                                                              >
                                                                  <Trophy
                                                                    size={legendIconSize}
                                                                    color="white"
                                                                    strokeWidth={2}
                                                                  />
                                                                </Box>
                                                                <Text fontSize="xs" color="fg.muted">
                                                                  {(() => {
                                                                    if (target === 3) return "5+";
                                                                    if (target === 2) return "4+";
                                                                    if (target === 1) return "3+";
                                                                    return `${target + 2}+`;
                                                                  })()}
                                                                </Text>
                                                              </HStack>
                                                            </HStack>
                                                          </VStack>

                                                      </Card.Body>
                                                          </Card.Root>
  );
};

export default CalendarView;