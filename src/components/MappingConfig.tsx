import { useState, useEffect } from 'react';
import { useWorkflowStore } from '../stores/workflowStore';
import type { FieldMapping } from '../types';

export function MappingConfig() {
  const { transformResult, ingestionConfig, setIngestionConfig, setState } = useWorkflowStore();
  const [availableFields, setAvailableFields] = useState<string[]>([]);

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
    setState('PAYLOAD_PREVIEW');
  };

  if (!transformResult) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <p className="text-gray-600">No data available. Please go back and transform your data first.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Configure Field Mapping</h2>
        <p className="text-gray-600 text-sm mt-1">
          Map your data fields to the API payload and configure ingestion settings
        </p>
      </div>

      {/* API Configuration */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">API Configuration</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-2">
              API URL <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={ingestionConfig.apiUrl}
              onChange={(e) => setIngestionConfig({ apiUrl: e.target.value })}
              placeholder="http://localhost:5168/v1/documents/{{id}}"
              className="border rounded px-3 py-2 w-full font-mono text-sm"
            />
            <p className="text-xs text-gray-500 mt-1">
              Use <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{id}}'}</code> to interpolate the ID field value into the URL
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Example: <code className="bg-gray-100 px-1 py-0.5 rounded">http://api.example.com/items/{'{{id}}'}/update</code>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Unique ID Field (for URL interpolation) <span className="text-red-500">*</span>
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
              This field can be interpolated in the URL with <code className="bg-gray-100 px-1 py-0.5 rounded">{'{{id}}'}</code>
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Request Headers</label>
            <div className="space-y-2">
              {Object.entries(ingestionConfig.headers).map(([name, value]) => {
                const isApiKey = name === 'x-api-key';
                const isMissing = isApiKey && !value;

                return (
                  <div key={name} className={`flex gap-2 ${isMissing ? 'ring-2 ring-red-500 ring-offset-2 rounded p-2 bg-red-50' : ''}`}>
                    <input
                      type="text"
                      value={name}
                      disabled
                      className="border rounded px-3 py-2 w-1/3 bg-gray-50"
                    />
                    <div className="flex-1 relative">
                      <input
                        type={isApiKey ? "password" : "text"}
                        value={value}
                        onChange={(e) => handleUpdateHeader(name, e.target.value)}
                        placeholder={isApiKey ? "Enter your API key" : "Header value"}
                        className={`border rounded px-3 py-2 w-full ${isMissing ? 'border-red-500' : ''}`}
                      />
                      {isMissing && (
                        <p className="text-xs text-red-600 font-semibold mt-1 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                          API Key is required!
                        </p>
                      )}
                    </div>
                    {!isApiKey && (
                      <button
                        onClick={() => handleRemoveHeader(name)}
                        className="px-3 py-2 text-red-600 hover:bg-red-50 rounded"
                      >
                        Remove
                      </button>
                    )}
                    {isApiKey && (
                      <div className="px-3 py-2 w-20"></div>
                    )}
                  </div>
                );
              })}
              <button
                onClick={handleAddCustomHeader}
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                + Add Custom Header
              </button>
            </div>
          </div>

          <div className="border-t pt-4">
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
                  Adds a timestamp field <code className="bg-gray-100 px-1 py-0.5 rounded">ts</code> with current Unix timestamp (in milliseconds) to force entity updates
                </p>
              </div>
            </label>
          </div>
        </div>
      </div>

      {/* Field Mappings */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Field Mappings</h3>
        <p className="text-sm text-gray-600 mb-4">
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
      </div>

      {/* Batch Settings */}
      <div className="bg-white border rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold mb-4">Batch Settings</h3>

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

      {/* Action Buttons */}
      <div className="flex justify-between">
        <button
          onClick={() => setState('VALIDATION_REPORT')}
          className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
        >
          Back to Validation
        </button>
        <button
          onClick={handleProceed}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Preview Payloads →
        </button>
      </div>
    </div>
  );
}
