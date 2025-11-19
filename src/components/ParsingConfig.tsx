import { useWorkflowStore } from '../stores/workflowStore';

export function ParsingConfig() {
  const { parsingConfig, setParsingConfig, setState } = useWorkflowStore();

  const handleApplyParsing = () => {
    setState('TRANSFORMING');
  };

  return (
    <div className="px-6 py-6 with-sticky-footer">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">Configure Parsing Settings</h2>
        <p className="text-sm text-gray-500 mt-1">
          Adjust how your file should be parsed
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded p-4 space-y-4">
        {parsingConfig.fileType === 'csv' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">CSV Options</h3>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={parsingConfig.csv.hasHeaders}
                  onChange={(e) =>
                    setParsingConfig({
                      csv: { ...parsingConfig.csv, hasHeaders: e.target.checked },
                    })
                  }
                  className="rounded"
                />
                <span>First row contains headers</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Delimiter</label>
              <select
                value={parsingConfig.csv.delimiter}
                onChange={(e) =>
                  setParsingConfig({
                    csv: { ...parsingConfig.csv, delimiter: e.target.value as any },
                  })
                }
                className="border rounded px-3 py-2 w-full max-w-xs"
              >
                <option value=",">Comma (,)</option>
                <option value=";">Semicolon (;)</option>
                <option value="\t">Tab</option>
                <option value="auto">Auto-detect</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Skip Rows</label>
              <input
                type="number"
                min="0"
                value={parsingConfig.csv.skipRows}
                onChange={(e) =>
                  setParsingConfig({
                    csv: { ...parsingConfig.csv, skipRows: parseInt(e.target.value) || 0 },
                  })
                }
                className="border rounded px-3 py-2 w-full max-w-xs"
              />
              <p className="text-xs text-gray-500 mt-1">Number of rows to skip from the top</p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Encoding</label>
              <select
                value={parsingConfig.csv.encoding}
                onChange={(e) =>
                  setParsingConfig({
                    csv: { ...parsingConfig.csv, encoding: e.target.value },
                  })
                }
                className="border rounded px-3 py-2 w-full max-w-xs"
              >
                <option value="utf-8">UTF-8</option>
                <option value="latin1">Latin-1</option>
                <option value="windows-1252">Windows-1252</option>
              </select>
            </div>
          </div>
        )}

        {parsingConfig.fileType === 'json' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">JSON Options</h3>

            <div>
              <label className="block text-sm font-medium mb-2">Root Path (JSONPath)</label>
              <input
                type="text"
                value={parsingConfig.json.rootPath}
                onChange={(e) =>
                  setParsingConfig({
                    json: { ...parsingConfig.json, rootPath: e.target.value },
                  })
                }
                placeholder="e.g., data.items"
                className="border rounded px-3 py-2 w-full"
              />
              <p className="text-xs text-gray-500 mt-1">
                Path to array in JSON (leave empty if root is array)
              </p>
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={parsingConfig.json.flattenNested}
                  onChange={(e) =>
                    setParsingConfig({
                      json: { ...parsingConfig.json, flattenNested: e.target.checked },
                    })
                  }
                  className="rounded"
                />
                <span>Flatten nested objects</span>
              </label>
              <p className="text-xs text-gray-500 mt-1 ml-6">
                Convert nested properties to flat structure (e.g., user.name → user_name)
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Array Handling</label>
              <select
                value={parsingConfig.json.arrayHandling}
                onChange={(e) =>
                  setParsingConfig({
                    json: { ...parsingConfig.json, arrayHandling: e.target.value as any },
                  })
                }
                className="border rounded px-3 py-2 w-full max-w-xs"
              >
                <option value="rows">Each array item is a row</option>
                <option value="single-object">Treat as single object</option>
              </select>
            </div>
          </div>
        )}

        {parsingConfig.fileType === 'excel' && (
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Excel Options</h3>

            <div>
              <label className="block text-sm font-medium mb-2">Sheet Name</label>
              <input
                type="text"
                value={parsingConfig.excel.sheetName}
                onChange={(e) =>
                  setParsingConfig({
                    excel: { ...parsingConfig.excel, sheetName: e.target.value },
                  })
                }
                placeholder="Leave empty for first sheet"
                className="border rounded px-3 py-2 w-full"
              />
            </div>

            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={parsingConfig.excel.hasHeaders}
                  onChange={(e) =>
                    setParsingConfig({
                      excel: { ...parsingConfig.excel, hasHeaders: e.target.checked },
                    })
                  }
                  className="rounded"
                />
                <span>First row contains headers</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Header Row</label>
              <input
                type="number"
                min="1"
                value={parsingConfig.excel.headerRow}
                onChange={(e) =>
                  setParsingConfig({
                    excel: { ...parsingConfig.excel, headerRow: parseInt(e.target.value) || 1 },
                  })
                }
                className="border rounded px-3 py-2 w-full max-w-xs"
              />
              <p className="text-xs text-gray-500 mt-1">Which row number is the header</p>
            </div>
          </div>
        )}
      </div>

      {/* Sticky Actions Footer */}
      <div className="sticky-footer">
        <div className="content-wrapper">
          <div className="px-6 py-4 flex justify-between">
            <button
              onClick={() => setState('RAW_PREVIEW')}
              className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              Back to Preview
            </button>
            <button
              onClick={handleApplyParsing}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Apply & Transform to JSON →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
