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
  Table,
  Badge,
  Separator,
  Card
} from '@chakra-ui/react';
import { Bug, Download, Trash2, RefreshCw } from 'lucide-react';
import { getApiMetrics, getApiSummary, clearMetrics, exportMetrics } from '../utils/apiTracking';

const DebugDialog = ({ isOpen, onClose }) => {
  const [metrics, setMetrics] = useState({});
  const [summary, setSummary] = useState({});

  useEffect(() => {
    if (isOpen) {
      refreshMetrics();
    }
  }, [isOpen]);

  const refreshMetrics = () => {
    setMetrics(getApiMetrics());
    setSummary(getApiSummary());
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear all API tracking data?')) {
      clearMetrics();
      refreshMetrics();
    }
  };

  const handleExport = () => {
    const data = exportMetrics();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `api-metrics-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString();
  };

  const featureEntries = Object.entries(metrics).sort((a, b) => b[1].count - a[1].count);

  return (
    <Dialog.Root open={isOpen} onOpenChange={({ open }) => !open && onClose()} size="xl">
      <Portal>
        <Dialog.Backdrop bg={{ base: 'blackAlpha.600', _dark: 'blackAlpha.800' }} />
        <Dialog.Positioner>
          <Dialog.Content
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
                  <Bug size={20} color="var(--chakra-colors-purple-600)" />
                </Box>
                <Stack gap={1}>
                  <Dialog.Title color={{ base: 'gray.900', _dark: 'gray.100' }}>API Call Tracker</Dialog.Title>
                  <Dialog.Description color={{ base: 'gray.600', _dark: 'gray.400' }}>
                    Monitor API usage and debug rate limit issues
                  </Dialog.Description>
                </Stack>
              </HStack>
            </Dialog.Header>

            <Dialog.Body gap={6} overflowY="auto">
              <VStack gap={6} align="stretch">
                {/* Summary Cards */}
                <Box
                  p={4}
                  bg={{ base: "purple.50", _dark: "purple.900" }}
                  borderRadius="lg"
                  border="1px solid"
                  borderColor={{ base: "purple.200", _dark: "purple.700" }}
                >
                  <VStack gap={3} align="stretch">
                    <HStack gap={2}>
                      <Bug size={16} color="var(--chakra-colors-purple-600)" />
                      <Text fontSize="sm" fontWeight="semibold" color={{ base: "purple.800", _dark: "purple.200" }}>
                        API Usage Summary
                      </Text>
                      <Button
                        variant="ghost"
                        size="xs"
                        ml="auto"
                        onClick={refreshMetrics}
                      >
                        <RefreshCw size={14} />
                        Refresh
                      </Button>
                    </HStack>
                    
                    <HStack gap={4} wrap="wrap">
                      <VStack gap={0} align="start">
                        <Text fontSize="2xl" fontWeight="bold" color={{ base: "purple.700", _dark: "purple.300" }}>
                          {summary.totalCalls || 0}
                        </Text>
                        <Text fontSize="xs" color={{ base: "purple.600", _dark: "purple.400" }}>
                          Total API Calls
                        </Text>
                      </VStack>

                      <VStack gap={0} align="start">
                        <Text fontSize="2xl" fontWeight="bold" color="green.600">
                          {summary.successRate || 0}%
                        </Text>
                        <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                          Success Rate
                        </Text>
                      </VStack>

                      <VStack gap={0} align="start">
                        <Text fontSize="2xl" fontWeight="bold" color="red.600">
                          {summary.totalErrors || 0}
                        </Text>
                        <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                          Errors
                        </Text>
                      </VStack>

                      <VStack gap={0} align="start">
                        <Text fontSize="2xl" fontWeight="bold" color="orange.600">
                          {summary.rateLimitErrors || 0}
                        </Text>
                        <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                          Rate Limits
                        </Text>
                      </VStack>
                    </HStack>
                  </VStack>
                </Box>

                <Separator />

                {/* Features List */}
                <VStack gap={4} align="stretch">
                  <Heading size="sm" color={{ base: 'gray.900', _dark: 'gray.100' }}>
                    API Calls by Feature ({summary.features || 0} features tracked)
                  </Heading>

                  {featureEntries.length === 0 ? (
                    <Card.Root>
                      <Card.Body>
                        <Text color={{ base: 'gray.600', _dark: 'gray.400' }} textAlign="center" py={8}>
                          No API calls tracked yet. Use the app to see metrics here.
                        </Text>
                      </Card.Body>
                    </Card.Root>
                  ) : (
                    <VStack gap={3} align="stretch">
                      {featureEntries.map(([feature, data]) => (
                        <Card.Root key={feature} variant="outline">
                          <Card.Body gap={3}>
                            <HStack justify="space-between">
                              <VStack gap={0} align="start" flex="1">
                                <Text fontWeight="semibold" fontSize="sm">
                                  {feature}
                                </Text>
                                <Text fontSize="xs" color={{ base: 'gray.600', _dark: 'gray.400' }}>
                                  Last call: {data.lastCall ? formatTimestamp(data.lastCall) : 'Never'}
                                </Text>
                              </VStack>
                              <HStack gap={2}>
                                <Badge colorPalette="blue" variant="subtle">
                                  {data.count} calls
                                </Badge>
                                {data.errorCount > 0 && (
                                  <Badge colorPalette="red" variant="subtle">
                                    {data.errorCount} errors
                                  </Badge>
                                )}
                              </HStack>
                            </HStack>

                            {/* Recent calls */}
                            {data.history && data.history.length > 0 && (
                              <Box>
                                <Text fontSize="xs" fontWeight="semibold" color={{ base: 'gray.600', _dark: 'gray.400' }} mb={2}>
                                  Recent Calls (last 5):
                                </Text>
                                <Table.ScrollArea borderWidth="1px" rounded="md" maxH="150px">
                                  <Table.Root size="sm" variant="outline">
                                    <Table.Header>
                                      <Table.Row>
                                        <Table.ColumnHeader>Time</Table.ColumnHeader>
                                        <Table.ColumnHeader>Method</Table.ColumnHeader>
                                        <Table.ColumnHeader>Status</Table.ColumnHeader>
                                      </Table.Row>
                                    </Table.Header>
                                    <Table.Body>
                                      {data.history.slice(0, 5).map((call, index) => (
                                        <Table.Row key={index}>
                                          <Table.Cell>
                                            <Text fontSize="xs">
                                              {formatTimestamp(call.timestamp)}
                                            </Text>
                                          </Table.Cell>
                                          <Table.Cell>
                                            <Text fontSize="xs" fontFamily="mono">
                                              {call.method}
                                            </Text>
                                          </Table.Cell>
                                          <Table.Cell>
                                            <Badge
                                              size="xs"
                                              colorPalette={call.success ? 'green' : 'red'}
                                              variant="subtle"
                                            >
                                              {call.success ? 'Success' : 'Error'}
                                            </Badge>
                                            {call.error && (
                                              <Text fontSize="xs" color="red.600" mt={1}>
                                                {call.error}
                                              </Text>
                                            )}
                                          </Table.Cell>
                                        </Table.Row>
                                      ))}
                                    </Table.Body>
                                  </Table.Root>
                                </Table.ScrollArea>
                              </Box>
                            )}
                          </Card.Body>
                        </Card.Root>
                      ))}
                    </VStack>
                  )}
                </VStack>
              </VStack>
            </Dialog.Body>

            <Dialog.Footer>
              <HStack gap={2} w="full" justify="space-between">
                <HStack gap={2}>
                  <Button
                    variant="outline"
                    colorPalette="red"
                    size="sm"
                    onClick={handleClear}
                  >
                    <Trash2 size={14} />
                    Clear History
                  </Button>
                  <Button
                    variant="outline"
                    colorPalette="blue"
                    size="sm"
                    onClick={handleExport}
                  >
                    <Download size={14} />
                    Export Data
                  </Button>
                </HStack>
                <Dialog.ActionTrigger asChild>
                  <Button variant="outline" onClick={onClose}>
                    Close
                  </Button>
                </Dialog.ActionTrigger>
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

export default DebugDialog;