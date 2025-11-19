import { useWorkflowStore } from './stores/workflowStore';
import { FileUpload } from './components/FileUpload';
import { RawPreview } from './components/RawPreview';
import { ParsingConfig } from './components/ParsingConfig';
import { ValidationReport } from './components/ValidationReport';
import { MappingConfig } from './components/MappingConfig';
import { PayloadPreview } from './components/PayloadPreview';
import { IngestionProgress } from './components/IngestionProgress';
import { DropletIcon } from './components/DropletIcon';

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
    <div className="min-h-screen bg-white">
      {/* Header with Logo and Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="content-wrapper">
          <div className="px-6 py-4">
            {/* Logo and Title Row */}
            <div className="flex items-center justify-between mb-4">
              <div
                className="flex items-center gap-3 cursor-pointer"
                onClick={handleStartOver}
              >
                <img src="/enterspeed-logo-black.svg" alt="Enterspeed" className="h-6" />
                <div className="text-sm text-gray-300">|</div>
                <div className="flex items-center gap-2">
                  <DropletIcon className="w-5 h-5 text-blue-600 drop-icon-animate" />
                  <div className="text-base font-semibold text-gray-900">Drop</div>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {/* Navigation Links */}
                <nav className="flex items-center gap-4">
                  <a
                    href="https://app.enterspeed.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Enterspeed app
                  </a>
                  <a
                    href="https://app.speedtrain.ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Speedtrain app
                  </a>
                  <a
                    href="https://docs.enterspeed.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                  >
                    Docs
                  </a>
                </nav>

                {state !== 'FILE_UPLOAD' && (
                  <button
                    onClick={handleStartOver}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Start Over
                  </button>
                )}
              </div>
            </div>

            {/* Clean Minimal Stepper */}
            <div className="flex items-center gap-2">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center gap-2">
                    <div
                      className={`flex items-center justify-center w-6 h-6 rounded-full border transition-colors ${
                        step.states.includes(state)
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : index < currentStepIndex
                          ? 'bg-green-500 border-green-500 text-white'
                          : 'bg-white border-gray-300 text-gray-400'
                      }`}
                    >
                      {index < currentStepIndex ? (
                        <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      ) : (
                        <span className="text-xs">{step.id}</span>
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium ${
                        step.states.includes(state)
                          ? 'text-blue-600'
                          : index < currentStepIndex
                          ? 'text-gray-900'
                          : 'text-gray-500'
                      }`}
                    >
                      {step.name}
                    </span>
                  </div>
                  {index < steps.length - 1 && (
                    <div
                      className={`w-8 h-px mx-3 ${
                        index < currentStepIndex ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width */}
      <div className="content-wrapper">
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
