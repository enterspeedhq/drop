import { useEffect, useState, useRef } from 'react';
import { useWorkflowStore } from '../stores/workflowStore';
import { IngestionEngine } from '../services/ingestionEngine';
import type { IngestionProgress as IngestionProgressType, IngestionRecord } from '../types';

export function IngestionProgress() {
  const { transformResult, ingestionConfig, setState } = useWorkflowStore();
  const [progress, setProgress] = useState<IngestionProgressType | null>(null);
  const [records, setRecords] = useState<IngestionRecord[]>([]);
  const [status, setStatus] = useState<'running' | 'paused' | 'completed' | 'cancelled'>('running');
  const [showFailedOnly, setShowFailedOnly] = useState(false);
  const engineRef = useRef<IngestionEngine | null>(null);

  useEffect(() => {
    if (!transformResult || !ingestionConfig) return;

    const engine = new IngestionEngine(
      ingestionConfig,
      transformResult.parsedData,
      (newProgress, newRecords) => {
        setProgress(newProgress);
        setRecords(newRecords);

        // Check if completed
        const total = newProgress.completed + newProgress.failed;
        if (total === newProgress.total && newProgress.inProgress === 0) {
          setStatus('completed');
        }
      }
    );

    engineRef.current = engine;

    // Start ingestion
    engine.start();

    return () => {
      if (engineRef.current) {
        engineRef.current.cancel();
      }
    };
  }, [transformResult, ingestionConfig]);

  const handlePause = () => {
    if (engineRef.current) {
      engineRef.current.pause();
      setStatus('paused');
    }
  };

  const handleResume = () => {
    if (engineRef.current) {
      engineRef.current.resume();
      setStatus('running');
    }
  };

  const handleCancel = () => {
    if (engineRef.current) {
      engineRef.current.cancel();
      setStatus('cancelled');
    }
  };

  const handleRetryFailed = async () => {
    if (engineRef.current) {
      setStatus('running');
      await engineRef.current.retryFailed();
    }
  };

  const handleExportFailed = () => {
    const failedRecords = records.filter((r) => r.status === 'failed');
    const csv = failedRecords
      .map((r) => `${r.rowIndex},"${r.error || 'Unknown error'}","${JSON.stringify(r.payload).replace(/"/g, '""')}"`)
      .join('\n');

    const blob = new Blob([`Row,Error,Payload\n${csv}`], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'failed-ingestions.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!progress) {
    return (
      <div className="px-6 py-16">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto mb-3"></div>
          <p className="text-sm text-gray-600">Initializing ingestion...</p>
        </div>
      </div>
    );
  }

  const progressPercentage = ((progress.completed + progress.failed) / progress.total) * 100;
  const successRate = progress.completed / (progress.completed + progress.failed || 1) * 100;
  const failedRecords = records.filter((r) => r.status === 'failed');
  const displayRecords = showFailedOnly ? failedRecords : records;

  return (
    <div className="px-6 py-6 with-sticky-footer">
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {status === 'completed' ? 'Ingestion Complete' : 'Ingestion in Progress'}
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          {status === 'running' && 'Processing your data...'}
          {status === 'paused' && 'Ingestion paused'}
          {status === 'completed' && 'All records have been processed'}
          {status === 'cancelled' && 'Ingestion cancelled'}
        </p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white border border-gray-200 rounded p-4 mb-4">
        <div className="mb-4">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Overall Progress</span>
            <span className="text-gray-600">
              {progress.completed + progress.failed} / {progress.total} ({progressPercentage.toFixed(1)}%)
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
            <div className="flex h-full">
              <div
                className="bg-green-500 transition-all duration-300"
                style={{ width: `${(progress.completed / progress.total) * 100}%` }}
              />
              <div
                className="bg-red-500 transition-all duration-300"
                style={{ width: `${(progress.failed / progress.total) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-4 gap-4 text-sm">
          <div>
            <div className="text-gray-600">Successful</div>
            <div className="text-2xl font-bold text-green-600">{progress.completed}</div>
            <div className="text-xs text-gray-500">{successRate.toFixed(1)}% success</div>
          </div>
          <div>
            <div className="text-gray-600">Failed</div>
            <div className="text-2xl font-bold text-red-600">{progress.failed}</div>
          </div>
          <div>
            <div className="text-gray-600">In Progress</div>
            <div className="text-2xl font-bold text-blue-600">{progress.inProgress}</div>
          </div>
          <div>
            <div className="text-gray-600">Remaining</div>
            <div className="text-2xl font-bold text-gray-600">
              {progress.total - progress.completed - progress.failed}
            </div>
          </div>
        </div>

        {/* Performance Stats */}
        {status === 'running' && (
          <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-sm">
            <div>
              <div className="text-gray-600">Speed</div>
              <div className="font-semibold">{progress.itemsPerSecond.toFixed(1)} records/sec</div>
            </div>
            <div>
              <div className="text-gray-600">Current Batch</div>
              <div className="font-semibold">
                {progress.currentBatch} / {progress.totalBatches}
              </div>
            </div>
            <div>
              <div className="text-gray-600">Est. Time Remaining</div>
              <div className="font-semibold">
                {progress.estimatedTimeRemaining > 0
                  ? `${Math.floor(progress.estimatedTimeRemaining / 60)}m ${progress.estimatedTimeRemaining % 60}s`
                  : 'Calculating...'}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Buttons */}
      {status !== 'completed' && status !== 'cancelled' && (
        <div className="flex gap-2 mb-4">
          {status === 'running' ? (
            <button
              onClick={handlePause}
              className="px-6 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700"
            >
              Pause
            </button>
          ) : (
            <button
              onClick={handleResume}
              className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Resume
            </button>
          )}
          <button
            onClick={handleCancel}
            className="px-6 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Failed Records Section */}
      {progress.failed > 0 && (
        <div className="bg-red-50 border border-red-200 rounded p-4 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-red-900">
              Failed Records ({progress.failed})
            </h3>
            <div className="flex gap-2">
              <button
                onClick={handleExportFailed}
                className="text-sm px-4 py-2 border border-red-600 text-red-600 rounded hover:bg-red-100"
              >
                Export Failed
              </button>
              {status === 'completed' && (
                <button
                  onClick={handleRetryFailed}
                  className="text-sm px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                >
                  Retry All Failed
                </button>
              )}
            </div>
          </div>

          <div className="max-h-96 overflow-y-auto">
            <table className="w-full text-sm">
              <thead className="bg-red-100 sticky top-0">
                <tr>
                  <th className="px-4 py-2 text-left">Row</th>
                  <th className="px-4 py-2 text-left">Error</th>
                  <th className="px-4 py-2 text-left">Attempts</th>
                </tr>
              </thead>
              <tbody>
                {failedRecords.slice(0, 50).map((record) => (
                  <tr key={record.id} className="border-t border-red-200">
                    <td className="px-4 py-2">{record.rowIndex + 1}</td>
                    <td className="px-4 py-2 text-red-700">{record.error || 'Unknown error'}</td>
                    <td className="px-4 py-2">{record.attempts}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {failedRecords.length > 50 && (
              <div className="p-4 text-center text-gray-600 text-sm">
                Showing first 50 of {failedRecords.length} failed records
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Activity Log */}
      <div className="bg-white border border-gray-200 rounded p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Record Status</h3>
          <button
            onClick={() => setShowFailedOnly(!showFailedOnly)}
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            {showFailedOnly ? 'Show All' : 'Show Failed Only'}
          </button>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 sticky top-0">
              <tr>
                <th className="px-4 py-2 text-left">Row</th>
                <th className="px-4 py-2 text-left">Status</th>
                <th className="px-4 py-2 text-left">Details</th>
              </tr>
            </thead>
            <tbody>
              {displayRecords.slice(0, 100).map((record) => (
                <tr key={record.id} className="border-t">
                  <td className="px-4 py-2">{record.rowIndex + 1}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        record.status === 'success'
                          ? 'bg-green-100 text-green-700'
                          : record.status === 'failed'
                          ? 'bg-red-100 text-red-700'
                          : record.status === 'retrying'
                          ? 'bg-yellow-100 text-yellow-700'
                          : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-gray-600 truncate max-w-md">
                    {record.error || '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {displayRecords.length > 100 && (
            <div className="p-4 text-center text-gray-600 text-sm">
              Showing first 100 of {displayRecords.length} records
            </div>
          )}
        </div>
      </div>

      {/* Sticky Actions Footer - Only on completion */}
      {status === 'completed' && (
        <div className="sticky-footer">
          <div className="content-wrapper">
            <div className="px-6 py-4 flex justify-between items-center">
              <button
                onClick={() => setState('FILE_UPLOAD')}
                className="px-4 py-2 text-sm border border-gray-300 rounded hover:bg-gray-50"
              >
                Start New Ingestion
              </button>
              <div className="text-sm text-gray-600">
                {progress.failed === 0
                  ? 'All records ingested successfully!'
                  : `${progress.completed} succeeded, ${progress.failed} failed`}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
