import { useState, useEffect } from 'react';
import { useWorkflowStore } from '../stores/workflowStore';
import type { FieldMapping } from '../types';

export function MappingConfig() {
  const { transformResult, ingestionConfig, setIngestionConfig, setState } = useWorkflowStore();
  const [availableFields, setAvailableFields] = useState<string[]>([]);
  const [indexAliasError, setIndexAliasError] = useState<string>('');

  useEffect(() => {
    // Extract field names from successful records
    if (transformResult && transformResult.parsedData.length > 0) {
      const firstRecord = transformResult.parsedData[0].jsonData;
      const fields = Object.keys(firstRecord);
      setAvailableFields(fields);

      // Initialize field mappings if empty
      if (ingestionConfig.fieldMappings.length === 0) {
        const initialMappings: FieldMapping[] = fields.map((field) => ({
          sourceField: field,
          targetField: field,
          transform: 'string',
        }));
        setIngestionConfig({ fieldMappings: initialMappings });
      }

      // Set default ID field if not set
      if (!ingestionConfig.idField && fields.length > 0) {
        setIngestionConfig({ idField: fields[0] });
      }
    }
  }, [transformResult, ingestionConfig.fieldMappings.length, ingestionConfig.idField, setIngestionConfig]);

  const handleAddMapping = () => {
    const newMapping: FieldMapping = {
      sourceField: availableFields[0] || '',
      targetField: '',
      transform: 'string',
    };
    setIngestionConfig({
      fieldMappings: [...ingestionConfig.fieldMappings, newMapping],
    });
  };

  const handleRemoveMapping = (index: number) => {
    const updated = ingestionConfig.fieldMappings.filter((_, i) => i !== index);
    setIngestionConfig({ fieldMappings: updated });
  };

  const handleUpdateMapping = (index: number, field: keyof FieldMapping, value: string) => {
    const updated = [...ingestionConfig.fieldMappings];
    updated[index] = { ...updated[index], [field]: value };
    setIngestionConfig({ fieldMappings: updated });
  };

  const handleAddCustomHeader = () => {
    const headerName = prompt('Enter header name (e.g., X-Custom-Header):');
    if (headerName) {
      setIngestionConfig({
        headers: {
          ...ingestionConfig.headers,
          [headerName]: '',
        },
      });
    }
  };

  const handleUpdateHeader = (name: string, value: string) => {
    setIngestionConfig({
      headers: {
        ...ingestionConfig.headers,
        [name]: value,
      },
    });
  };

  const handleRemoveHeader = (name: string) => {
    const updated = { ...ingestionConfig.headers };
    delete updated[name];
    setIngestionConfig({ headers: updated });
  };

  const validateIndexAlias = (alias: string): boolean => {
    if (!alias) {
      setIndexAliasError('Index alias is required for Speedtrain');
      return false;
    }

    // Must contain only letters, numbers, underscores, and dashes
    if (!/^[a-zA-Z0-9_-]+$/.test(alias)) {
      setIndexAliasError('Only letters, numbers, underscores (_), and dashes (-) allowed');
      return false;
    }

    // Cannot start or end with underscore or dash
    if (/^[_-]|[_-]$/.test(alias)) {
      setIndexAliasError('Cannot start or end with underscore or dash');
      return false;
    }

    setIndexAliasError('');
    return true;
  };

  const handleIndexAliasChange = (value: string) => {
    setIngestionConfig({ indexAlias: value });
    if (value) {
      validateIndexAlias(value);
    } else {
      setIndexAliasError('');
    }
  };

  const handleTargetChange = (target: 'enterspeed' | 'speedtrain') => {
    setIngestionConfig({
      target,
      apiUrl: target === 'enterspeed'
        ? 'https://api.enterspeed.com/ingest/v2/{{id}}'
        : 'https://api.speedtrain.ai/v1/indices/{{indexAlias}}/documents/{{id}}',
      headers: target === 'enterspeed'
        ? {
            'Content-Type': 'application/json',
            'X-Enterspeed-Type': 'Entity',
            'X-Enterspeed-System': 'drop',
            'x-api-key': '',
          }
        : {
            'Content-Type': 'application/json',
            'X-Enterspeed-System': 'drop',
            'x-api-key': '',
          },
    });
  };

  const handleProceed = () => {
    // Validation
    if (!ingestionConfig.apiUrl) {
      alert('Please enter an API URL');
      return;
    }
    if (!ingestionConfig.idField) {
      alert('Please select an ID field');
      return;
    }
    if (ingestionConfig.target === 'speedtrain') {
      if (!ingestionConfig.indexAlias || !validateIndexAlias(ingestionConfig.indexAlias)) {
        alert('Please provide a valid index alias for Speedtrain');
        return;
      }
    }
    setState('PAYLOAD_PREVIEW');
  };

  if (!transformResult) {
    return (
      <div className="px-6 py-6">
        <p className="text-sm text-gray-600">No data available. Please go back and transform your data first.</p>
      </div>
    );
  }

  return (
    <div className="px-6 py-6 with-sticky-footer">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Configure Field Mapping</h2>
        <p className="text-sm text-gray-500 mt-1">
          Map your data fields to the API payload and configure ingestion settings
        </p>
      </div>

      {/* Ingestion Target Selection */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Ingestion Target</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => handleTargetChange('enterspeed')}
            className={`p-4 border-2 rounded text-left transition-colors ${
              ingestionConfig.target === 'enterspeed'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-medium text-sm mb-1">Enterspeed</div>
            <div className="text-xs text-gray-500">Ingest to Enterspeed</div>
          </button>
          <button
            onClick={() => handleTargetChange('speedtrain')}
            className={`p-4 border-2 rounded text-left transition-colors ${
              ingestionConfig.target === 'speedtrain'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="font-medium text-sm mb-1">Speedtrain</div>
            <div className="text-xs text-gray-500">Ingest to Speedtrain</div>
          </button>
        </div>
      </div>

      {/* API Configuration */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">
          {ingestionConfig.target === 'enterspeed' ? 'Enterspeed' : 'Speedtrain'} Configuration
        </h3>

        <div className="space-y-4">
          {ingestionConfig.target === 'speedtrain' ? (
            <>
              {/* Speedtrain: 1) Index Alias */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Index Alias <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={ingestionConfig.indexAlias || ''}
                  onChange={(e) => handleIndexAliasChange(e.target.value)}
                  placeholder="e.g., products"
                  className={`border rounded px-3 py-2 w-full max-w-md font-mono text-sm ${
                    indexAliasError ? 'border-red-500' : ''
                  }`}
                />
                {indexAliasError && (
                  <p className="text-xs text-red-600 mt-1">{indexAliasError}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Logical group of documents (e.g., "products", "articles"). Only letters, numbers, dashes, and underscores.
                </p>
              </div>

              {/* Speedtrain: 2) Unique ID Field */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Unique ID Field <span className="text-red-500">*</span>
                </label>
                <select
                  value={ingestionConfig.idField}
                  onChange={(e) => setIngestionConfig({ idField: e.target.value })}
                  className="border rounded px-3 py-2 w-full max-w-xs"
                >
                  <option value="">-- Select Field --</option>
                  <option value="__ROW_INDEX__">Row Index (auto-incremented)</option>
                  {availableFields.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Field to use as the document ID in the Speedtrain API
                </p>
              </div>

              {/* Speedtrain: 3) API URL */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  API URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={ingestionConfig.apiUrl}
                  onChange={(e) => setIngestionConfig({ apiUrl: e.target.value })}
                  placeholder="https://api.speedtrain.ai/v1/indices/{{indexAlias}}/documents/{{id}}"
                  className="border rounded px-3 py-2 w-full font-mono text-sm"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{indexAlias}}'}</code> for index and{' '}
                  <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{id}}'}</code> for document ID
                </p>
              </div>

              {/* Speedtrain: 4) API Key */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  API Key <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={ingestionConfig.headers['x-api-key'] || ''}
                  onChange={(e) => handleUpdateHeader('x-api-key', e.target.value)}
                  placeholder="Enter your API key"
                  className={`border rounded px-3 py-2 w-full ${
                    !ingestionConfig.headers['x-api-key'] ? 'border-red-300' : ''
                  }`}
                />
                {!ingestionConfig.headers['x-api-key'] && (
                  <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    API Key is required!
                  </p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Find your API key under{' '}
                  <a
                    href="https://app.speedtrain.ai/settings/management-clients"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 underline"
                  >
                    Settings / Management Clients
                  </a>
                </p>
              </div>
            </>
          ) : (
            <>
              {/* Enterspeed: 1) Unique ID Field */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Unique ID Field <span className="text-red-500">*</span>
                </label>
                <select
                  value={ingestionConfig.idField}
                  onChange={(e) => setIngestionConfig({ idField: e.target.value })}
                  className="border rounded px-3 py-2 w-full max-w-xs"
                >
                  <option value="">-- Select Field --</option>
                  <option value="__ROW_INDEX__">Row Index (auto-incremented)</option>
                  {availableFields.map((field) => (
                    <option key={field} value={field}>
                      {field}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  Field to use as the document ID in the Enterspeed API
                </p>
              </div>

              {/* Enterspeed: 2) API URL */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  API URL <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={ingestionConfig.apiUrl}
                  onChange={(e) => setIngestionConfig({ apiUrl: e.target.value })}
                  placeholder="https://api.enterspeed.com/ingest/v2/{{id}}"
                  className="border rounded px-3 py-2 w-full font-mono text-sm"
                  disabled
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{id}}'}</code> for document ID
                </p>
              </div>

              {/* Enterspeed: 3) API Key */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  API Key <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={ingestionConfig.headers['x-api-key'] || ''}
                  onChange={(e) => handleUpdateHeader('x-api-key', e.target.value)}
                  placeholder="Enter your API key"
                  className={`border rounded px-3 py-2 w-full ${
                    !ingestionConfig.headers['x-api-key'] ? 'border-red-300' : ''
                  }`}
                />
                {!ingestionConfig.headers['x-api-key'] && (
                  <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    API Key is required!
                  </p>
                )}
              </div>

              {/* Enterspeed: 4) Additional Headers */}
              <div>
                <label className="block text-sm font-medium mb-2">Additional Headers</label>
                <div className="space-y-2">
                  {Object.entries(ingestionConfig.headers)
                    .filter(([name]) => name !== 'x-api-key' && name !== 'Content-Type' && name !== 'X-Enterspeed-System')
                    .map(([name, value]) => (
                      <div key={name} className="flex gap-2">
                        <input
                          type="text"
                          value={name}
                          disabled
                          className="border rounded px-3 py-2 w-1/3 bg-gray-50 text-sm"
                        />
                        <input
                          type="text"
                          value={value}
                          onChange={(e) => handleUpdateHeader(name, e.target.value)}
                          placeholder="Header value"
                          className="border rounded px-3 py-2 flex-1 text-sm"
                        />
                        <button
                          onClick={() => handleRemoveHeader(name)}
                          className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  <button
                    onClick={handleAddCustomHeader}
                    className="text-sm text-blue-600 hover:text-blue-700"
                  >
                    + Add Custom Header
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Field Mappings */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-2">Field Mappings</h3>
        <p className="text-xs text-gray-500 mb-3">
          Map source fields from your data to target fields in the API payload
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium">Source Field</th>
                <th className="px-4 py-2 text-left font-medium">Target Field</th>
                <th className="px-4 py-2 text-left font-medium">Transform</th>
                <th className="px-4 py-2 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {ingestionConfig.fieldMappings.map((mapping, index) => (
                <tr key={index} className="border-t">
                  <td className="px-4 py-2">
                    <select
                      value={mapping.sourceField}
                      onChange={(e) =>
                        handleUpdateMapping(index, 'sourceField', e.target.value)
                      }
                      className="border rounded px-2 py-1 w-full"
                    >
                      {availableFields.map((field) => (
                        <option key={field} value={field}>
                          {field}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <input
                      type="text"
                      value={mapping.targetField}
                      onChange={(e) =>
                        handleUpdateMapping(index, 'targetField', e.target.value)
                      }
                      placeholder="API field name"
                      className="border rounded px-2 py-1 w-full"
                    />
                  </td>
                  <td className="px-4 py-2">
                    <select
                      value={mapping.transform || 'string'}
                      onChange={(e) =>
                        handleUpdateMapping(index, 'transform', e.target.value)
                      }
                      className="border rounded px-2 py-1 w-full"
                    >
                      <option value="string">String</option>
                      <option value="number">Number</option>
                      <option value="boolean">Boolean</option>
                      <option value="date">Date</option>
                    </select>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => handleRemoveMapping(index)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <button
          onClick={handleAddMapping}
          className="mt-4 text-sm text-blue-600 hover:text-blue-700"
        >
          + Add Field Mapping
        </button>

        <div className="border-t mt-4 pt-4 space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={ingestionConfig.forceUpdate}
              onChange={(e) => setIngestionConfig({ forceUpdate: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-900">Force Update</span>
              <p className="text-xs text-gray-500 mt-0.5">
                Adds a timestamp field <code className="bg-gray-100 px-1 py-0.5 rounded">ts</code> with current Unix timestamp (in milliseconds) to force {ingestionConfig.target === 'enterspeed' ? 'entity' : 'document'} updates
              </p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={ingestionConfig.includeSourceFile}
              onChange={(e) => setIngestionConfig({ includeSourceFile: e.target.checked })}
              className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
            />
            <div>
              <span className="text-sm font-medium text-gray-900">Include Source Filename</span>
              <p className="text-xs text-gray-500 mt-0.5">
                Adds a <code className="bg-gray-100 px-1 py-0.5 rounded">source</code> field with the uploaded filename to each record
              </p>
            </div>
          </label>
        </div>
      </div>

      {/* Batch Settings */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <h3 className="text-sm font-semibold text-gray-900 mb-3">Batch Settings</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              Concurrent Requests (Batch Size)
            </label>
            <input
              type="number"
              min="1"
              max="20"
              value={ingestionConfig.batchSize}
              onChange={(e) =>
                setIngestionConfig({ batchSize: parseInt(e.target.value) || 5 })
              }
              className="border rounded px-3 py-2 w-32"
            />
            <p className="text-xs text-gray-500 mt-1">
              Number of requests to send simultaneously (1-20). Default: 5
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Delay Between Batches (ms)
            </label>
            <input
              type="number"
              min="0"
              max="5000"
              step="100"
              value={ingestionConfig.delayBetweenBatches}
              onChange={(e) =>
                setIngestionConfig({
                  delayBetweenBatches: parseInt(e.target.value) || 100,
                })
              }
              className="border rounded px-3 py-2 w-32"
            />
            <p className="text-xs text-gray-500 mt-1">
              Delay in milliseconds between batches to avoid rate limits
            </p>
          </div>
        </div>
      </div>

      {/* Sticky Actions Footer */}
      <div className="sticky-footer">
        <div className="content-wrapper">
          <div className="px-6 py-4 flex justify-between">
            <button
              onClick={() => setState('VALIDATION_REPORT')}
              className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              Back to Validation
            </button>
            <button
              onClick={handleProceed}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Preview Payloads →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
