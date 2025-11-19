import { useState, useEffect } from 'react';
import Editor from '@monaco-editor/react';
import { useWorkflowStore } from '../stores/workflowStore';
import type { PayloadSample } from '../types';

export function PayloadPreview() {
  const { transformResult, ingestionConfig, setState } = useWorkflowStore();
  const [samples, setSamples] = useState<PayloadSample[]>([]);
  const [showAll, setShowAll] = useState(false);
  const [testingDryRun, setTestingDryRun] = useState(false);
  const [dryRunResults, setDryRunResults] = useState<{ success: number; failed: number } | null>(null);

  useEffect(() => {
    if (!transformResult || !ingestionConfig) return;

    // Generate payload samples from first 5-10 records
    const sampleCount = Math.min(10, transformResult.parsedData.length);
    const generatedSamples: PayloadSample[] = [];

    for (let i = 0; i < sampleCount; i++) {
      const record = transformResult.parsedData[i];
      const payload = buildPayload(record.jsonData, record.rowIndex);
      const url = buildUrl(record.jsonData, record.rowIndex);

      generatedSamples.push({
        recordIndex: record.rowIndex,
        url,
        headers: ingestionConfig.headers,
        body: payload,
      });
    }

    setSamples(generatedSamples);
  }, [transformResult, ingestionConfig]);

  const buildPayload = (jsonData: Record<string, any>, _rowIndex?: number): Record<string, any> => {
    const payload: Record<string, any> = {};

    ingestionConfig.fieldMappings.forEach((mapping) => {
      const sourceValue = jsonData[mapping.sourceField];
      let transformedValue = sourceValue;

      // Apply transformations
      if (mapping.transform === 'number') {
        transformedValue = sourceValue ? parseFloat(sourceValue) : 0;
      } else if (mapping.transform === 'boolean') {
        transformedValue = Boolean(sourceValue);
      } else if (mapping.transform === 'date') {
        transformedValue = sourceValue ? new Date(sourceValue).toISOString() : null;
      } else {
        transformedValue = sourceValue ? String(sourceValue) : '';
      }

      payload[mapping.targetField] = transformedValue;
    });

    // Add timestamp if force update is enabled
    if (ingestionConfig.forceUpdate) {
      payload.ts = Date.now();
    }

    // Add source filename if enabled
    if (ingestionConfig.includeSourceFile && transformResult?.fileName) {
      payload.source = transformResult.fileName;
    }

    return payload;
  };

  const getIdValue = (jsonData: Record<string, any>, rowIndex: number): string => {
    if (ingestionConfig.idField === '__ROW_INDEX__') {
      return String(rowIndex + 1); // 1-based index
    }
    return String(jsonData[ingestionConfig.idField] || '');
  };

  const buildUrl = (jsonData: Record<string, any>, rowIndex: number): string => {
    const idValue = getIdValue(jsonData, rowIndex);
    let url = ingestionConfig.apiUrl.replace(/\{\{id\}\}/g, idValue);

    // Replace indexAlias for Speedtrain
    if (ingestionConfig.target === 'speedtrain' && ingestionConfig.indexAlias) {
      url = url.replace(/\{\{indexAlias\}\}/g, ingestionConfig.indexAlias);
    }

    return url;
  };

  const handleDryRun = async () => {
    if (!transformResult) return;

    setTestingDryRun(true);
    setDryRunResults(null);

    try {
      // Test first 5 records
      const testRecords = transformResult.parsedData.slice(0, 5);
      let successCount = 0;
      let failedCount = 0;

      for (const record of testRecords) {
        const payload = buildPayload(record.jsonData, record.rowIndex);
        const url = buildUrl(record.jsonData, record.rowIndex);

        try {
          const response = await fetch(url, {
            method: 'POST',
            headers: ingestionConfig.headers,
            body: JSON.stringify(payload),
          });

          if (response.ok) {
            successCount++;
          } else {
            failedCount++;
            console.error(`Dry run failed for record ${record.rowIndex}:`, await response.text());
          }
        } catch (error) {
          failedCount++;
          console.error(`Dry run error for record ${record.rowIndex}:`, error);
        }
      }

      setDryRunResults({ success: successCount, failed: failedCount });
    } catch (error) {
      alert('Dry run failed: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setTestingDryRun(false);
    }
  };

  const handleDownloadPayloads = () => {
    if (!transformResult) return;

    const allPayloads = transformResult.parsedData.map((record) => ({
      rowIndex: record.rowIndex,
      url: buildUrl(record.jsonData, record.rowIndex),
      headers: ingestionConfig.headers,
      payload: buildPayload(record.jsonData, record.rowIndex),
    }));

    const blob = new Blob([JSON.stringify(allPayloads, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'payloads.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartIngestion = () => {
    setState('INGESTION_RUNNING');
  };

  if (!transformResult || samples.length === 0) {
    return (
      <div className="px-6 py-6">
        <p className="text-sm text-gray-600">Generating payload previews...</p>
      </div>
    );
  }

  const displaySamples = showAll ? samples : samples.slice(0, 5);
  const estimatedTime = Math.ceil(
    (transformResult.successfulRecords / ingestionConfig.batchSize) *
      (ingestionConfig.delayBetweenBatches / 1000)
  );

  return (
    <div className="px-6 py-6 with-sticky-footer">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Payload Preview</h2>
        <p className="text-sm text-gray-500 mt-1">
          Review the exact requests that will be sent to the API
        </p>
      </div>

      {/* Summary Card */}
      <div className="bg-blue-50 border border-blue-200 rounded p-4 mb-4">
        <h3 className="font-semibold text-blue-900 mb-2">Ready to Ingest</h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-blue-700">Total Records:</span>{' '}
            <span className="font-semibold">{transformResult.successfulRecords}</span>
          </div>
          <div>
            <span className="text-blue-700">Batch Size:</span>{' '}
            <span className="font-semibold">{ingestionConfig.batchSize} concurrent</span>
          </div>
          <div>
            <span className="text-blue-700">Estimated Time:</span>{' '}
            <span className="font-semibold">~{estimatedTime} seconds</span>
          </div>
          <div>
            <span className="text-blue-700">API Endpoint:</span>{' '}
            <span className="font-semibold text-xs">{ingestionConfig.apiUrl}</span>
          </div>
        </div>
      </div>

      {/* Dry Run Results */}
      {dryRunResults && (
        <div className={`border rounded p-3 mb-4 ${
          dryRunResults.failed > 0 ? 'bg-red-50 border-red-200' : 'bg-green-50 border-green-200'
        }`}>
          <h3 className="font-semibold mb-2">
            {dryRunResults.failed > 0 ? '⚠️ Dry Run Results' : '✅ Dry Run Successful'}
          </h3>
          <p className="text-sm">
            Tested 5 records: {dryRunResults.success} succeeded, {dryRunResults.failed} failed
          </p>
          {dryRunResults.failed > 0 && (
            <p className="text-sm text-red-700 mt-1">
              Check the console for error details. You may need to adjust your configuration.
            </p>
          )}
        </div>
      )}

      {/* Sample Payloads */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-gray-900">Sample Requests</h3>
          {samples.length > 5 && (
            <button
              onClick={() => setShowAll(!showAll)}
              className="text-sm text-blue-600 hover:text-blue-700"
            >
              {showAll ? 'Show First 5 Only' : `Show All ${samples.length}`}
            </button>
          )}
        </div>

        <div className="space-y-4">
          {displaySamples.map((sample, idx) => (
            <details key={idx} className="border rounded" open={idx === 0}>
              <summary className="px-4 py-2 cursor-pointer hover:bg-gray-50 font-medium">
                Record {sample.recordIndex + 1}
              </summary>
              <div className="border-t p-4 bg-gray-50 space-y-3">
                <div>
                  <div className="text-sm font-semibold mb-1">URL:</div>
                  <code className="text-xs bg-white px-2 py-1 rounded border block">
                    POST {sample.url}
                  </code>
                </div>

                <div>
                  <div className="text-sm font-semibold mb-1">Headers:</div>
                  <Editor
                    height="120px"
                    language="json"
                    value={JSON.stringify(sample.headers, null, 2)}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontSize: 12,
                      lineNumbers: 'off',
                    }}
                    theme="vs-light"
                  />
                </div>

                <div>
                  <div className="text-sm font-semibold mb-1">Body:</div>
                  <Editor
                    height="200px"
                    language="json"
                    value={JSON.stringify(sample.body, null, 2)}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      scrollBeyondLastLine: false,
                      fontSize: 12,
                      lineNumbers: 'off',
                    }}
                    theme="vs-light"
                  />
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>

      {/* Sticky Actions Footer */}
      <div className="sticky-footer">
        <div className="content-wrapper">
          <div className="px-6 py-4 flex justify-between items-center">
            <button
              onClick={() => setState('MAPPING_CONFIG')}
              className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              Back to Mapping
            </button>

            <div className="flex gap-2">
              <button
                onClick={handleDownloadPayloads}
                className="px-4 py-2 text-sm border border-blue-600 text-blue-600 rounded hover:bg-blue-50"
              >
                Download All Payloads
              </button>
              <button
                onClick={handleDryRun}
                disabled={testingDryRun}
                className="px-4 py-2 text-sm border border-green-600 text-green-600 rounded hover:bg-green-50 disabled:opacity-50"
              >
                {testingDryRun ? 'Testing...' : 'Test with 5 Records'}
              </button>
              <button
                onClick={handleStartIngestion}
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                START INGESTION →
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
