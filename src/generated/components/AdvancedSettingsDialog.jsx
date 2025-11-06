code.jsx
jsx

import React from 'react';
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
  Heading,
  Separator
} from '@chakra-ui/react';
import { Settings, Database } from 'lucide-react';

const AdvancedSettingsDialog = ({ isOpen, onClose, currentSettings, onSave }) => {
  const [individualsBoardId, setIndividualsBoardId] = React.useState('');
  const [organisationsBoardId, setOrganisationsBoardId] = React.useState('');
  const [lastContactedColumnId, setLastContactedColumnId] = React.useState('');
  const [individualToOrganisationColumnId, setIndividualToOrganisationColumnId] = React.useState('');
  const [interactionToIndividualColumnId, setInteractionToIndividualColumnId] = React.useState('');
  const [interactionToOrganisationColumnId, setInteractionToOrganisationColumnId] = React.useState('');
  const [errors, setErrors] = React.useState({});

  React.useEffect(() => {
    if (isOpen && currentSettings) {
      setIndividualsBoardId(currentSettings.individualsBoardId || '');
      setOrganisationsBoardId(currentSettings.organisationsBoardId || '');
      setLastContactedColumnId(currentSettings.lastContactedColumnId || '');
      setIndividualToOrganisationColumnId(currentSettings.individualToOrganisationColumnId || '');
      setInteractionToIndividualColumnId(currentSettings.interactionToIndividualColumnId || '');
      setInteractionToOrganisationColumnId(currentSettings.interactionToOrganisationColumnId || '');
      setErrors({});
    }
  }, [isOpen, currentSettings]);

  const validateBoardId = (id, fieldName) => {
    if (!id || id.trim() === '') {
      return `${fieldName} is required`;
    }
    if (!/^\d+$/.test(id.trim())) {
      return `${fieldName} must be a valid board ID (numbers only)`;
    }
    return null;
  };

  const validateColumnId = (id, fieldName) => {
    if (!id || id.trim() === '') {
      return `${fieldName} is required`;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(id.trim())) {
      return `${fieldName} must be a valid column ID (letters, numbers, underscores only)`;
    }
    return null;
  };

  const handleSave = () => {
    const newErrors = {};
    
    const individualsError = validateBoardId(individualsBoardId, 'Individuals Board ID');
    const organisationsError = validateBoardId(organisationsBoardId, 'Organisations Board ID');
    const lastContactedError = validateColumnId(lastContactedColumnId, 'Last Contacted Column ID');
    const individualToOrganisationError = validateColumnId(individualToOrganisationColumnId, 'Individual→Organisation Column ID');
    const interactionToIndividualError = validateColumnId(interactionToIndividualColumnId, 'Interaction→Individual Column ID');
    const interactionToOrganisationError = validateColumnId(interactionToOrganisationColumnId, 'Interaction→Organisation Column ID');
    
    if (individualsError) newErrors.individuals = individualsError;
    if (organisationsError) newErrors.organisations = organisationsError;
    if (lastContactedError) newErrors.lastContacted = lastContactedError;
    if (individualToOrganisationError) newErrors.individualToOrganisation = individualToOrganisationError;
    if (interactionToIndividualError) newErrors.interactionToIndividual = interactionToIndividualError;
    if (interactionToOrganisationError) newErrors.interactionToOrganisation = interactionToOrganisationError;
    
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    onSave({
      individualsBoardId: individualsBoardId.trim(),
      organisationsBoardId: organisationsBoardId.trim(),
      lastContactedColumnId: lastContactedColumnId.trim(),
      individualToOrganisationColumnId: individualToOrganisationColumnId.trim(),
      interactionToIndividualColumnId: interactionToIndividualColumnId.trim(),
      interactionToOrganisationColumnId: interactionToOrganisationColumnId.trim()
    });
    
    setErrors({});
    onClose();
  };

  const handleClose = () => {
    setIndividualsBoardId(currentSettings?.individualsBoardId || '');
    setOrganisationsBoardId(currentSettings?.organisationsBoardId || '');
    setLastContactedColumnId(currentSettings?.lastContactedColumnId || '');
    setIndividualToOrganisationColumnId(currentSettings?.individualToOrganisationColumnId || '');
    setInteractionToIndividualColumnId(currentSettings?.interactionToIndividualColumnId || '');
    setInteractionToOrganisationColumnId(currentSettings?.interactionToOrganisationColumnId || '');
    setErrors({});
    onClose();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && handleClose()}>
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
                  bg="gray.100"
                  p={2}
                  borderRadius="full"
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                >
                  <Settings size={20} color="var(--chakra-colors-gray-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title color={{ base: 'gray.900', _dark: 'gray.100' }}>Advanced Settings</Dialog.Title>
                  <Dialog.Description color={{ base: 'gray.600', _dark: 'gray.400' }}>
                    Manual configuration of board and column IDs
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body gap={6} overflowY="auto">
              <VStack gap={6} align="stretch">
                {/* GROUP 1: Board IDs */}
                <VStack gap={4} align="stretch">
                  <HStack gap={2}>
                    <Database size={16} color="var(--chakra-colors-gray-600)" />
                    <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>Database Boards</Heading>
                  </HStack>

                  <Field.Root invalid={!!errors.individuals}>
                    <Field.Label>Individuals Board ID</Field.Label>
                    <Input
                      type="text"
                      value={individualsBoardId}
                      onChange={(e) => {
                        setIndividualsBoardId(e.target.value);
                        if (errors.individuals) {
                          setErrors({ ...errors, individuals: null });
                        }
                      }}
                      placeholder="e.g., 4354627046"
                    />
                    {errors.individuals && (
                      <Field.ErrorText>{errors.individuals}</Field.ErrorText>
                    )}
                  </Field.Root>

                  <Field.Root invalid={!!errors.organisations}>
                    <Field.Label>Organisations Board ID</Field.Label>
                    <Input
                      type="text"
                      value={organisationsBoardId}
                      onChange={(e) => {
                        setOrganisationsBoardId(e.target.value);
                        if (errors.organisations) {
                          setErrors({ ...errors, organisations: null });
                        }
                      }}
                      placeholder="e.g., 4354626759"
                    />
                    {errors.organisations && (
                      <Field.ErrorText>{errors.organisations}</Field.ErrorText>
                    )}
                  </Field.Root>
                </VStack>

                <Separator />

                {/* GROUP 2: Individuals Database Columns */}
                <VStack gap={4} align="stretch">
                  <HStack gap={2}>
                    <Database size={16} color="var(--chakra-colors-gray-600)" />
                    <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>Individuals Database Columns</Heading>
                  </HStack>

                  <Field.Root invalid={!!errors.lastContacted}>
                    <Field.Label>Last Contacted Column ID</Field.Label>
                    <Input
                      type="text"
                      value={lastContactedColumnId}
                      onChange={(e) => {
                        setLastContactedColumnId(e.target.value);
                        if (errors.lastContacted) {
                          setErrors({ ...errors, lastContacted: null });
                        }
                      }}
                      placeholder="e.g., date or date4"
                    />
                    {errors.lastContacted && (
                      <Field.ErrorText>{errors.lastContacted}</Field.ErrorText>
                    )}
                  </Field.Root>

                  <Field.Root invalid={!!errors.individualToOrganisation}>
                    <Field.Label>Individual → Organisation Column ID</Field.Label>
                    <Input
                      type="text"
                      value={individualToOrganisationColumnId}
                      onChange={(e) => {
                        setIndividualToOrganisationColumnId(e.target.value);
                        if (errors.individualToOrganisation) {
                          setErrors({ ...errors, individualToOrganisation: null });
                        }
                      }}
                      placeholder="e.g., board_relation"
                    />
                    {errors.individualToOrganisation && (
                      <Field.ErrorText>{errors.individualToOrganisation}</Field.ErrorText>
                    )}
                  </Field.Root>
                </VStack>

                <Separator />

                {/* GROUP 3: Interactions Board Columns */}
                <VStack gap={4} align="stretch">
                  <HStack gap={2}>
                    <Database size={16} color="var(--chakra-colors-gray-600)" />
                    <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>Interactions Board Columns</Heading>
                  </HStack>

                  <Field.Root invalid={!!errors.interactionToIndividual}>
                    <Field.Label>Interaction → Individual Column ID</Field.Label>
                    <Input
                      type="text"
                      value={interactionToIndividualColumnId}
                      onChange={(e) => {
                        setInteractionToIndividualColumnId(e.target.value);
                        if (errors.interactionToIndividual) {
                          setErrors({ ...errors, interactionToIndividual: null });
                        }
                      }}
                      placeholder="e.g., board_relation_mkv2khvq"
                    />
                    {errors.interactionToIndividual && (
                      <Field.ErrorText>{errors.interactionToIndividual}</Field.ErrorText>
                    )}
                  </Field.Root>

                  <Field.Root invalid={!!errors.interactionToOrganisation}>
                    <Field.Label>Interaction → Organisation Column ID</Field.Label>
                    <Input
                      type="text"
                      value={interactionToOrganisationColumnId}
                      onChange={(e) => {
                        setInteractionToOrganisationColumnId(e.target.value);
                        if (errors.interactionToOrganisation) {
                          setErrors({ ...errors, interactionToOrganisation: null });
                        }
                      }}
                      placeholder="e.g., board_relation_mkwcc3av"
                    />
                    {errors.interactionToOrganisation && (
                      <Field.ErrorText>{errors.interactionToOrganisation}</Field.ErrorText>
                    )}
                  </Field.Root>
                </VStack>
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
                Save Settings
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

export default AdvancedSettingsDialog;