import { Box, VStack, Heading, Text, Spinner, Alert, Card, Button, HStack, Badge } from '@chakra-ui/react';
import { SimpleGrid } from '@chakra-ui/react';
import { RefreshCw, Settings, Wand2, CheckCircle, FlaskConical } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useMondayContext } from '../context/MondayContextProvider';
import { notice } from '../api';
import useInteractionData from './hooks/useInteractionData';
import CalendarView from './your-project/components/CalendarView';
import InteractionDetailsDialog from './your-project/components/InteractionDetailsDialog';
import InteractionRateTracker from './your-project/components/InteractionRateTracker';
import TargetSettingDialog from './your-project/components/TargetSettingDialog';
import CategoryBreakdownWidget from './your-project/components/CategoryBreakdownWidget';
import AddInteractionWidget from './components/AddInteractionWidget';
import TodaysInteractionsTable from './your-project/components/TodaysInteractionsTable';
import SettingsDialog from './your-project/components/SettingsDialog';
import useAppSettings from './hooks/useAppSettings';
import { clearCache } from './utils/cacheUtils';
import { isTestModeEnabled } from './utils/testModeUtils';

const App = () => {
  const { context, isLoading: contextLoading } = useMondayContext();
  const { settings, loading: settingsLoading, saveSettings } = useAppSettings();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [target, setTarget] = useState(8);
  const [isTargetDialogOpen, setIsTargetDialogOpen] = useState(false);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // CRITICAL: Sync Monday.com theme with document root for dark mode detection
  useEffect(() => {
    if (!context?.theme) return;

    const root = document.documentElement;
    const theme = context.theme; // Can be "dark", "light", or "black" (night mode) from monday.com
    
    // CRITICAL: Monday.com uses "black" for night mode - normalize to "dark"
    // This ensures both dark mode and night mode use the same dark styling
    const isDarkMode = theme === 'dark' || theme === 'black';
    const normalizedTheme = isDarkMode ? 'dark' : 'light';
    
    // Set color-scheme style (browser-level)
    root.style.colorScheme = normalizedTheme;
    
    // Set data-theme attribute (for CSS selectors)
    root.setAttribute('data-theme', normalizedTheme);
    
    // Set data-color-mode for Chakra compatibility
    root.setAttribute('data-color-mode', normalizedTheme);
    
    // Add/remove theme classes (for explicit detection)
    if (isDarkMode) {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
    
    console.log(`🎨 Theme synchronized: ${theme} → ${normalizedTheme}`);
  }, [context?.theme]);

  const { interactionData, loading, error, refetch, dateRange, rateLimited } = useInteractionData(context?.boardId, settings);

  const handleDateClick = (date, interactionCount) => {
    // Always open dialog for any clickable day (including leave days and elapsed workdays)
    setSelectedDate(date);
    setIsDialogOpen(true);
  };

  // Handle target change
  const handleTargetChange = () => {
    setIsTargetDialogOpen(true);
  };

  const handleTargetSave = (newTarget) => {
    setTarget(newTarget);
  };

  // Handle settings change
  const handleSettingsOpen = () => {
    setIsSettingsDialogOpen(true);
  };

  const handleSettingsSave = (newSettings) => {
    const success = saveSettings(newSettings);
    if (success) {
      // Clear individuals cache to force fresh data fetch with new settings
      clearCache();
    
      notice({ message: "Settings applied successfully! Refreshing all data...", type: "success" });
    
      // Force complete data refresh
      refetch();
      setRefreshTrigger(prev => prev + 1);
    } else {
      notice({ message: "Failed to save settings", type: "error" });
    }
  };

  if (contextLoading || settingsLoading) {
    return (
      <Box p={8} display="flex" justifyContent="center" alignItems="center" h="400px">
        <Spinner size="lg" colorPalette="blue" color={{ base: "blue.600", _dark: "blue.400" }} />
      </Box>
    );
  }

  if (!context?.boardId) {
    return (
      <Box p={8} textAlign="center">
        <Alert.Root variant="subtle" colorPalette="orange">
          <Alert.Indicator />
          <Alert.Title>No Board Context</Alert.Title>
          <Alert.Description>Please open this app from a monday.com board.</Alert.Description>
        </Alert.Root>
      </Box>
    );
  }

  // Check if test mode is active first
  const testModeActive = isTestModeEnabled();

  // Check if settings are configured - skip setup screen if test mode is active
  if (!testModeActive && (!settings?.individualsBoardId || !settings?.organisationsBoardId)) {
    return (
      <Box
        minH="100vh"
        display="flex"
        alignItems="center"
        justifyContent="center"
        bg={{ base: 'gray.50', _dark: 'gray.900' }}
        p={8}
      >
        <Card.Root
          maxW="600px"
          w="full"
          variant="elevated"
          boxShadow="2xl"
          bg={{ base: "white", _dark: "gray.800" }}
        >
          <Card.Body gap={8} p={8}>
            {/* Welcome Header */}
            <VStack gap={4} textAlign="center">
              <Box
                bg="purple.100"
                p={4}
                borderRadius="full"
                display="flex"
                alignItems="center"
                justifyContent="center"
              >
                <Settings size={48} color="var(--chakra-colors-purple-600)" />
              </Box>
              <VStack gap={2}>
                <Heading textStyle="3xl" color={{ base: "gray.900", _dark: "white" }}>
                  Welcome to Interaction Dashboard
                </Heading>
                <Text color={{ base: "gray.600", _dark: "gray.300" }} textStyle="md">
                  Let's get you set up in seconds
                </Text>
              </VStack>
            </VStack>

            {/* Setup Instructions */}
            <VStack gap={4} align="stretch">
              <Box
                p={4}
                bg="blue.50"
                borderRadius="lg"
                border="1px solid"
                borderColor="blue.200"
              >
                <VStack gap={3} align="stretch">
                  <HStack gap={2}>
                    <Box color="blue.600">
                      <Wand2 size={20} />
                    </Box>
                    <Text fontSize="sm" fontWeight="semibold" color="blue.800">
                      Quick Setup with Auto-Detect
                    </Text>
                  </HStack>
                  <Text fontSize="sm" color="blue.700">
                    Our smart configuration tool will automatically scan your board structure and set up all required connections to your Individuals and Organisations databases.
                  </Text>
                  <Button
                    colorPalette="purple"
                    size="lg"
                    w="full"
                    onClick={() => setIsSettingsDialogOpen(true)}
                  >
                    <Wand2 size={20} />
                    Configure Settings
                  </Button>
                </VStack>
              </Box>

              <Box
                p={4}
                bg={{ base: "gray.100", _dark: "gray.700" }}
                borderRadius="lg"
                border="1px solid"
                borderColor={{ base: "gray.200", _dark: "gray.600" }}
              >
                <VStack gap={2} align="stretch">
                  <Text fontSize="xs" fontWeight="semibold" color={{ base: "gray.900", _dark: "white" }}>
                    What Auto-Detect will configure:
                  </Text>
                  <VStack gap={1} align="start" pl={2}>
                    <HStack gap={2}>
                      <CheckCircle size={14} color="var(--chakra-colors-green-600)" />
                      <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.300" }}>
                        Individuals Database connection
                      </Text>
                    </HStack>
                    <HStack gap={2}>
                      <CheckCircle size={14} color="var(--chakra-colors-green-600)" />
                      <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.300" }}>
                        Organisations Database connection
                      </Text>
                    </HStack>
                    <HStack gap={2}>
                      <CheckCircle size={14} color="var(--chakra-colors-green-600)" />
                      <Text fontSize="xs" color={{ base: "gray.600", _dark: "gray.300" }}>
                        Column relationships and mappings
                      </Text>
                    </HStack>
                  </VStack>
                </VStack>
              </Box>
            </VStack>

            {/* Footer Note */}
            <Text fontSize="xs" color={{ base: "gray.500", _dark: "gray.400" }} textAlign="center">
              Setup takes less than 30 seconds and can be reconfigured anytime
            </Text>
          </Card.Body>
        </Card.Root>

        {/* Settings Dialog for Auto-Detect */}
        <SettingsDialog
          isOpen={isSettingsDialogOpen}
          onClose={() => setIsSettingsDialogOpen(false)}
          currentSettings={settings}
          onSave={handleSettingsSave}
        />
      </Box>
    );
  }

  if (error && !rateLimited) {
    return (
      <Box p={8} textAlign="center">
        <Alert.Root variant="subtle" colorPalette="red">
          <Alert.Indicator />
          <Alert.Title>Error Loading Data</Alert.Title>
          <Alert.Description>{error.message}</Alert.Description>
        </Alert.Root>
        <Button mt={4} onClick={refetch} colorPalette="blue">
          <RefreshCw /> Try Again
        </Button>
      </Box>
    );
  }

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const goToDataMonth = () => {
    if (dateRange?.latest) {
      setCurrentDate(new Date(dateRange.latest.getFullYear(), dateRange.latest.getMonth(), 1));
    }
  };

  const monthYear = currentDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const totalInteractions = Object.values(interactionData.interactions || {}).reduce((sum, count) => sum + count, 0);
  const currentMonthInteractions = Object.entries(interactionData.interactions || {})
    .filter(([dateStr]) => {
      const date = new Date(dateStr);
      return date.getMonth() === currentDate.getMonth() &&
             date.getFullYear() === currentDate.getFullYear();
    })
    .reduce((sum, [, count]) => sum + count, 0);

  return (
    <Box p={{ base: 4, md: 6 }} bg={{ base: 'gray.50', _dark: 'gray.900' }} minH="100vh">
      <VStack gap={6} maxW="1200px" mx="auto">
        {/* Test Mode Warning */}
        {testModeActive && (
          <Alert.Root variant="subtle" colorPalette="orange" w="full">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>
                <HStack gap={2}>
                  <FlaskConical size={16} />
                  <Text>Test Mode Active</Text>
                </HStack>
              </Alert.Title>
              <Alert.Description>
                <VStack align="start" gap={1.5}>
                  <Text>
                    No API calls are being made. Calendar shows incremental test data (1-8, 0, repeat) for UI testing.
                  </Text>
                  <Text fontWeight="medium">
                    Disable test mode in Developer Tools → Settings to restore real data.
                  </Text>
                </VStack>
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}

        {/* Global Rate Limit Warning */}
        {rateLimited && !testModeActive && (
          <Alert.Root variant="subtle" colorPalette="red" w="full">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Service Temporarily Unavailable</Alert.Title>
              <Alert.Description>
                <VStack align="start" gap={1.5}>
                  <Text>
                    The application has exceeded its daily API usage limit and is currently unable to load data.
                  </Text>
                  <Text fontWeight="medium">
                    Please contact your system administrator for assistance. The service will automatically restore when the daily limit resets (typically at midnight UTC).
                  </Text>
                </VStack>
              </Alert.Description>
            </Alert.Content>
          </Alert.Root>
        )}

        {/* Header */}
        <VStack gap={3} w="full">
          <Box textAlign="center" w="full">
            <HStack justify="center" gap={2} mb={2}>
              <Heading textStyle="2xl" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                Interaction Dashboard
              </Heading>
              {testModeActive && (
                <Badge colorPalette="orange" variant="solid" size="sm">
                  <FlaskConical size={12} />
                  TEST
                </Badge>
              )}
            </HStack>
            <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textStyle="md">
              Track interactions and visualize your engagement performance
            </Text>
          </Box>
          
          {/* Action Buttons */}
          <HStack gap={2}>
            <Button
              variant="outline"
              colorPalette="blue"
              onClick={() => {
                // Clear cache and force complete refresh
                clearCache();
                refetch();
                setRefreshTrigger(prev => prev + 1);
              }}
              size="sm"
              disabled={loading}
              borderWidth="2px"
              color={{ base: "blue.600", _dark: "blue.300" }}
              borderColor={{ base: "blue.600", _dark: "blue.400" }}
              _hover={{ bg: { base: "blue.50", _dark: "rgba(29, 78, 216, 0.25)" } }}
            >
              <RefreshCw className={loading ? 'animate-spin' : ''} />
              Refresh Data
            </Button>
            <Button
              variant="outline"
              colorPalette="blue"
              onClick={handleSettingsOpen}
              size="sm"
              title="Configure board references"
              borderWidth="2px"
              color={{ base: "blue.600", _dark: "blue.300" }}
              borderColor={{ base: "blue.600", _dark: "blue.400" }}
              _hover={{ bg: { base: "blue.50", _dark: "rgba(29, 78, 216, 0.25)" } }}
            >
              <Settings size={16} />
              Settings
            </Button>
          </HStack>
        </VStack>

        {/* First Row - Add Interaction and Today's Interactions */}
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} w="full">
          <AddInteractionWidget
            boardId={context?.boardId}
            settings={settings}
            onInteractionAdded={() => {
              refetch();
              setRefreshTrigger(prev => prev + 1);
            }}
          />
          <TodaysInteractionsTable
            interactionData={interactionData}
            loading={loading}
            rateLimited={rateLimited}
            settings={settings}
          />
        </SimpleGrid>

        {/* Calendar with integrated controls */}
        <Box w="full">
          <CalendarView
            currentDate={currentDate}
            interactionData={interactionData}
            onDateClick={handleDateClick}
            target={target}
            rateLimited={rateLimited}
            loading={loading}
            onNavigateMonth={navigateMonth}
            onTargetChange={handleTargetChange}
          />
        </Box>

        {/* Second Row - Daily Rate and Category Breakdown */}
        <SimpleGrid columns={{ base: 1, md: 2 }} gap={6} w="full">
          <InteractionRateTracker
            interactionData={interactionData}
            currentDate={currentDate}
            loading={loading}
            target={target}
            rateLimited={rateLimited}
          />
          <CategoryBreakdownWidget
            interactionData={interactionData}
            currentDate={currentDate}
            loading={loading}
          />
        </SimpleGrid>

        {/* Interaction Details Dialog */}
        <InteractionDetailsDialog
          isOpen={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          selectedDate={selectedDate}
          boardId={context?.boardId}
        />

        {/* Target Setting Dialog */}
        <TargetSettingDialog
          isOpen={isTargetDialogOpen}
          onClose={() => setIsTargetDialogOpen(false)}
          currentTarget={target}
          onSave={handleTargetSave}
        />

        {/* Settings Dialog */}
        <SettingsDialog
          isOpen={isSettingsDialogOpen}
          onClose={() => setIsSettingsDialogOpen(false)}
          currentSettings={settings}
          onSave={handleSettingsSave}
        />
      </VStack>
    </Box>
  );
};

export default App;