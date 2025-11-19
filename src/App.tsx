import { Box, Flex, Link, Button, Badge } from '@chakra-ui/react';
import { useState } from 'react';
import { useWorkflowStore } from './stores/workflowStore';
import { FileUpload } from './components/FileUpload';
import { RawPreview } from './components/RawPreview';
import { ParsingConfig } from './components/ParsingConfig';
import { ValidationReport } from './components/ValidationReport';
import { MappingConfig } from './components/MappingConfig';
import { PayloadPreview } from './components/PayloadPreview';
import { IngestionProgress } from './components/IngestionProgress';

function App() {
  const { state, reset } = useWorkflowStore();
  const [showTooltip, setShowTooltip] = useState(false);

  const steps = [
    { id: 1, name: 'Upload', states: ['FILE_UPLOAD'] },
    { id: 2, name: 'Preview', states: ['RAW_PREVIEW'] },
    { id: 3, name: 'Configure', states: ['PARSING_CONFIG'] },
    { id: 4, name: 'Validate', states: ['TRANSFORMING', 'VALIDATION_REPORT'] },
    { id: 5, name: 'Map Fields', states: ['MAPPING_CONFIG'] },
    { id: 6, name: 'Preview API', states: ['PAYLOAD_PREVIEW'] },
    { id: 7, name: 'Ingest', states: ['INGESTION_RUNNING', 'INGESTION_COMPLETE'] },
  ];

  const currentStepIndex = steps.findIndex(step => step.states.includes(state));

  const handleStartOver = () => {
    if (confirm('Are you sure you want to start over? All current progress will be lost.')) {
      reset();
    }
  };

  return (
    <Box minHeight="100vh" bg="white">
      {/* Header with Logo and Navigation */}
      <Box bg="white" borderBottomWidth="1px" borderColor="gray.200">
        <Box className="content-wrapper">
          <Box px={6} py={4}>
            {/* Logo and Title Row */}
            <Flex alignItems="center" justifyContent="space-between" mb={4}>
              <Flex alignItems="center" gap={3}>
                <Flex
                  alignItems="center"
                  gap={3}
                  cursor="pointer"
                  onClick={handleStartOver}
                >
                  <Box
                    display="inline-block"
                    css={{
                      '& > img': {
                        height: '1.5rem',
                        transition: 'all 0.2s ease',
                      },
                      '&:hover > img': {
                        filter: 'brightness(0) saturate(100%) invert(36%) sepia(89%) saturate(1843%) hue-rotate(198deg) brightness(95%) contrast(101%)',
                        transform: 'scale(1.02)',
                      },
                    }}
                  >
                    <img src="/enterspeed-logo-black.svg" alt="Enterspeed" />
                  </Box>
                  <Box fontSize="sm" color="gray.300">|</Box>
                  <Flex alignItems="center" gap={2}>
                    <Box fontSize="md" fontWeight="semibold" color="gray.900">Drop</Box>
                    <Box
                      position="relative"
                      onMouseEnter={() => setShowTooltip(true)}
                      onMouseLeave={() => setShowTooltip(false)}
                    >
                      <Badge
                        colorScheme="orange"
                        fontSize="xs"
                        px={2}
                        py={0.5}
                        borderRadius="md"
                        cursor="help"
                      >
                        ALPHA
                      </Badge>
                      {showTooltip && (
                        <Box
                          position="absolute"
                          top="calc(100% + 8px)"
                          left="50%"
                          transform="translateX(-50%)"
                          bg="gray.800"
                          color="white"
                          px={4}
                          py={2.5}
                          borderRadius="md"
                          fontSize="sm"
                          zIndex={1000}
                          boxShadow="lg"
                          width="400px"
                          _before={{
                            content: '""',
                            position: 'absolute',
                            bottom: '100%',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            borderWidth: '0 6px 6px 6px',
                            borderStyle: 'solid',
                            borderColor: 'transparent transparent gray.800 transparent',
                          }}
                        >
                          Demo tool - unofficial, community-supported demonstration of the Enterspeed Ingest API. Not covered by official support.
                        </Box>
                      )}
                    </Box>
                  </Flex>
                </Flex>
              </Flex>

              <Flex alignItems="center" gap={4}>
                {/* Navigation Links */}
                <Flex as="nav" alignItems="center" gap={4}>
                  <Link
                    href="https://app.enterspeed.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    fontSize="sm"
                    color="gray.600"
                    _hover={{ color: 'gray.900' }}
                  >
                    Enterspeed app
                  </Link>
                  <Link
                    href="https://app.speedtrain.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    fontSize="sm"
                    color="gray.600"
                    _hover={{ color: 'gray.900' }}
                  >
                    Speedtrain app
                  </Link>
                  <Link
                    href="https://docs.enterspeed.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    fontSize="sm"
                    color="gray.600"
                    _hover={{ color: 'gray.900' }}
                  >
                    Docs
                  </Link>
                </Flex>

                {state !== 'FILE_UPLOAD' && (
                  <Button
                    onClick={handleStartOver}
                    size="sm"
                    variant="outline"
                    colorScheme="gray"
                  >
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24" style={{ marginRight: '0.5rem' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Start Over
                  </Button>
                )}
              </Flex>
            </Flex>

            {/* Clean Minimal Stepper */}
            <Flex alignItems="center" gap={2}>
              {steps.map((step, index) => (
                <Flex key={step.id} alignItems="center">
                  <Flex alignItems="center" gap={2}>
                    <Flex
                      alignItems="center"
                      justifyContent="center"
                      width="24px"
                      height="24px"
                      borderRadius="full"
                      borderWidth="1px"
                      transition="all 0.2s"
                      bg={
                        step.states.includes(state)
                          ? 'brand.600'
                          : index < currentStepIndex
                          ? 'success.500'
                          : 'white'
                      }
                      borderColor={
                        step.states.includes(state)
                          ? 'brand.600'
                          : index < currentStepIndex
                          ? 'success.500'
                          : 'gray.300'
                      }
                      color={
                        step.states.includes(state) || index < currentStepIndex
                          ? 'white'
                          : 'gray.400'
                      }
                    >
                      {index < currentStepIndex ? (
                        <svg width="12" height="12" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <Box fontSize="xs">{step.id}</Box>
                      )}
                    </Flex>
                    <Box
                      fontSize="sm"
                      fontWeight="medium"
                      color={
                        step.states.includes(state)
                          ? 'brand.600'
                          : index < currentStepIndex
                          ? 'gray.900'
                          : 'gray.500'
                      }
                    >
                      {step.name}
                    </Box>
                  </Flex>
                  {index < steps.length - 1 && (
                    <Box
                      width="32px"
                      height="1px"
                      mx={3}
                      bg={index < currentStepIndex ? 'success.500' : 'gray.200'}
                    />
                  )}
                </Flex>
              ))}
            </Flex>
          </Box>
        </Box>
      </Box>

      {/* Main Content - Full Width */}
      <Box className="content-wrapper">
        {state === 'FILE_UPLOAD' && <FileUpload />}
        {state === 'RAW_PREVIEW' && <RawPreview />}
        {state === 'PARSING_CONFIG' && <ParsingConfig />}
        {(state === 'TRANSFORMING' || state === 'VALIDATION_REPORT') && <ValidationReport />}
        {state === 'MAPPING_CONFIG' && <MappingConfig />}
        {state === 'PAYLOAD_PREVIEW' && <PayloadPreview />}
        {(state === 'INGESTION_RUNNING' || state === 'INGESTION_COMPLETE') && <IngestionProgress />}
      </Box>
    </Box>
  );
}

export default App;
