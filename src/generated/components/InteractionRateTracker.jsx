import React from 'react';
import {
  Card,
  VStack,
  HStack,
  Text,
  Heading,
  Progress,
  Badge,
  SimpleGrid,
  Box,
  Spinner
} from '@chakra-ui/react';
import { TrendingUp } from 'lucide-react';
import { formatLocalDate } from '../utils/dateUtils';

const InteractionRateTracker = ({ interactionData, currentDate, loading, target = 8, rateLimited = false }) => {
  // Calculate metrics for current month
  const calculateMonthlyMetrics = () => {
    if (!interactionData?.interactions) {
      return {
        totalInteractions: 0,
        elapsedWorkdays: 0,
        remainingWorkdays: 0,
        leaveDays: 0,
        averageRate: 0,
        progressPercent: 0
      };
    }

    const interactions = interactionData.interactions || {};
    const leaveData = interactionData.leaveData || {};
    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    const today = new Date();

    // Calculate days in current month
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

    let totalInteractions = 0;
    let elapsedWorkdays = 0;
    let remainingWorkdays = 0;
    let leaveDays = 0;

    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentYear, currentMonth, day);
      const dateStr = formatLocalDate(date); // Use local timezone formatting
      const isWeekend = date.getDay() === 0 || date.getDay() === 6;
      const isLeaveDay = !!leaveData[dateStr];
      const isPastDate = date < today;
      const isToday = date.toDateString() === today.toDateString();

      // Count leave days
      if (isLeaveDay) {
        leaveDays++;
      }

      // Skip weekends and leave days for workday calculations
      if (!isWeekend && !isLeaveDay) {
        if (isPastDate || isToday) {
          elapsedWorkdays++;
          // Add interactions for elapsed workdays, but exclude leave day interactions
          // This matches the pie chart logic which excludes leave categories
          const dayInteractions = interactions[dateStr] || 0;
          if (dayInteractions > 0 && !isLeaveDay) {
            totalInteractions += dayInteractions;
          }
        } else {
          remainingWorkdays++;
        }
      }
    }

    const averageRate = elapsedWorkdays > 0 ? totalInteractions / elapsedWorkdays : 0;
    const progressPercent = (averageRate / target) * 100;

    return {
      totalInteractions,
      elapsedWorkdays,
      remainingWorkdays,
      leaveDays,
      averageRate,
      progressPercent: Math.min(progressPercent, 100) // Cap at 100%
    };
  };

  const metrics = calculateMonthlyMetrics();

  // Determine progress color based on performance
  const getProgressColor = (percent, averageRate) => {
    // Special case for no data - neutral color
    if (averageRate === 0) return 'gray';
    if (percent >= 100) return 'green';
    if (percent >= 71) return 'blue';
    return 'red';
  };

  const progressColor = getProgressColor(metrics.progressPercent, metrics.averageRate);

  if (rateLimited) {
    return (
      <Card.Root variant="elevated" boxShadow="lg">
        <Card.Body gap={4} minH="500px">
          <VStack gap={2} textAlign="center">
            <HStack gap={2} justify="center">
              <Box color="blue.500">
                <TrendingUp size={20} />
              </Box>
              <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                Daily Interaction Rate
              </Heading>
            </HStack>
            <Text color={{ base: 'gray.600', _dark: 'gray.300' }} textStyle="sm">
              Track your daily interaction performance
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
                <TrendingUp size={48} />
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
      <Card.Body gap={4} bg={{ base: 'white', _dark: 'gray.800' }} borderRadius="lg">
        {/* Header */}
        <VStack gap={2} textAlign="center">
          <HStack gap={2} justify="center">
            <Box color="blue.500">
              <TrendingUp size={20} />
            </Box>
            <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
              Daily Interaction Rate
            </Heading>
          </HStack>
          <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
            Track your daily interaction performance
          </Text>
        </VStack>

        {/* Content Area - Container with content centered and footer at bottom */}
        <Box h="450px" w="full" display="flex" flexDirection="column" justifyContent="space-between" alignItems="center">
          {loading ? (
            <Box flex="1" display="flex" alignItems="center" justifyContent="center" w="full">
              <VStack gap={3}>
                <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
                <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">Loading rate data...</Text>
              </VStack>
            </Box>
          ) : (
            <>
              {/* Centered content area */}
              <Box flex="1" display="flex" alignItems="center" justifyContent="center" w="full">
                <VStack gap={4} w="full">
                  {/* Current Rate Display */}
                  <VStack gap={3} textAlign="center">
                    <Text
                      textStyle={{ base: '3xl', md: '4xl' }}
                      fontWeight="bold"
                      color={metrics.averageRate === 0 ? { base: 'gray.500', _dark: 'white' } : `${progressColor}.solid`}
                    >
                      {metrics.averageRate.toFixed(1)}
                    </Text>
                    <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
                      Average interactions per workday
                    </Text>
                  </VStack>

                  {/* Progress Bar - Wider */}
                  <VStack gap={2} w="full" maxW="500px">
                    <HStack justify="space-between" width="100%">
                      <Text textStyle="sm" fontWeight="medium" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        Target Progress
                      </Text>
                      <Text textStyle="sm" color={`${progressColor}.solid`} fontWeight="semibold">
                        {metrics.progressPercent.toFixed(0)}%
                      </Text>
                    </HStack>
                    <Progress.Root
                      value={metrics.progressPercent}
                      colorPalette={progressColor}
                      size="lg"
                      width="100%"
                    >
                      <Progress.Track bg={{ base: "gray.200", _dark: "black" }}>
                        <Progress.Range />
                      </Progress.Track>
                    </Progress.Root>
                  </VStack>

                  {/* Metrics Grid - Wider badges with better contrast */}
                  <SimpleGrid columns={3} gap={4} w="full" maxW="500px">
                    {/* Total Interactions */}
                    <VStack gap={1} textAlign="center" p={3} bg={{ base: 'gray.50', _dark: 'gray.700' }} borderRadius="lg" border="1px solid" borderColor={{ base: 'gray.200', _dark: 'gray.600' }}>
                      <Text textStyle="xl" fontWeight="bold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        {metrics.totalInteractions}
                      </Text>
                      <Text textStyle="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                        Total Interactions
                      </Text>
                    </VStack>

                    {/* Effective Workdays */}
                    <VStack gap={1} textAlign="center" p={3} bg={{ base: 'gray.50', _dark: 'gray.700' }} borderRadius="lg" border="1px solid" borderColor={{ base: 'gray.200', _dark: 'gray.600' }}>
                      <Text textStyle="xl" fontWeight="bold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        {metrics.elapsedWorkdays}
                      </Text>
                      <Text textStyle="xs" color={{ base: 'gray.600', _dark: 'gray.400' }} mb={1}>
                        Effective Workdays
                      </Text>
                      <Badge
                        variant="solid"
                        size="sm"
                        bg={{ base: "gray.800", _dark: "white" }}
                        color={{ base: "white", _dark: "black" }}
                      >
                        {metrics.remainingWorkdays} remaining
                      </Badge>
                    </VStack>

                    {/* Leave Days Taken */}
                    <VStack gap={1} textAlign="center" p={3} bg={{ base: 'gray.50', _dark: 'gray.700' }} borderRadius="lg" border="1px solid" borderColor={{ base: 'gray.200', _dark: 'gray.600' }}>
                      <Text textStyle="xl" fontWeight="bold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        {metrics.leaveDays}
                      </Text>
                      <Text textStyle="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                        Leave Days Taken
                      </Text>
                    </VStack>
                  </SimpleGrid>
                </VStack>
              </Box>

              {/* Footer - Performance Indicator at bottom */}
              <Box w="full" maxW="500px" pb={2}>
                <Box
                  p={3}
                  bg={
                    progressColor === 'red'
                      ? { base: "red.50", _dark: "red.900" }
                      : progressColor === 'blue'
                      ? { base: "blue.50", _dark: "blue.900" }
                      : progressColor === 'green'
                      ? { base: "green.50", _dark: "green.900" }
                      : { base: "gray.50", _dark: "gray.700" }
                  }
                  borderRadius="lg"
                  border="1px solid"
                  borderColor={
                    progressColor === 'red'
                      ? { base: "red.200", _dark: "red.700" }
                      : progressColor === 'blue'
                      ? { base: "blue.200", _dark: "blue.700" }
                      : progressColor === 'green'
                      ? { base: "green.200", _dark: "green.700" }
                      : { base: "gray.200", _dark: "gray.600" }
                  }
                  textAlign="center"
                >
                  <HStack gap={2} justify="center">
                    <Box color={
                      progressColor === 'red'
                        ? { base: "red.600", _dark: "red.300" }
                        : progressColor === 'blue'
                        ? { base: "blue.600", _dark: "blue.300" }
                        : progressColor === 'green'
                        ? { base: "green.600", _dark: "green.300" }
                        : { base: "gray.600", _dark: "gray.300" }
                    }>
                      <TrendingUp size={16} />
                    </Box>
                    <Text fontSize="sm" fontWeight="medium" color={
                      progressColor === 'red'
                        ? { base: "red.700", _dark: "red.200" }
                        : progressColor === 'blue'
                        ? { base: "blue.700", _dark: "blue.200" }
                        : progressColor === 'green'
                        ? { base: "green.700", _dark: "green.200" }
                        : { base: "gray.700", _dark: "gray.200" }
                    }>
                      {metrics.averageRate === 0
                        ? "Ready to start tracking interactions"
                        : metrics.progressPercent >= 100
                        ? "Target Exceeded! Outstanding performance"
                        : metrics.progressPercent >= 87.5
                        ? "Nearly there! Close to target"
                        : metrics.progressPercent >= 50
                        ? "Making progress, room for improvement"
                        : "Below target, needs focus"}
                    </Text>
                  </HStack>
                </Box>
              </Box>
            </>
          )}
        </Box>
      </Card.Body>
    </Card.Root>
  );
};

export default InteractionRateTracker;