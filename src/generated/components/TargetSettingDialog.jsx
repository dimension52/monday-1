import React, { useState } from 'react';
import {
  Dialog,
  Portal,
  Button,
  CloseButton,
  Stack,
  Text,
  Field,
  Input,
  VStack,
  HStack,
  Box,
  Heading
} from '@chakra-ui/react';
import { Target, Settings } from 'lucide-react';

const TargetSettingDialog = ({ isOpen, onClose, currentTarget, onSave }) => {
  const [newTarget, setNewTarget] = useState(currentTarget.toString());
  const [error, setError] = useState('');

  const handleSave = () => {
    const targetNumber = parseInt(newTarget);
    
    if (isNaN(targetNumber) || targetNumber < 1 || targetNumber > 50) {
      setError('Please enter a valid target between 1 and 50');
      return;
    }
    
    onSave(targetNumber);
    setError('');
    onClose();
  };

  const handleClose = () => {
    setNewTarget(currentTarget.toString());
    setError('');
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && handleClose()}>
      <Portal>
        <Dialog.Backdrop bg={{ base: 'blackAlpha.600', _dark: 'blackAlpha.800' }} />
        <Dialog.Positioner>
          <Dialog.Content
            size="sm"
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
                  <Target size={20} color="var(--chakra-colors-blue-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title>Set Daily Target</Dialog.Title>
                  <Dialog.Description>
                    Configure your daily interaction goal
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body gap={4}>
              <VStack gap={4} align="stretch">
                <Field.Root invalid={!!error}>
                  <Field.Label>Daily Interaction Target</Field.Label>
                  <Input
                    type="number"
                    value={newTarget}
                    onChange={(e) => {
                      setNewTarget(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter target (1-50)"
                    min="1"
                    max="50"
                    autoFocus
                    css={{
                      '&::-webkit-outer-spin-button, &::-webkit-inner-spin-button': {
                        '-webkit-appearance': 'none',
                        margin: 0,
                      },
                      '&[type=number]': {
                        '-moz-appearance': 'textfield',
                      },
                    }}
                  />
                  <Field.HelperText color={{ base: 'gray.600', _dark: 'gray.400' }}>
                    Set a realistic daily goal for your interactions
                  </Field.HelperText>
                  {error && (
                    <Field.ErrorText>{error}</Field.ErrorText>
                  )}
                </Field.Root>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <Dialog.ActionTrigger asChild>
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
              </Dialog.ActionTrigger>
              <Button colorPalette="blue" onClick={handleSave}>
                <Settings size={16} />
                Set Target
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

export default TargetSettingDialog;