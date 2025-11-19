import { useEffect, useState, useRef } from 'react';
import { Box, Button, Flex, Grid, Heading, Text, Stack, Spinner, Table } from '@chakra-ui/react';
import { useWorkflowStore } from '../stores/workflowStore';
import { IngestionEngine } from '../services/ingestionEngine';
import type { IngestionProgress as IngestionProgressType, IngestionRecord } from '../types';

export function IngestionProgress() {
  const { transformResult, ingestionConfig, setState } = useWorkflowStore();
  const [progress, setProgress] = useState<IngestionProgressType | null>(null);
  const [records, setRecords] = useState<IngestionRecord[]>([]);
  const [status, setStatus] = useState<'running' | 'paused' | 'completed' | 'cancelled'>('running');
  const [showFailedOnly, setShowFailedOnly] = useState(false);
  const engineRef = useRef<IngestionEngine | null>(null);

  useEffect(() => {
    if (!transformResult || !ingestionConfig) return;

    const engine = new IngestionEngine(
      ingestionConfig,
      transformResult.parsedData,
      (newProgress, newRecords) => {
        setProgress(newProgress);
        setRecords(newRecords);

        // Check if completed
        const total = newProgress.completed + newProgress.failed;
        if (total === newProgress.total && newProgress.inProgress === 0) {
          setStatus('completed');
        }
      }
    );

    engineRef.current = engine;

    // Start ingestion
    engine.start();

    return () => {
      if (engineRef.current) {
        engineRef.current.cancel();
      }
    };
  }, [transformResult, ingestionConfig]);

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pause();
      setStatus('paused');
    }
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resume();
      setStatus('running');
    }
  };

  const handleCancel = () => {
    if (engineRef.current) {
      engineRef.current.cancel();
      setStatus('cancelled');
    }
  };

  const handleRetryFailed = async () => {
    if (engineRef.current) {
      setStatus('running');
      await engineRef.current.retryFailed();
    }
  };

  const handleExportFailed = () => {
    const failedRecords = records.filter((r) => r.status === 'failed');
    const csv = failedRecords
      .map((r) => `${r.rowIndex},"${r.error || 'Unknown error'}","${JSON.stringify(r.payload).replace(/"/g, '""')}"`)
      .join('\n');

    const blob = new Blob([`Row,Error,Payload\n${csv}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'failed-ingestions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!progress) {
    return (
      <Box px={6} py={16}>
        <Stack alignItems="center" gap={3}>
          <Spinner size="lg" colorPalette="brand" borderWidth="3px" />
          <Text fontSize="sm" color="gray.600">Initializing ingestion...</Text>
        </Stack>
      </Box>
    );
  }

  const progressPercentage = ((progress.completed + progress.failed) / progress.total) * 100;
  const successRate = progress.completed / (progress.completed + progress.failed || 1) * 100;
  const failedRecords = records.filter((r) => r.status === 'failed');
  const displayRecords = showFailedOnly ? failedRecords : records;

  return (
    <Box px={6} py={6} pb="80px">
      <Box mb={4}>
        <Heading size="md" color="gray.900">
          {status === 'completed' ? 'Ingestion Complete' : 'Ingestion in Progress'}
        </Heading>
        <Text fontSize="sm" color="gray.500" mt={1}>
          {status === 'running' && 'Processing your data...'}
          {status === 'paused' && 'Ingestion paused'}
          {status === 'completed' && 'All records have been processed'}
          {status === 'cancelled' && 'Ingestion cancelled'}
        </Text>
      </Box>

      {/* Progress Bar */}
      <Box bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="md" p={4} mb={4}>
        <Box mb={4}>
          <Flex justifyContent="space-between" fontSize="sm" mb={2}>
            <Text fontWeight="medium">Overall Progress</Text>
            <Text color="gray.600">
              {progress.completed + progress.failed} / {progress.total} ({progressPercentage.toFixed(1)}%)
            </Text>
          </Flex>
          <Box width="100%" bg="gray.200" borderRadius="full" height="16px" overflow="hidden">
            <Flex height="100%">
              <Box
                bg="success.500"
                transition="all 0.3s"
                width={`${(progress.completed / progress.total) * 100}%`}
              />
              <Box
                bg="error.500"
                transition="all 0.3s"
                width={`${(progress.failed / progress.total) * 100}%`}
              />
            </Flex>
          </Box>
        </Box>

        {/* Stats Grid */}
        <Grid templateColumns="repeat(4, 1fr)" gap={4} fontSize="sm">
          <Box>
            <Text color="gray.600">Successful</Text>
            <Text fontSize="2xl" fontWeight="bold" color="success.600">{progress.completed}</Text>
            <Text fontSize="xs" color="gray.500">{successRate.toFixed(1)}% success</Text>
          </Box>
          <Box>
            <Text color="gray.600">Failed</Text>
            <Text fontSize="2xl" fontWeight="bold" color="error.600">{progress.failed}</Text>
          </Box>
          <Box>
            <Text color="gray.600">In Progress</Text>
            <Text fontSize="2xl" fontWeight="bold" color="brand.600">{progress.inProgress}</Text>
          </Box>
          <Box>
            <Text color="gray.600">Remaining</Text>
            <Text fontSize="2xl" fontWeight="bold" color="gray.600">
              {progress.total - progress.completed - progress.failed}
            </Text>
          </Box>
        </Grid>

        {/* Performance Stats */}
        {status === 'running' && (
          <Grid templateColumns="repeat(3, 1fr)" gap={4} mt={4} pt={4} borderTopWidth="1px" fontSize="sm">
            <Box>
              <Text color="gray.600">Speed</Text>
              <Text fontWeight="semibold">{progress.itemsPerSecond.toFixed(1)} records/sec</Text>
            </Box>
            <Box>
              <Text color="gray.600">Current Batch</Text>
              <Text fontWeight="semibold">
                {progress.currentBatch} / {progress.totalBatches}
              </Text>
            </Box>
            <Box>
              <Text color="gray.600">Est. Time Remaining</Text>
              <Text fontWeight="semibold">
                {progress.estimatedTimeRemaining > 0
                  ? `${Math.floor(progress.estimatedTimeRemaining / 60)}m ${progress.estimatedTimeRemaining % 60}s`
                  : 'Calculating...'}
              </Text>
            </Box>
          </Grid>
        )}
      </Box>

      {/* Control Buttons */}
      {status !== 'completed' && status !== 'cancelled' && (
        <Flex gap={2} mb={4}>
          {status === 'running' ? (
            <Button
              onClick={handlePause}
              colorScheme="warning"
              size="md"
            >
              Pause
            </Button>
          ) : (
            <Button
              onClick={handleResume}
              colorScheme="success"
              size="md"
            >
              Resume
            </Button>
          )}
          <Button
            onClick={handleCancel}
            colorScheme="error"
            size="md"
          >
            Cancel
          </Button>
        </Flex>
      )}

      {/* Failed Records Section */}
      {progress.failed > 0 && (
        <Box bg="error.50" borderWidth="1px" borderColor="error.200" borderRadius="md" p={4} mb={4}>
          <Flex alignItems="center" justifyContent="space-between" mb={4}>
            <Heading size="md" color="error.900">
              Failed Records ({progress.failed})
            </Heading>
            <Flex gap={2}>
              <Button
                onClick={handleExportFailed}
                size="sm"
                variant="outline"
                colorScheme="error"
              >
                Export Failed
              </Button>
              {status === 'completed' && (
                <Button
                  onClick={handleRetryFailed}
                  size="sm"
                  colorScheme="error"
                >
                  Retry All Failed
                </Button>
              )}
            </Flex>
          </Flex>

          <Box maxHeight="96" overflowY="auto">
            <Table.Root size="sm">
              <Table.Header position="sticky" top={0} bg="error.100">
                <Table.Row>
                  <Table.ColumnHeader>Row</Table.ColumnHeader>
                  <Table.ColumnHeader>Error</Table.ColumnHeader>
                  <Table.ColumnHeader>Attempts</Table.ColumnHeader>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {failedRecords.slice(0, 50).map((record) => (
                  <Table.Row key={record.id} borderTopWidth="1px" borderColor="error.200">
                    <Table.Cell>{record.rowIndex + 1}</Table.Cell>
                    <Table.Cell color="error.700">{record.error || 'Unknown error'}</Table.Cell>
                    <Table.Cell>{record.attempts}</Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Root>
            {failedRecords.length > 50 && (
              <Box p={4} textAlign="center" color="gray.600" fontSize="sm">
                Showing first 50 of {failedRecords.length} failed records
              </Box>
            )}
          </Box>
        </Box>
      )}

      {/* Recent Activity Log */}
      <Box bg="white" borderWidth="1px" borderColor="gray.200" borderRadius="md" p={4}>
        <Flex alignItems="center" justifyContent="space-between" mb={4}>
          <Heading size="md">Record Status</Heading>
          <Button
            onClick={() => setShowFailedOnly(!showFailedOnly)}
            size="sm"
            variant="ghost"
            colorScheme="brand"
          >
            {showFailedOnly ? 'Show All' : 'Show Failed Only'}
          </Button>
        </Flex>

        <Box maxHeight="96" overflowY="auto">
          <Table.Root size="sm">
            <Table.Header position="sticky" top={0} bg="gray.50">
              <Table.Row>
                <Table.ColumnHeader>Row</Table.ColumnHeader>
                <Table.ColumnHeader>Status</Table.ColumnHeader>
                <Table.ColumnHeader>Details</Table.ColumnHeader>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {displayRecords.slice(0, 100).map((record) => (
                <Table.Row key={record.id} borderTopWidth="1px">
                  <Table.Cell>{record.rowIndex + 1}</Table.Cell>
                  <Table.Cell>
                    <Box
                      as="span"
                      display="inline-block"
                      px={2}
                      py={1}
                      borderRadius="md"
                      fontSize="xs"
                      fontWeight="medium"
                      bg={
                        record.status === 'success' ? 'success.100' :
                        record.status === 'failed' ? 'error.100' :
                        record.status === 'retrying' ? 'warning.100' : 'gray.100'
                      }
                      color={
                        record.status === 'success' ? 'success.700' :
                        record.status === 'failed' ? 'error.700' :
                        record.status === 'retrying' ? 'warning.700' : 'gray.700'
                      }
                    >
                      {record.status}
                    </Box>
                  </Table.Cell>
                  <Table.Cell color="gray.600" overflow="hidden" textOverflow="ellipsis" maxWidth="md">
                    {record.error || '-'}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Root>
          {displayRecords.length > 100 && (
            <Box p={4} textAlign="center" color="gray.600" fontSize="sm">
              Showing first 100 of {displayRecords.length} records
            </Box>
          )}
        </Box>
      </Box>

      {/* Sticky Actions Footer - Only on completion */}
      {status === 'completed' && (
        <Box
          position="fixed"
          bottom={0}
          left={0}
          right={0}
          bg="white"
          borderTopWidth="1px"
          borderColor="gray.200"
          boxShadow="0 -2px 8px rgba(0, 0, 0, 0.04)"
          zIndex={10}
        >
          <Box maxWidth="1920px" margin="0 auto">
            <Flex px={6} py={4} justifyContent="space-between" alignItems="center">
              <Button
                onClick={() => setState('FILE_UPLOAD')}
                size="sm"
                variant="outline"
                colorScheme="gray"
              >
                Start New Ingestion
              </Button>
              <Text fontSize="sm" color="gray.600">
                {progress.failed === 0
                  ? 'All records ingested successfully!'
                  : `${progress.completed} succeeded, ${progress.failed} failed`}
              </Text>
            </Flex>
          </Box>
        </Box>
      )}
    </Box>
  );
}
