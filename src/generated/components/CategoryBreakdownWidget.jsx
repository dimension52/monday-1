code.jsx
jsx

import React, { useMemo, useEffect, useState } from 'react';
import {
  Card,
  VStack,
  HStack,
  Text,
  Heading,
  Box,
  Spinner,
  useBreakpointValue
} from '@chakra-ui/react';
import { ResponsivePie } from '@nivo/pie';
import { PieChart } from 'lucide-react';
import { vibeThemeUtils } from '../../theme-utils';

const CategoryBreakdownWidget = ({ interactionData, currentDate, loading }) => {
  const enableLeaderLines = useBreakpointValue({ base: false, md: true });
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Detect dark mode from Monday.com context theme
  useEffect(() => {
    const detectDarkMode = () => {
      const htmlElement = document.documentElement;
      
      // Check multiple sources for dark mode detection
      const colorScheme = window.getComputedStyle(htmlElement).colorScheme;
      const dataTheme = htmlElement.getAttribute('data-theme');
      const hasLightClass = htmlElement.classList.contains('light');
      const hasDarkClass = htmlElement.classList.contains('dark');
      
      // Prioritize explicit class-based detection
      if (hasDarkClass && !hasLightClass) {
        setIsDarkMode(true);
        return;
      }
      if (hasLightClass && !hasDarkClass) {
        setIsDarkMode(false);
        return;
      }
      
      // Fallback to colorScheme or data-theme
      const isDark = colorScheme === 'dark' || dataTheme === 'dark';
      setIsDarkMode(isDark);
    };

    detectDarkMode();
    
    // Watch for theme changes - check all attributes that might indicate theme
    const observer = new MutationObserver(detectDarkMode);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class', 'data-theme', 'data-color-mode']
    });

    return () => observer.disconnect();
  }, []);

  const pieData = useMemo(() => {
    if (!interactionData?.categoryData || loading) return [];

    const currentMonth = currentDate.getMonth();
    const currentYear = currentDate.getFullYear();
    
    const monthlyCategories = {};
    
    Object.entries(interactionData.categoryData).forEach(([categoryLabel, categoryInfo]) => {
      const monthCount = categoryInfo.dates.filter(dateStr => {
        const date = new Date(dateStr);
        return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
      }).length;
      
      if (monthCount > 0) {
        monthlyCategories[categoryLabel] = {
          count: monthCount,
          color: categoryInfo.color,
          label: categoryInfo.label
        };
      }
    });
    
    const totalCount = Object.values(monthlyCategories).reduce((sum, data) => sum + data.count, 0);
    
    return Object.entries(monthlyCategories)
      .map(([label, data]) => {
        const percentage = totalCount > 0 ? ((data.count / totalCount) * 100).toFixed(1) : 0;
        return {
          id: label,
          label: `${label} ${percentage}%`,
          value: data.count,
          color: data.color
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [interactionData, currentDate, loading]);

  const totalInteractions = pieData.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card.Root variant="elevated" boxShadow="lg">
      <Card.Body gap={4} bg={{ base: 'white', _dark: 'gray.800' }} borderRadius="lg">
        <VStack gap={2} textAlign="center">
          <HStack gap={2} justify="center">
            <Box color="blue.500">
              <PieChart size={20} />
            </Box>
            <Heading size="md" color={{ base: 'gray.900', _dark: 'gray.100' }}>
              Category Breakdown
            </Heading>
          </HStack>
          <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="sm">
            View interactions by category type
          </Text>
        </VStack>

        <Box h="450px" w="full" display="flex" alignItems="center" justifyContent="center">
          {loading ? (
            <VStack gap={3}>
              <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
              <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="sm">Loading category data...</Text>
            </VStack>
          ) : pieData.length > 0 ? (
            <Box h="380px" w="full" bg="transparent" borderRadius="md">
              <ResponsivePie
                data={pieData}
                margin={{ top: 50, right: 50, bottom: 90, left: 50 }}
                innerRadius={0.4}
                padAngle={2}
                cornerRadius={4}
                activeOuterRadiusOffset={8}
                colors={(d) => d.data.color}
                theme={{
                  ...vibeThemeUtils.getNivoTheme(),
                  background: 'transparent',
                  text: {
                    fill: isDarkMode ? '#D1D5DB' : '#4B5563',
                    fontSize: 12
                  },
                  legends: {
                    text: {
                      fill: isDarkMode ? '#D1D5DB' : '#4B5563',
                      fontSize: 11
                    }
                  }
                }}
                borderWidth={2}
                borderColor={{ from: 'color', modifiers: [['darker', 0.2]] }}
                enableArcLinkLabels={enableLeaderLines}
                arcLinkLabelsSkipAngle={10}
                arcLinkLabelsTextColor={isDarkMode ? '#D1D5DB' : '#6B7280'}
                arcLinkLabelsThickness={2}
                arcLinkLabelsColor={{ from: 'color', modifiers: [['darker', 0.3]] }}
                arcLabelsSkipAngle={20}
                arcLabelsTextColor="white"
                animate={false}
                motionConfig="gentle"
                legends={[
                  {
                    anchor: 'bottom',
                    direction: 'row',
                    justify: false,
                    translateX: 0,
                    translateY: 80,
                    itemsSpacing: 8,
                    itemWidth: 100,
                    itemHeight: 20,
                    itemDirection: 'left-to-right',
                    itemOpacity: 1,
                    symbolSize: 12,
                    symbolShape: 'circle',
                    symbolSpacing: 6,
                    effects: [],
                  },
                ]}
                tooltip={({ datum }) => (
                  <Box
                    bg={{ base: 'white', _dark: 'gray.800' }}
                    p={3}
                    border="1px solid"
                    borderColor={{ base: 'gray.200', _dark: 'gray.700' }}
                    borderRadius="md"
                    boxShadow="lg"
                  >
                    <VStack gap={1} align="start">
                      <Text fontSize="sm" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                        {datum.id}
                      </Text>
                      <Text fontSize="sm" color={{ base: 'gray.600', _dark: 'gray.400' }} whiteSpace="nowrap">
                        {((datum.value / totalInteractions) * 100).toFixed(1)}%
                      </Text>
                      <Text fontSize="sm" color={{ base: 'gray.600', _dark: 'gray.400' }} whiteSpace="nowrap">
                        {datum.value} interaction{datum.value !== 1 ? 's' : ''}
                      </Text>
                    </VStack>
                  </Box>
                )}
              />
            </Box>
          ) : (
            <VStack gap={3}>
              <Box color="fg.muted">
                <PieChart size={48} />
              </Box>
              <Text color="fg.muted" textAlign="center">
                No interaction data available
              </Text>
            </VStack>
          )}
        </Box>
      </Card.Body>
    </Card.Root>
  );
};

export default CategoryBreakdownWidget;