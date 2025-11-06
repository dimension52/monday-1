import React, { useState, useEffect } from 'react';
import {
  Dialog,
  Portal,
  Button,
  CloseButton,
  Stack,
  Text,
  VStack,
  HStack,
  Box,
  Heading,
  Separator,
  Switch
} from '@chakra-ui/react';
import { Wrench, Bug, FlaskConical } from 'lucide-react';
import DebugDialog from './DebugDialog';
import { isTestModeEnabled, setTestMode } from '../utils/testModeUtils';

const DeveloperToolsDialog = ({ isOpen, onClose }) => {
  const [isDebugOpen, setIsDebugOpen] = useState(false);
  const [testModeActive, setTestModeActive] = useState(false);

  // Load test mode state when dialog opens
  useEffect(() => {
    if (isOpen) {
      setTestModeActive(isTestModeEnabled());
    }
  }, [isOpen]);

  const handleTestModeToggle = (checked) => {
    setTestMode(checked);
    setTestModeActive(checked);
    
    // Force immediate reload to apply test mode changes
    // Small delay ensures localStorage is written before reload
    setTimeout(() => {
      window.location.reload();
    }, 50);
  };

  return (
    <>
      <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && onClose()}>
        <Portal>
          <Dialog.Backdrop bg={{ base: 'blackAlpha.600', _dark: 'blackAlpha.800' }} />
          <Dialog.Positioner>
            <Dialog.Content
              size="md"
              maxH="90vh"
              bg={{ base: 'white', _dark: 'gray.800' }}
              borderWidth="1px"
              borderColor={{ base: 'gray.200', _dark: 'gray.700' }}
            >
              <Dialog.Header>
                <HStack gap={3}>
                  <Box
                    bg="purple.100"
                    p={2}
                    borderRadius="full"
                    display="flex"
                    alignItems="center"
                    justifyContent="center"
                  >
                    <Wrench size={20} color="var(--chakra-colors-purple-600)" />
                  </Box>
                  <Stack gap={1}>
                    <Dialog.Title color={{ base: 'gray.900', _dark: 'gray.100' }}>Developer Tools</Dialog.Title>
                    <Dialog.Description color={{ base: 'gray.600', _dark: 'gray.400' }}>
                      Advanced settings and debugging tools
                    </Dialog.Description>
                  </Stack>
                </HStack>
              </Dialog.Header>

              <Dialog.Body gap={6} overflowY="auto">
                <VStack gap={6} align="stretch">
                  {/* Test Mode */}
                  <Box
                    p={4}
                    bg={testModeActive ? { base: "orange.50", _dark: "orange.900" } : { base: "blue.50", _dark: "blue.900" }}
                    borderRadius="lg"
                    border="1px solid"
                    borderColor={testModeActive ? { base: "orange.200", _dark: "orange.700" } : { base: "blue.200", _dark: "blue.700" }}
                  >
                    <VStack gap={3} align="stretch">
                      <HStack justify="space-between">
                        <HStack gap={2}>
                          <FlaskConical size={16} color={testModeActive ? "var(--chakra-colors-orange-600)" : "var(--chakra-colors-blue-600)"} />
                          <Text fontSize="sm" fontWeight="semibold" color={testModeActive ? { base: "orange.800", _dark: "orange.200" } : { base: "blue.800", _dark: "blue.200" }}>
                            Test Mode
                          </Text>
                        </HStack>
                        <Switch.Root
                          checked={testModeActive}
                          onCheckedChange={({ checked }) => handleTestModeToggle(checked)}
                          colorPalette={testModeActive ? "orange" : "blue"}
                          size="lg"
                        >
                          <Switch.HiddenInput />
                          <Switch.Control
                            bg={testModeActive ? undefined : { base: 'gray.300', _dark: 'gray.600' }}
                            borderWidth="2px"
                            borderColor={testModeActive ? undefined : { base: 'gray.400', _dark: 'gray.500' }}
                          >
                            <Switch.Thumb />
                          </Switch.Control>
                        </Switch.Root>
                      </HStack>
                      <Text fontSize="xs" color={testModeActive ? { base: "orange.700", _dark: "orange.300" } : { base: "blue.700", _dark: "blue.300" }}>
                        {testModeActive
                          ? "⚠️ Test mode is ACTIVE - No API calls will be made. Using placeholder data."
                          : "Prevents all API calls and loads test data with incremental pattern (1-8, 0, repeat) for UI testing."
                        }
                      </Text>
                      {testModeActive && (
                        <Box p={2} bg={{ base: "orange.100", _dark: "orange.800" }} borderRadius="md">
                          <Text fontSize="xs" color={{ base: "orange.800", _dark: "orange.200" }} fontWeight="medium">
                            📊 Calendar shows: Day 1=1 interaction, Day 2=2, ..., Day 8=8, Day 9=0, then repeats
                          </Text>
                        </Box>
                      )}
                    </VStack>
                  </Box>

                  <Separator />

                  {/* API Tracker */}
                  <Box
                    p={4}
                    bg={{ base: "purple.50", _dark: "purple.900" }}
                    borderRadius="lg"
                    border="1px solid"
                    borderColor={{ base: "purple.200", _dark: "purple.700" }}
                  >
                    <VStack gap={3} align="stretch">
                      <HStack gap={2}>
                        <Bug size={16} color="var(--chakra-colors-fg-muted)" />
                        <Text fontSize="sm" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                          API Call Tracker
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color={{ base: "purple.700", _dark: "purple.300" }}>
                        Monitor API usage, debug rate limits, and track performance
                      </Text>
                      <Button
                        variant="outline"
                        colorPalette="gray"
                        size="sm"
                        onClick={() => setIsDebugOpen(true)}
                      >
                        <Bug size={14} />
                        Open API Tracker
                      </Button>
                    </VStack>
                  </Box>
                </VStack>
              </Dialog.Body>

              <Dialog.Footer>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </Dialog.ActionTrigger>
              </Dialog.Footer>

              <Dialog.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Dialog.CloseTrigger>
            </Dialog.Content>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>

      {/* API Tracker Dialog */}
      <DebugDialog
        isOpen={isDebugOpen}
        onClose={() => setIsDebugOpen(false)}
      />
    </>
  );
};

export default DeveloperToolsDialog;