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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Progress Indicator */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-6">
            <div className="flex items-center flex-1">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center flex-1">
                  <div className="flex items-center relative">
                    <div
                      className={`flex items-center justify-center w-10 h-10 rounded-full border-2 transition-all ${
                        step.states.includes(state)
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200'
                          : index < currentStepIndex
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'bg-white border-gray-300 text-gray-400'
                      }`}
                    >
                      {index < currentStepIndex ? (
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="text-sm font-semibold">{step.id}</span>
                      )}
                    </div>
                    <div className="ml-3">
                      <div
                        className={`text-sm font-medium transition-colors ${
                          step.states.includes(state)
                            ? 'text-blue-600'
                            : index < currentStepIndex
                            ? 'text-green-600'
                            : 'text-gray-500'
                        }`}
                      >
                        {step.name}
                      </div>
                    </div>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`flex-1 h-0.5 mx-4 transition-colors ${
                        index < currentStepIndex ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Start Over Button - Only show when not on upload screen */}
            {state !== 'FILE_UPLOAD' && (
              <button
                onClick={handleStartOver}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-colors whitespace-nowrap"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Start Over
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="py-8">
        {state === 'FILE_UPLOAD' && <FileUpload />}
        {state === 'RAW_PREVIEW' && <RawPreview />}
        {state === 'PARSING_CONFIG' && <ParsingConfig />}
        {(state === 'TRANSFORMING' || state === 'VALIDATION_REPORT') && <ValidationReport />}
        {state === 'MAPPING_CONFIG' && <MappingConfig />}
        {state === 'PAYLOAD_PREVIEW' && <PayloadPreview />}
        {(state === 'INGESTION_RUNNING' || state === 'INGESTION_COMPLETE') && <IngestionProgress />}
      </div>
    </div>
  );
}

export default App;
