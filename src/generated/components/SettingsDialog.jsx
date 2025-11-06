code.jsx
jsx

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
  Separator
} from '@chakra-ui/react';
import { Settings, Wrench, Wand2 } from 'lucide-react';
import DeveloperToolsDialog from './DeveloperToolsDialog';
import BoardRelationHelper from './BoardRelationHelper';
import AdvancedSettingsDialog from './AdvancedSettingsDialog';

const SettingsDialog = ({ isOpen, onClose, currentSettings, onSave }) => {
  const [isDevToolsOpen, setIsDevToolsOpen] = useState(false);
  const [isHelperOpen, setIsHelperOpen] = useState(false);
  const [isAdvancedOpen, setIsAdvancedOpen] = useState(false);

  return (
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
                  bg="blue.100"
                  p={2}
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Settings size={20} color="var(--chakra-colors-blue-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title color={{ base: 'gray.900', _dark: 'gray.100' }}>App Settings</Dialog.Title>
                  <Dialog.Description color={{ base: 'gray.600', _dark: 'gray.400' }}>
                    Configure board and column references
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body gap={6} overflowY="auto">
              <VStack gap={6} align="stretch">
                {/* Configuration Section */}
                <VStack gap={3} align="stretch">
                  {/* Auto-Configure */}
                  <Box
                    p={4}
                    bg={{ base: "purple.50", _dark: "purple.900" }}
                    borderRadius="lg"
                    border="1px solid"
                    borderColor={{ base: "purple.200", _dark: "purple.700" }}
                  >
                    <VStack gap={3} align="stretch">
                      <HStack gap={2}>
                        <Wand2 size={16} color="var(--chakra-colors-purple-600)" />
                        <Text fontSize="sm" fontWeight="semibold" color={{ base: "purple.800", _dark: "purple.200" }}>
                          Auto-Configure
                        </Text>
                      </HStack>
                      <Text fontSize="xs" color={{ base: "purple.700", _dark: "purple.300" }}>
                        Automatically detect all settings from your board structure.
                      </Text>
                      <Button
                        variant="solid"
                        colorPalette="purple"
                        size="sm"
                        onClick={() => {
                          setIsHelperOpen(true);
                          onClose();
                        }}
                      >
                        <Wand2 size={14} />
                        Run Auto-Detect
                      </Button>
                    </VStack>
                  </Box>

                  {/* Manual Configuration Button */}
                  <Button
                    variant="outline"
                    colorPalette="blue"
                    size="sm"
                    onClick={() => setIsAdvancedOpen(true)}
                    borderWidth="2px"
                  >
                    <Wrench size={14} />
                    Manual Configuration
                  </Button>
                </VStack>

                <Separator />

                {/* Other Tools Section */}
                <VStack gap={3} align="stretch">
                  <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>Other Tools</Heading>
                  
                  <Button
                    variant="outline"
                    colorPalette="blue"
                    size="sm"
                    onClick={() => setIsDevToolsOpen(true)}
                    borderWidth="2px"
                  >
                    <Wrench size={14} />
                    Developer Tools
                  </Button>
                </VStack>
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

      {/* Developer Tools Dialog */}
      <DeveloperToolsDialog
        isOpen={isDevToolsOpen}
        onClose={() => setIsDevToolsOpen(false)}
      />

      {/* Board Relation Helper Dialog */}
      <BoardRelationHelper
        isOpen={isHelperOpen}
        onClose={() => setIsHelperOpen(false)}
        currentSettings={currentSettings}
        onApplySettings={(suggestedSettings) => {
          // Auto-save immediately without requiring another save click
          onSave(suggestedSettings);
          setIsHelperOpen(false);
        }}
      />

      {/* Advanced Settings Dialog */}
      <AdvancedSettingsDialog
        isOpen={isAdvancedOpen}
        onClose={() => setIsAdvancedOpen(false)}
        currentSettings={currentSettings}
        onSave={onSave}
      />
    </Dialog.Root>
  );
};

export default SettingsDialog;