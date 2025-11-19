import { useEffect, useState } from 'react';
import Editor from '@monaco-editor/react';
import { useWorkflowStore } from '../stores/workflowStore';
import { FileParser } from '../services/fileParser';
import type { RawPreview as RawPreviewType, ViewMode } from '../types';

export function RawPreview() {
  const { rawFile, setState, setParsingConfig } = useWorkflowStore();
  const [preview, setPreview] = useState<RawPreviewType | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('spreadsheet');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!rawFile) return;

    const loadPreview = async () => {
      try {
        setLoading(true);
        setError(null);

        // Detect file type
        const ext = rawFile.name.toLowerCase().split('.').pop();
        const fileType = ext === 'csv' ? 'csv' : ext === 'json' ? 'json' : 'excel';

        const parsed = await FileParser.parseFile(rawFile, fileType);
        setPreview(parsed);
        setViewMode(parsed.mode);

        // Update parsing config with detected file type
        setParsingConfig({ fileType });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to parse file');
      } finally {
        setLoading(false);
      }
    };

    loadPreview();
  }, [rawFile, setParsingConfig]);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const handleProceed = () => {
    setState('PARSING_CONFIG');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-600">Loading file preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="px-6 py-6">
        <div className="bg-red-50 border border-red-200 rounded p-4">
          <p className="text-sm text-red-600">{error}</p>
        </div>
        <button
          onClick={() => setState('FILE_UPLOAD')}
          className="mt-4 px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
        >
          Back to Upload
        </button>
      </div>
    );
  }

  if (!preview) return null;

  const displayContent =
    viewMode === 'code-editor'
      ? FileParser.convertToCodeView(preview)
      : FileParser.convertToSpreadsheetView(preview);

  return (
    <div className="px-6 py-6 with-sticky-footer">
      {/* Header with actions */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Raw File Preview</h2>
          <p className="text-sm text-gray-500 mt-1">
            {preview.fileName} • {(preview.fileSize / 1024).toFixed(2)} KB • {preview.totalRows} rows
            {preview.preview && ' (showing first 1000)'}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => handleViewModeChange('spreadsheet')}
            className={`px-3 py-1.5 text-sm rounded ${
              viewMode === 'spreadsheet'
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Spreadsheet View
          </button>
          <button
            onClick={() => handleViewModeChange('code-editor')}
            className={`px-3 py-1.5 text-sm rounded ${
              viewMode === 'code-editor'
                ? 'bg-blue-600 text-white'
                : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Code Editor
          </button>
        </div>
      </div>

      {/* Full-width preview area */}
      <div className="border border-gray-200 rounded overflow-hidden bg-white">
        {viewMode === 'code-editor' ? (
          <Editor
            height="calc(100vh - 300px)"
            language={preview.fileType === 'json' ? 'json' : 'plaintext'}
            value={displayContent as string}
            options={{
              readOnly: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 13,
              lineNumbers: 'on',
            }}
            theme="vs-light"
          />
        ) : (
          <div className="overflow-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th className="sticky top-0 bg-gray-50">#</th>
                  {(displayContent as any[][])[0]?.map((_, colIdx) => (
                    <th key={colIdx} className="sticky top-0 bg-gray-50">
                      Col {colIdx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(displayContent as any[][]).map((row, rowIdx) => (
                  <tr key={rowIdx}>
                    <td className="text-gray-500">{rowIdx + 1}</td>
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="max-w-xs truncate">
                        {String(cell ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {preview.preview && (
              <div className="px-4 py-3 text-center text-xs text-gray-500 border-t border-gray-100">
                Showing first 1000 rows of {preview.totalRows}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Sticky Actions Footer */}
      <div className="sticky-footer">
        <div className="content-wrapper">
          <div className="px-6 py-4 flex justify-between">
            <button
              onClick={() => setState('FILE_UPLOAD')}
              className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
            >
              Back
            </button>
            <button
              onClick={handleProceed}
              className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Configure Parsing →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
