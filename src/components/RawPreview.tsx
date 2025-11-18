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
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading file preview...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-8">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
        <button
          onClick={() => setState('FILE_UPLOAD')}
          className="mt-4 px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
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
    <div className="max-w-6xl mx-auto p-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold">Raw File Preview</h2>
            <p className="text-gray-600 text-sm mt-1">
              {preview.fileName} • {(preview.fileSize / 1024).toFixed(2)} KB • {preview.totalRows} rows
              {preview.preview && ' (showing first 1000)'}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleViewModeChange('spreadsheet')}
              className={`px-4 py-2 rounded ${
                viewMode === 'spreadsheet'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              Spreadsheet View
            </button>
            <button
              onClick={() => handleViewModeChange('code-editor')}
              className={`px-4 py-2 rounded ${
                viewMode === 'code-editor'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 hover:bg-gray-300'
              }`}
            >
              Code Editor
            </button>
          </div>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
        {viewMode === 'code-editor' ? (
          <Editor
            height="500px"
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
          <div className="overflow-auto max-h-[500px]">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left font-medium text-gray-600 border-r">#</th>
                  {(displayContent as any[][])[0]?.map((_, colIdx) => (
                    <th
                      key={colIdx}
                      className="px-4 py-2 text-left font-medium text-gray-600 border-r"
                    >
                      Col {colIdx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(displayContent as any[][]).slice(0, 100).map((row, rowIdx) => (
                  <tr key={rowIdx} className="border-t hover:bg-gray-50">
                    <td className="px-4 py-2 text-gray-500 border-r">{rowIdx + 1}</td>
                    {row.map((cell, cellIdx) => (
                      <td key={cellIdx} className="px-4 py-2 border-r max-w-xs truncate">
                        {String(cell ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {(displayContent as any[][]).length > 100 && (
              <div className="p-4 text-center text-gray-500 text-sm">
                Showing first 100 rows of {(displayContent as any[][]).length}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => setState('FILE_UPLOAD')}
          className="px-6 py-2 border border-gray-300 rounded hover:bg-gray-50"
        >
          Back
        </button>
        <button
          onClick={handleProceed}
          className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Configure Parsing →
        </button>
      </div>
    </div>
  );
}
