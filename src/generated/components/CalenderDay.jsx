code.jsx
jsx

import { Box, Text, VStack, Badge, Tooltip, useBreakpointValue } from '@chakra-ui/react';
import { Check, Trophy, TrendingDown, X } from 'lucide-react';
import { isNZPublicHoliday, getNZPublicHolidayName } from '../utils/nzPublicHolidays';
import { formatLocalDate, getOrdinalSuffix, formatDateWithOrdinal } from '../utils/dateUtils';

const CalendarDay = ({ date, interactionCount, isWeekend, isCurrentMonth, leaveType, onDateClick, target = 8 }) => {
  // Responsive icon sizes
  const iconSize = useBreakpointValue({
    base: 8,
    md: 16
  });

  const checkIconSize = useBreakpointValue({
    base: 7,
    md: 16
  });

  const trophyIconSize = useBreakpointValue({
      base: 8,
      md: 16
    });
  const dayNumber = date.getDate();
  const isToday = new Date().toDateString() === date.toDateString();
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const isPublicHoliday = isNZPublicHoliday(date);
  const publicHolidayName = getNZPublicHolidayName(date);
  const isLeaveDay = !!leaveType;
  const dateStr = formatLocalDate(date);
  const today = new Date();
  const hasElapsed = date < today;

  // Simplified color logic - only three states:
  // 1. Non-workdays (weekends, holidays, leave)
  // 2. Days that have elapsed (past workdays)
  // 3. Days that have not yet elapsed (future workdays)

  const getBgColor = () => {
      if (isToday) return { base: 'blue.50', _dark: 'blue.900' };
      if (!isCurrentMonth) return 'bg.subtle';
    
      // Non-workdays
      if (isWeekend || isPublicHoliday) {
        return { base: 'gray.100', _dark: 'gray.800' };
      }
      if (isLeaveDay) {
        return { base: 'gray.200', _dark: 'gray.700' };
      }
    
      // Elapsed workdays with performance-based coloring
      if (hasElapsed && !isWeekend && !isPublicHoliday && !isLeaveDay) {
        // Determine performance level based on interaction count and target
      // Target 3: 0 is red, 1 is yellow, 2-4 is green, 5+ is purple
      if (target === 3) {
      if (interactionCount === 0) return { base: 'red.100', _dark: 'red.900' };
          if (interactionCount === 1) return { base: 'yellow.100', _dark: 'yellow.900' };
    if (interactionCount >= 2 && interactionCount <= 4) return { base: 'green.100', _dark: 'green.900' };
          if (interactionCount >= 5) return { base: 'purple.100', _dark: 'purple.900' };
        }
        // Target 2: 0 is red, 1 is yellow, 2-3 is green, 4+ is purple
        else if (target === 2) {
          if (interactionCount === 0) return { base: 'red.100', _dark: 'red.900' };
          if (interactionCount === 1) return { base: 'yellow.100', _dark: 'yellow.900' };
          if (interactionCount >= 2 && interactionCount <= 3) return { base: 'green.100', _dark: 'green.900' };
          if (interactionCount >= 4) return { base: 'purple.100', _dark: 'purple.900' };
        }
        // Target 1: 0 is yellow, 1-2 is green, 3+ is purple
        else if (target === 1) {
          if (interactionCount === 0) return { base: 'yellow.100', _dark: 'yellow.900' };
          if (interactionCount >= 1 && interactionCount <= 2) return { base: 'green.100', _dark: 'green.900' };
          if (interactionCount >= 3) return { base: 'purple.100', _dark: 'purple.900' };
        }
        // Default logic for targets >= 4
        else {
          if (interactionCount < (target * 0.4)) return { base: 'red.100', _dark: 'red.900' };
          if (interactionCount >= (target * 0.4) && interactionCount < (target - 1)) return { base: 'yellow.100', _dark: 'yellow.900' };
          if (interactionCount >= (target - 1) && interactionCount <= (target + 1)) return { base: 'green.100', _dark: 'green.900' };
          if (interactionCount >= (target + 2)) return { base: 'purple.100', _dark: 'purple.900' };
        }
      }
    
      // Future workdays - use explicit colors instead of semantic token
          return { base: 'white', _dark: 'gray.800' };
    };

  const getTextColor = () => {
      if (!isCurrentMonth) return { base: 'gray.400', _dark: 'gray.600' };
      if (isWeekend || isPublicHoliday) return { base: 'gray.600', _dark: 'white' };
      if (isLeaveDay) return { base: 'gray.900', _dark: 'white' };
      return { base: 'gray.900', _dark: 'white' };
    };

  const getBorderColor = () => {
            if (isToday) return 'blue.solid';
            if (!isCurrentMonth) return 'border.muted';
    
            // Non-workdays
            if ((isWeekend || isPublicHoliday) && isCurrentMonth) {
              return { base: 'gray.300', _dark: 'gray.700' };
            }
            if (isLeaveDay && isCurrentMonth) {
          return { base: 'gray.300', _dark: 'gray.700' };
              }
    
            // Elapsed workdays - match border color to performance level
              if (hasElapsed && !isWeekend && !isPublicHoliday && !isLeaveDay) {
            // Determine performance level and set border color accordingly
            if (target === 3) {
      if (interactionCount === 0) return { base: 'red.400', _dark: 'red.500' };
        if (interactionCount === 1) return { base: 'yellow.400', _dark: 'yellow.500' };
        if (interactionCount >= 2 && interactionCount <= 4) return { base: 'green.400', _dark: 'green.500' };
      if (interactionCount >= 5) return { base: 'purple.400', _dark: 'purple.500' };
                } else if (target === 2) {
                  if (interactionCount === 0) return { base: 'red.400', _dark: 'red.500' };
                  if (interactionCount === 1) return { base: 'yellow.400', _dark: 'yellow.500' };
                  if (interactionCount >= 2 && interactionCount <= 3) return { base: 'green.400', _dark: 'green.500' };
                  if (interactionCount >= 4) return { base: 'purple.400', _dark: 'purple.500' };
                } else if (target === 1) {
                  if (interactionCount === 0) return { base: 'yellow.400', _dark: 'yellow.500' };
                  if (interactionCount >= 1 && interactionCount <= 2) return { base: 'green.400', _dark: 'green.500' };
                  if (interactionCount >= 3) return { base: 'purple.400', _dark: 'purple.500' };
                } else {
                  if (interactionCount < (target * 0.4)) return { base: 'red.400', _dark: 'red.500' };
                  if (interactionCount >= (target * 0.4) && interactionCount < (target - 1)) return { base: 'yellow.400', _dark: 'yellow.500' };
                  if (interactionCount >= (target - 1) && interactionCount <= (target + 1)) return { base: 'green.400', _dark: 'green.500' };
                  if (interactionCount >= (target + 2)) return { base: 'purple.400', _dark: 'purple.500' };
                }
            }
    
        // Future workdays
        return { base: 'gray.300', _dark: 'gray.700' };
      };

  // Format date for tooltip
          const interactionText = `${interactionCount} interaction${interactionCount !== 1 ? 's' : ''}`;

                const tooltipContent = (
                                <VStack gap={2} align="start">
                          <Text fontSize="sm" fontWeight="normal" color="fg.muted">
                          {formatDateWithOrdinal(date)}
                          </Text>
                        <Text fontSize="sm" color="fg.muted" whiteSpace="nowrap">
                      {isLeaveDay ? `Away on ${leaveType}` : interactionText}
                    </Text>
                      </VStack>
                        );

                        return (
                            <Tooltip.Root openDelay={0} closeDelay={0}>
                              <Tooltip.Trigger asChild>
                      <Box
                      bg={getBgColor()}
                      borderRadius="lg"
                        border="2px solid"
                        borderColor={getBorderColor()}
                          p={{ base: 1, md: 3 }}
                          minH={{ base: "40px", md: "80px" }}
                          position="relative"
                          cursor={!isWeekend && !isPublicHoliday && isCurrentMonth ? "pointer" : "default"}
                              overflow="hidden"
                              onClick={() => {
                              if (!isWeekend && !isPublicHoliday && isCurrentMonth && onDateClick) {
                        onDateClick(date, interactionCount);
                      }
                      }}
                      transition="all 0.2s ease-in-out"
                    _hover={!isWeekend && !isPublicHoliday && isCurrentMonth ? {
                                                                base: {},
                                                                md: {
                                                                                                              transform: "translateY(-1px)",
                                                                                                              boxShadow: "lg",
                                                                                                              borderColor: "border.emphasized"
                                                                                                              }
                                                                                                                                                                } : {}}
                      opacity={isCurrentMonth ? 1 : 0.4}
                      boxShadow={interactionCount > 0 && isCurrentMonth ? "sm" : "none"}
                    >
      <VStack gap={1} h="full" justify="center" align="center">



        {/* Weekend indicator - more subtle */}
                                                {isWeekend && isCurrentMonth && (
                                                                                                                                                  <Text
                                                                                                                                                    fontSize={{ base: "8px", md: "10px" }}
                                                                                                                                                    color={{ base: "gray.600", _dark: "gray.400" }}
                                                                                                                                                    textAlign="center"
                                                                                                                                                    fontWeight="normal"
                                                                                                                                                  lineHeight="1"
                                                                                                                                                    >
                                                                                                                                                  Weekend
                                                                                                                                                </Text>
                                                                                                                                                )}

                {/* Public Holiday indicator */}
                                                                {isPublicHoliday && isCurrentMonth && (
                                                                  <Text
                                                                    textStyle="2xs"
                                                                    color={{ base: "gray.600", _dark: "gray.400" }}
                                                                    textAlign="center"
                                                                    fontWeight="normal"
                                                                  >
                                                                    {publicHolidayName}
                                                                  </Text>
                                                                )}

                        {/* Leave Day indicator */}
                                                        {isLeaveDay && isCurrentMonth && (
                                                          <Text
                                                            textStyle="2xs"
                                                            color={{ base: "gray.700", _dark: "gray.300" }}
                                                            textAlign="center"
                                                            fontWeight="normal"
                                                          >
                                                            {leaveType}
                                                          </Text>
                                                        )}
      </VStack>

      {/* Today indicator */}
                        {isToday && (
                          <Box
                            position="absolute"
                            top={1}
                            right={1}
                            w={{ base: "6px", md: "10px" }}
                            h={{ base: "6px", md: "10px" }}
                            bg="blue.solid"
                            borderRadius="full"
                            boxShadow="0 0 0 2px white"
                          />
                        )}

            {/* Performance Symbol - Show in center for elapsed days */}
                                                                                    {isCurrentMonth && !isWeekend && !isPublicHoliday && !isLeaveDay && !isToday && date < new Date() && (
                                                              <Box position="absolute" top="50%" left="50%" transform="translate(-50%, -50%)" zIndex={1}>
                                                                {(() => {
                                                                  // Determine symbol color to match border color (brighter in dark mode for contrast)
                                                                  // Use same logic as getBorderColor() but return the bright color value
                                                                  let symbolColor = "white";
                                                      
                                                                    if (target === 3) {
                                                                    if (interactionCount === 0) symbolColor = "#f87171"; // red.400 (light) / red.500 (dark) - using brighter for visibility
                                                                    else if (interactionCount === 1) symbolColor = "#facc15"; // yellow.400 (light) / yellow.500 (dark)
                                                                    else if (interactionCount >= 2 && interactionCount <= 4) symbolColor = "#4ade80"; // green.400 (light) / green.500 (dark)
                                                                  else if (interactionCount >= 5) symbolColor = "#c084fc"; // purple.400 (light) / purple.500 (dark)
                                                                    } else if (target === 2) {
                                                                    if (interactionCount === 0) symbolColor = "#f87171";
                                                                    else if (interactionCount === 1) symbolColor = "#facc15";
                                                                    else if (interactionCount >= 2 && interactionCount <= 3) symbolColor = "#4ade80";
                                                                  else if (interactionCount >= 4) symbolColor = "#c084fc";
                                                                    } else if (target === 1) {
                                                                    if (interactionCount === 0) symbolColor = "#facc15";
                                                                    else if (interactionCount >= 1 && interactionCount <= 2) symbolColor = "#4ade80";
                                                                  else if (interactionCount >= 3) symbolColor = "#c084fc";
                                                                    } else {
                                                                    if (interactionCount < (target * 0.4)) symbolColor = "#f87171";
                                                                    else if (interactionCount >= (target * 0.4) && interactionCount < (target - 1)) symbolColor = "#facc15";
                                                                    else if (interactionCount >= (target - 1) && interactionCount <= (target + 1)) symbolColor = "#4ade80";
                                                                  else if (interactionCount >= (target + 2)) symbolColor = "#c084fc";
                                                                  }
                                                      
                                                                  // Render appropriate symbol with matching color
                                                                    if (target === 3) {
                                                                    if (interactionCount === 0) return <X size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount === 1) return <TrendingDown size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount >= 2 && interactionCount <= 4) return <Check size={checkIconSize} color={symbolColor} strokeWidth={3} />;
                                                                  else if (interactionCount >= 5) return <Trophy size={trophyIconSize} color={symbolColor} strokeWidth={3} />;
                                                                    } else if (target === 2) {
                                                                    if (interactionCount === 0) return <X size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount === 1) return <TrendingDown size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount >= 2 && interactionCount <= 3) return <Check size={checkIconSize} color={symbolColor} strokeWidth={3} />;
                                                                  else if (interactionCount >= 4) return <Trophy size={trophyIconSize} color={symbolColor} strokeWidth={3} />;
                                                                    } else if (target === 1) {
                                                                    if (interactionCount === 0) return <TrendingDown size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount >= 1 && interactionCount <= 2) return <Check size={checkIconSize} color={symbolColor} strokeWidth={3} />;
                                                                  else if (interactionCount >= 3) return <Trophy size={trophyIconSize} color={symbolColor} strokeWidth={3} />;
                                                                    } else {
                                                                    if (interactionCount < (target * 0.4)) return <X size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount >= (target * 0.4) && interactionCount < (target - 1)) return <TrendingDown size={iconSize} color={symbolColor} strokeWidth={3} />;
                                                                    else if (interactionCount >= (target - 1) && interactionCount <= (target + 1)) return <Check size={checkIconSize} color={symbolColor} strokeWidth={3} />;
                                                                  else if (interactionCount >= (target + 2)) return <Trophy size={trophyIconSize} color={symbolColor} strokeWidth={3} />;
                                                                  }
                                                      
                                                                return null;
                                                              })()}
                                                            </Box>
                                                            )
}


    </Box>
          </Tooltip.Trigger>
      
          {/* Tooltip Content - Desktop Only, exclude weekends and public holidays */}
                          {isCurrentMonth && !isWeekend && !isPublicHoliday && (
                            <Tooltip.Positioner display={{ base: "none", md: "block" }}>
                              <Tooltip.Content bg="white" p={3} border="1px solid" borderColor="gray.200" borderRadius="md" boxShadow="lg">
                                {tooltipContent}
                              </Tooltip.Content>
                            </Tooltip.Positioner>
                          )}
                  </Tooltip.Root>
      );
};

export default CalendarDay;