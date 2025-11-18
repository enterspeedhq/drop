import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useWorkflowStore } from '../stores/workflowStore';
import { TransformationEngine } from '../services/transformationEngine';
import type { TransformResult } from '../types';

export function ValidationReport() {
  const { rawFile, parsingConfig, setState } = useWorkflowStore();
  const [result, setResult] = useState<TransformResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [showAllSuccessful, setShowAllSuccessful] = useState(false);
  const [showAllFailed, setShowAllFailed] = useState(false);

  useEffect(() => {
    if (!rawFile) return;

    const transform = async () => {
      try {
        setLoading(true);
        const transformResult = await TransformationEngine.transform(
          rawFile,
          parsingConfig,
          (current, total) => setProgress({ current, total })
        );
        setResult(transformResult);

        // Store in workflow state for later use
        useWorkflowStore.setState({ transformResult });
      } catch (error) {
        console.error('Transformation error:', error);
      } finally {
        setLoading(false);
      }
    };

    transform();
  }, [rawFile, parsingConfig]);

  const handleProceed = () => {
    setState('MAPPING_CONFIG');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 mb-2">Transforming data to JSON...</p>
          <p className="text-sm text-gray-500">
            {progress.current} / {progress.total} records processed
          </p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  const successRate = ((result.successfulRecords / result.totalRecords) * 100).toFixed(1);

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Transformation Results</h2>
        <p className="text-gray-600 text-sm mt-1">Review the parsed data before proceeding</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white border rounded-lg p-4">
          <div className="text-3xl font-bold text-green-600">{result.successfulRecords}</div>
          <div className="text-sm text-gray-600">Successfully Parsed</div>
          <div className="text-xs text-gray-500 mt-1">{successRate}% success rate</div>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <div className="text-3xl font-bold text-red-600">{result.failedRecords}</div>
          <div className="text-sm text-gray-600">Failed to Parse</div>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <div className="text-3xl font-bold text-gray-600">{result.totalRecords}</div>
          <div className="text-sm text-gray-600">Total Records</div>
        </div>
      </div>

      {/* Successful Samples */}
      {result.successfulRecords > 0 && (
        <div className="bg-white border rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">
              Sample Successful Records (JSON)
            </h3>
            {result.successfulRecords > 10 && (
              <button
                onClick={() => setShowAllSuccessful(!showAllSuccessful)}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                {showAllSuccessful ? 'Show Samples Only' : `Show All ${result.successfulRecords}`}
              </button>
            )}
          </div>

          <div className="space-y-4">
            {(showAllSuccessful ? result.parsedData : result.sampleRecords).map((record, idx) => (
              <details key={idx} className="border rounded">
                <summary className="px-4 py-2 cursor-pointer hover:bg-gray-50">
                  Row {record.rowIndex + 1}
                  {idx === 0 && ' (Expanded)'}
                </summary>
                <div className="border-t">
                  <Editor
                    height="200px"
                    language="json"
                    value={JSON.stringify(record.jsonData, null, 2)}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontSize: 12,
                    }}
                    theme="vs-light"
                  />
                </div>
              </details>
            ))}
          </div>
        </div>
      )}

      {/* Failed Records */}
      {result.failedRecords > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-red-900">Failed Records & Errors</h3>
            {result.failedRecords > 10 && (
              <button
                onClick={() => setShowAllFailed(!showAllFailed)}
                className="text-sm text-red-700 hover:text-red-800"
              >
                {showAllFailed ? 'Show Samples Only' : `Show All ${result.failedRecords}`}
              </button>
            )}
          </div>

          <div className="space-y-3">
            {(showAllFailed ? result.validationErrors : result.failedSamples).map((error, idx) => (
              <div key={idx} className="bg-white border border-red-300 rounded p-4">
                <div className="font-medium text-red-900 mb-1">
                  Row {error.rowIndex + 1}: {error.error}
                </div>
                {error.field && (
                  <div className="text-sm text-red-700 mb-1">Field: {error.field}</div>
                )}
                <div className="text-sm text-gray-600">
                  <span className="font-medium">Raw value: </span>
                  <code className="bg-gray-100 px-1 rounded">
                    {JSON.stringify(error.rawValue)}
                  </code>
                </div>
                {error.suggestion && (
                  <div className="text-sm text-blue-600 mt-1">
                    💡 {error.suggestion}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-4 text-sm text-gray-700">
            These records will be skipped during ingestion. You can fix them in the source file and re-upload.
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          onClick={() => setState('PARSING_CONFIG')}
          className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
        >
          Back to Settings
        </button>
        <div className="flex gap-3">
          {result.failedRecords > 0 && (
            <button
              onClick={() => {
                // Export failed records as CSV for user to fix
                const csv = result.validationErrors
                  .map(e => `${e.rowIndex},${e.error},"${JSON.stringify(e.rawValue)}"`)
                  .join('\n');
                const blob = new Blob([`Row,Error,Raw Data\n${csv}`], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'failed-records.csv';
                a.click();
              }}
              className="px-6 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50"
            >
              Export Failed Records
            </button>
          )}
          <button
            onClick={handleProceed}
            disabled={result.successfulRecords === 0}
            className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            {result.successfulRecords === 0
              ? 'No Valid Records to Proceed'
              : `Proceed with ${result.successfulRecords} Records →`}
          </button>
        </div>
      </div>
    </div>
  );
}
