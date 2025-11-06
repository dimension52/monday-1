code.jsx
jsx

import React, { useState } from 'react';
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
  Badge,
  Spinner,
  Alert,
  Card,
  Separator
} from '@chakra-ui/react';
import { Wand2, CheckCircle, AlertCircle, Database, Calendar } from 'lucide-react';
import { getBoardDetails } from '../../api';
import { useMondayContext } from '../../context/MondayContextProvider';

const BoardRelationHelper = ({ isOpen, onClose, currentSettings, onApplySettings }) => {
  const { context } = useMondayContext();
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const analyzeAllBoards = async () => {
    if (!context?.boardId) {
      setError('No board context available');
      return;
    }

    setAnalyzing(true);
    setError(null);
    setAnalysis(null);
    setCurrentStep(0);

    const results = {
      suggestions: {},
      successes: [],
      warnings: [],
      detectedBoardIds: null,
      boardRelationColumns: null,
      individualsBoardAnalysis: null,
      interactionsBoardAnalysis: null
    };

    try {
      // STEP 0: Verify Interactions board columns
      setCurrentStep(0);
      let boardRelationColumns = [];

      try {
        const interactionsResponse = await getBoardDetails(context.boardId);
        const interactionsBoard = interactionsResponse?.boards?.[0];

        if (interactionsBoard) {
          results.interactionsBoardAnalysis = {
            name: interactionsBoard.name,
            id: interactionsBoard.id,
            columns: interactionsBoard.columns
          };

          boardRelationColumns = interactionsBoard.columns.filter(col => col.type === 'board_relation');

          if (boardRelationColumns.length < 2) {
            throw new Error(
              `Expected to find at least 2 board relation columns on Interactions board, but found ${boardRelationColumns.length}. ` +
              `Please ensure your Interactions board has relations to both Individuals and Organisations databases.`
            );
          }

          results.boardRelationColumns = boardRelationColumns;
        }
      } catch (err) {
        console.error('Error verifying Interactions board columns:', err);
        setError(err.message || 'Failed to verify Interactions board structure');
        setAnalyzing(false);
        return;
      }

      // STEP 1: Extract board IDs from verified columns
      setCurrentStep(1);
      let individualsBoardId = currentSettings?.individualsBoardId;
      let organisationsBoardId = currentSettings?.organisationsBoardId;

      try {
        const extractedBoards = [];

        boardRelationColumns.forEach(col => {
          try {
            if (col.settings_str) {
              const settings = JSON.parse(col.settings_str);
              const targetBoardIds = settings.boardIds || [];

              if (targetBoardIds.length > 0) {
                extractedBoards.push({
                  columnId: col.id,
                  columnTitle: col.title,
                  targetBoardId: String(targetBoardIds[0])
                });
              }
            }
          } catch (e) {
            console.warn('Failed to parse board relation settings:', e);
          }
        });

        const individualsPatterns = ['individual', 'contact', 'person', 'people'];
        const organisationsPatterns = ['organisation', 'organization', 'company', 'org'];

        const individualsBoard = extractedBoards.find(board =>
          individualsPatterns.some(pattern =>
            board.columnTitle.toLowerCase().includes(pattern)
          )
        );

        const organisationsBoard = extractedBoards.find(board =>
          organisationsPatterns.some(pattern =>
            board.columnTitle.toLowerCase().includes(pattern)
          )
        );

        if (individualsBoard && organisationsBoard) {
          individualsBoardId = individualsBoard.targetBoardId;
          organisationsBoardId = organisationsBoard.targetBoardId;

          results.suggestions.interactionToIndividualColumnId = individualsBoard.columnId;
          results.suggestions.interactionToOrganisationColumnId = organisationsBoard.columnId;
          results.suggestions.individualsBoardId = individualsBoardId;
          results.suggestions.organisationsBoardId = organisationsBoardId;

          results.detectedBoardIds = {
            individuals: {
              boardId: individualsBoardId,
              columnTitle: individualsBoard.columnTitle,
              columnId: individualsBoard.columnId
            },
            organisations: {
              boardId: organisationsBoardId,
              columnTitle: organisationsBoard.columnTitle,
              columnId: organisationsBoard.columnId
            }
          };

          results.successes.push({
            type: 'Board IDs Auto-Detected',
            column: 'Analysis',
            columnId: 'N/A',
            board: results.interactionsBoardAnalysis.name,
            details: `Found Individuals: ${individualsBoardId}, Organisations: ${organisationsBoardId}`
          });
        } else if (extractedBoards.length === 2) {
          individualsBoardId = extractedBoards[0].targetBoardId;
          organisationsBoardId = extractedBoards[1].targetBoardId;

          results.suggestions.interactionToIndividualColumnId = extractedBoards[0].columnId;
          results.suggestions.interactionToOrganisationColumnId = extractedBoards[1].columnId;
          results.suggestions.individualsBoardId = individualsBoardId;
          results.suggestions.organisationsBoardId = organisationsBoardId;

          results.detectedBoardIds = {
            individuals: {
              boardId: individualsBoardId,
              columnTitle: extractedBoards[0].columnTitle,
              columnId: extractedBoards[0].columnId
            },
            organisations: {
              boardId: organisationsBoardId,
              columnTitle: extractedBoards[1].columnTitle,
              columnId: extractedBoards[1].columnId
            }
          };

          results.warnings.push(
            `Could not determine which board relation is Individuals vs Organisations. ` +
            `Assuming "${extractedBoards[0].columnTitle}" → Individuals and "${extractedBoards[1].columnTitle}" → Organisations.`
          );
        } else {
          throw new Error(`Expected 2 board relations but found ${extractedBoards.length}`);
        }
      } catch (err) {
        console.error('Error extracting board IDs:', err);
        setError(err.message || 'Failed to extract board IDs');
        setAnalyzing(false);
        return;
      }

      // STEP 2: Analyze Individuals Database
      setCurrentStep(2);
      try {
        const individualsResponse = await getBoardDetails(individualsBoardId);
        const individualsBoard = individualsResponse?.boards?.[0];

        if (individualsBoard) {
          results.individualsBoardAnalysis = {
            name: individualsBoard.name,
            id: individualsBoard.id,
            columns: individualsBoard.columns
          };

          const dateColumns = individualsBoard.columns.filter(col => col.type === 'date');
          const lastContactedColumn = dateColumns.find(col =>
            col.title.toLowerCase().includes('last contact')
          ) || dateColumns[0];

          if (lastContactedColumn) {
            results.suggestions.lastContactedColumnId = lastContactedColumn.id;
            results.successes.push({
              type: 'Last Contacted Column',
              column: lastContactedColumn.title,
              columnId: lastContactedColumn.id,
              board: individualsBoard.name
            });
          } else {
            results.warnings.push('No date column found in Individuals Database');
          }

          const boardRelations = individualsBoard.columns.filter(col => col.type === 'board_relation');
          const orgRelationColumn = boardRelations.find(col => {
            try {
              if (col.settings_str) {
                const settings = JSON.parse(col.settings_str);
                const targetBoardIds = settings.boardIds || [];
                return targetBoardIds.some(id => String(id) === String(organisationsBoardId));
              }
            } catch (e) {
              console.warn('Failed to parse settings:', e);
            }
            return false;
          });

          if (orgRelationColumn) {
            results.suggestions.individualToOrganisationColumnId = orgRelationColumn.id;
            results.successes.push({
              type: 'Individual → Organisation Relation',
              column: orgRelationColumn.title,
              columnId: orgRelationColumn.id,
              board: individualsBoard.name,
              targetBoard: organisationsBoardId
            });
          } else {
            results.warnings.push('No organisation relation found in Individuals Database');
          }
        }
      } catch (err) {
        console.error('Error analyzing Individuals board:', err);
        results.warnings.push(`Failed to analyze Individuals Database: ${err.message}`);
      }

      setCurrentStep(3);
      setAnalysis(results);

    } catch (err) {
      console.error('Error in analysis:', err);
      setError(err.message || 'Failed to analyze boards');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApply = () => {
    if (!analysis?.suggestions) return;

    const updatedSettings = {
      ...currentSettings,
      ...analysis.suggestions
    };

    onApplySettings(updatedSettings);
    onClose();
  };

  React.useEffect(() => {
    if (isOpen) {
      analyzeAllBoards();
    }
  }, [isOpen]);

  return (
    <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && onClose()}>
      <Portal>
        <Dialog.Backdrop bg={{ base: 'blackAlpha.600', _dark: 'blackAlpha.800' }} />
        <Dialog.Positioner>
          <Dialog.Content
            size="lg"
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
                  <Wand2 size={20} color="var(--chakra-colors-purple-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title color={{ base: 'gray.900', _dark: 'gray.100' }}>Settings Auto-Detect</Dialog.Title>
                  <Dialog.Description color={{ base: 'gray.600', _dark: 'gray.400' }}>
                    Automatically discover and configure ALL settings
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body gap={6} overflowY="auto">
              <VStack gap={6} align="stretch">
                {/* Progress Steps */}
                {analyzing && (
                  <HStack gap={2} justify="center" wrap="wrap">
                    <Badge
                      colorPalette={currentStep >= 0 ? "purple" : "gray"}
                      variant={currentStep >= 0 ? "solid" : "outline"}
                      size="sm"
                    >
                      1. Verify Columns
                    </Badge>
                    <Text color="fg.muted">→</Text>
                    <Badge
                      colorPalette={currentStep >= 1 ? "purple" : "gray"}
                      variant={currentStep >= 1 ? "solid" : "outline"}
                      size="sm"
                    >
                      2. Extract Board IDs
                    </Badge>
                    <Text color="fg.muted">→</Text>
                    <Badge
                      colorPalette={currentStep >= 2 ? "purple" : "gray"}
                      variant={currentStep >= 2 ? "solid" : "outline"}
                      size="sm"
                    >
                      3. Individuals DB
                    </Badge>
                  </HStack>
                )}

                {/* Loading State */}
                {analyzing && (
                  <VStack gap={3} py={8}>
                    <Spinner size="lg" colorPalette="purple" />
                    <Text color={{ base: 'gray.600', _dark: 'gray.400' }}>
                      {currentStep === 0 && 'Verifying board relation columns...'}
                      {currentStep === 1 && 'Extracting board IDs...'}
                      {currentStep === 2 && 'Analyzing Individuals Database...'}
                      {currentStep === 3 && 'Analysis complete!'}
                    </Text>
                  </VStack>
                )}

                {/* Error State */}
                {error && !analyzing && (
                  <Alert.Root variant="subtle" colorPalette="red">
                    <Alert.Indicator />
                    <Alert.Title>Analysis Failed</Alert.Title>
                    <Alert.Description>{error}</Alert.Description>
                  </Alert.Root>
                )}

                {/* Analysis Results */}
                {analysis && !analyzing && (
                  <VStack gap={4} align="stretch">
                    {/* Success Summary */}
                    {analysis.successes.length > 0 && (
                      <Box
                        p={4}
                        bg={{ base: "green.50", _dark: "green.900" }}
                        borderRadius="lg"
                        border="1px solid"
                        borderColor={{ base: "green.200", _dark: "green.700" }}
                      >
                        <HStack gap={2} mb={3}>
                          <CheckCircle size={16} color="var(--chakra-colors-green-600)" />
                          <Heading size="sm" color={{ base: "green.700", _dark: "green.200" }}>
                            ✓ Configuration Complete
                          </Heading>
                        </HStack>
                        <Text fontSize="xs" color={{ base: "green.700", _dark: "green.300" }}>
                          Found {Object.keys(analysis.suggestions).length} setting{Object.keys(analysis.suggestions).length !== 1 ? 's' : ''} - click "Apply Settings" to save and activate immediately (no refresh needed).
                        </Text>
                      </Box>
                    )}

                    {/* Step 1: Detected Board Relation Columns */}
                    {analysis.detectedBoardIds && (
                      <>
                        <Separator />
                        <VStack gap={3} align="stretch">
                          <HStack gap={2}>
                            <CheckCircle size={16} color="var(--chakra-colors-green-600)" />
                            <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                              Detected Board Relation Column IDs
                            </Heading>
                          </HStack>
                          <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }} pl={6}>
                            Found 2 board relation columns in {analysis.interactionsBoardAnalysis?.name}
                          </Text>

                          {/* Box 1: Link to Individuals Database */}
                          <Card.Root variant="outline" borderColor="green.300">
                            <Card.Body>
                              <VStack gap={3} align="start">
                                <HStack justify="space-between" w="full">
                                  <Text fontSize="sm" fontWeight="semibold">Link to Individuals Database</Text>
                                  <Badge colorPalette="green" variant="solid" size="sm">Found</Badge>
                                </HStack>
                                <VStack gap={1} align="start" w="full" pl={4}>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>Column:</Text>
                                    <Text fontSize="xs" fontWeight="medium">{analysis.detectedBoardIds.individuals.columnTitle}</Text>
                                  </HStack>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>Column ID:</Text>
                                    <Text fontSize="xs" fontFamily="mono" bg="bg.muted" px={2} py={1} borderRadius="sm">
                                      {analysis.detectedBoardIds.individuals.columnId}
                                    </Text>
                                  </HStack>
                                </VStack>
                              </VStack>
                            </Card.Body>
                          </Card.Root>

                          {/* Box 2: Link to Organisations Database */}
                          <Card.Root variant="outline" borderColor="green.300">
                            <Card.Body>
                              <VStack gap={3} align="start">
                                <HStack justify="space-between" w="full">
                                  <Text fontSize="sm" fontWeight="semibold">Link to Organisations Database</Text>
                                  <Badge colorPalette="green" variant="solid" size="sm">Found</Badge>
                                </HStack>
                                <VStack gap={1} align="start" w="full" pl={4}>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color="fg.muted">Column:</Text>
                                    <Text fontSize="xs" fontWeight="medium">{analysis.detectedBoardIds.organisations.columnTitle}</Text>
                                  </HStack>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color="fg.muted">Column ID:</Text>
                                    <Text fontSize="xs" fontFamily="mono" bg="bg.muted" px={2} py={1} borderRadius="sm">
                                      {analysis.detectedBoardIds.organisations.columnId}
                                    </Text>
                                  </HStack>
                                </VStack>
                              </VStack>
                            </Card.Body>
                          </Card.Root>
                        </VStack>
                      </>
                    )}

                    {/* Step 2: Detected Board IDs */}
                    {analysis.detectedBoardIds && (
                      <>
                        <Separator />
                        <VStack gap={3} align="stretch">
                          <HStack gap={2}>
                            <Database size={16} color="var(--chakra-colors-green-600)" />
                            <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                              Detected Board IDs
                            </Heading>
                          </HStack>

                          <Card.Root variant="outline" borderColor="green.300">
                            <Card.Body>
                              <VStack gap={3} align="start">
                                <HStack justify="space-between" w="full">
                                  <Text fontSize="sm" fontWeight="semibold">Individuals Database</Text>
                                  <Badge colorPalette="green" variant="solid" size="sm">Found</Badge>
                                </HStack>
                                <VStack gap={1} align="start" w="full" pl={4}>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>Board ID:</Text>
                                    <Text fontSize="xs" fontFamily="mono" bg="bg.muted" px={2} py={1} borderRadius="sm">
                                      {analysis.detectedBoardIds.individuals.boardId}
                                    </Text>
                                  </HStack>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>Detected from column:</Text>
                                    <Text fontSize="xs">{analysis.detectedBoardIds.individuals.columnTitle}</Text>
                                  </HStack>
                                </VStack>
                              </VStack>
                            </Card.Body>
                          </Card.Root>

                          <Card.Root variant="outline" borderColor="green.300">
                            <Card.Body>
                              <VStack gap={3} align="start">
                                <HStack justify="space-between" w="full">
                                  <Text fontSize="sm" fontWeight="semibold">Organisations Database</Text>
                                  <Badge colorPalette="green" variant="solid" size="sm">Found</Badge>
                                </HStack>
                                <VStack gap={1} align="start" w="full" pl={4}>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color="fg.muted">Board ID:</Text>
                                    <Text fontSize="xs" fontFamily="mono" bg="bg.muted" px={2} py={1} borderRadius="sm">
                                      {analysis.detectedBoardIds.organisations.boardId}
                                    </Text>
                                  </HStack>
                                  <HStack gap={2}>
                                    <Text fontSize="xs" color="fg.muted">Detected from column:</Text>
                                    <Text fontSize="xs">{analysis.detectedBoardIds.organisations.columnTitle}</Text>
                                  </HStack>
                                </VStack>
                              </VStack>
                            </Card.Body>
                          </Card.Root>
                        </VStack>
                      </>
                    )}

                    <Separator />

                    {/* Step 3: Individuals Database Column IDs */}
                    {analysis.individualsBoardAnalysis && (
                      <VStack gap={3} align="stretch">
                        <HStack gap={2}>
                          <Calendar size={16} color="var(--chakra-colors-green-600)" />
                          <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                            Individuals Database Column IDs
                          </Heading>
                        </HStack>
                        <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }} pl={6}>
                          From board: {analysis.individualsBoardAnalysis.name}
                        </Text>

                        <VStack gap={3} align="stretch">
                          {analysis.successes
                            .filter(s => s.board === analysis.individualsBoardAnalysis.name)
                            .map((success, index) => (
                              <Card.Root key={index} variant="outline" borderColor="green.300">
                                <Card.Body>
                                  <VStack gap={2} align="start">
                                    <HStack justify="space-between" w="full">
                                      <HStack gap={2}>
                                        {success.type.includes('Last Contacted') ? (
                                          <Calendar size={14} color="var(--chakra-colors-green-600)" />
                                        ) : (
                                          <Database size={14} color="var(--chakra-colors-green-600)" />
                                        )}
                                        <Text fontSize="sm" fontWeight="semibold" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                                          {success.type}
                                        </Text>
                                      </HStack>
                                      <Badge colorPalette="green" variant="solid" size="sm">
                                        Found
                                      </Badge>
                                    </HStack>
                                    <VStack gap={1} align="start" w="full" pl={6}>
                                      <HStack gap={2}>
                                        <Text fontSize="xs" color="fg.muted">Column:</Text>
                                        <Text fontSize="xs" fontWeight="medium">{success.column}</Text>
                                      </HStack>
                                      <HStack gap={2}>
                                        <Text fontSize="xs" color="fg.muted">Column ID:</Text>
                                        <Text fontSize="xs" fontFamily="mono" bg="bg.muted" px={2} py={1} borderRadius="sm">
                                          {success.columnId}
                                        </Text>
                                      </HStack>
                                      {success.targetBoard && (
                                        <HStack gap={2}>
                                          <Text fontSize="xs" color="fg.muted">Links to:</Text>
                                          <Text fontSize="xs" fontFamily="mono">{success.targetBoard}</Text>
                                        </HStack>
                                      )}
                                    </VStack>
                                  </VStack>
                                </Card.Body>
                              </Card.Root>
                            ))}
                        </VStack>
                      </VStack>
                    )}

                    {/* Warnings */}
                    {analysis.warnings.length > 0 && (
                      <VStack gap={3} align="stretch">
                        <HStack gap={2}>
                          <AlertCircle size={16} color="var(--chakra-colors-orange-600)" />
                          <Heading size="sm" color={{ base: "orange.700", _dark: "orange.200" }}>
                            Warnings ({analysis.warnings.length})
                          </Heading>
                        </HStack>

                        {analysis.warnings.map((warning, index) => (
                          <Alert.Root key={index} variant="subtle" colorPalette="orange">
                            <Alert.Indicator />
                            <Alert.Description fontSize="sm">{warning}</Alert.Description>
                          </Alert.Root>
                        ))}
                      </VStack>
                    )}
                  </VStack>
                )}
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap={2} w="full" justify="space-between">
                <Button
                  variant="outline"
                  colorPalette="gray"
                  size="sm"
                  onClick={analyzeAllBoards}
                  disabled={analyzing}
                >
                  Re-analyze Boards
                </Button>
                <HStack gap={2}>
                  <Dialog.ActionTrigger asChild>
                    <Button variant="outline" onClick={onClose}>
                      Cancel
                    </Button>
                  </Dialog.ActionTrigger>
                  <Button
                    colorPalette="purple"
                    onClick={handleApply}
                    disabled={!analysis?.suggestions || Object.keys(analysis.suggestions).length === 0}
                  >
                    <Wand2 size={16} />
                    Apply Settings ({Object.keys(analysis?.suggestions || {}).length} fields)
                  </Button>
                </HStack>
              </HStack>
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

export default BoardRelationHelper;