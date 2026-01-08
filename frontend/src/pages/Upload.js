import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useDropzone } from 'react-dropzone';
import { Upload as UploadIcon, File, CheckCircle, XCircle, Loader } from 'lucide-react';
import { toast } from 'sonner';

const Upload = () => {
  const { uploadFile, uploads, fetchUploads } = useApp();
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);

  const onDrop = async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setUploading(true);
    setUploadStatus(null);

    try {
      const result = await uploadFile(file);
      setUploadStatus({ success: true, data: result });
      toast.success(`File "${file.name}" uploaded successfully!`);
      await fetchUploads();
    } catch (error) {
      setUploadStatus({ success: false, error: error.message });
      toast.error(`Upload failed: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
      'application/vnd.ms-excel': ['.xls'],
      'text/csv': ['.csv']
    },
    multiple: false,
    disabled: uploading
  });

  return (
    <div className="space-y-6" data-testid="upload-page">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">Upload Plant Data</h1>
        <p className="text-slate-400">
          Upload Excel or CSV files containing chiller plant operational data
        </p>
      </div>

      {/* Upload Zone */}
      <div
        {...getRootProps()}
        data-testid="upload-dropzone"
        className={`
          upload-zone p-12
          ${isDragActive ? 'active' : ''}
          ${uploading ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        `}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center justify-center text-center">
          <div className="p-4 rounded-full bg-slate-900 mb-4">
            <UploadIcon className="w-12 h-12 text-sky-400" />
          </div>
          
          {uploading ? (
            <>
              <Loader className="w-8 h-8 text-sky-500 animate-spin mb-3" />
              <p className="text-lg font-medium text-slate-200">Uploading and parsing...</p>
              <p className="text-sm text-slate-500 mt-1">This may take a few moments</p>
            </>
          ) : (
            <>
              <p className="text-lg font-medium text-slate-200 mb-2">
                {isDragActive ? 'Drop file here' : 'Drag & drop file here'}
              </p>
              <p className="text-sm text-slate-500 mb-4">or click to browse</p>
              <div className="flex gap-2 text-xs font-mono text-slate-600">
                <span>.xlsx</span>
                <span>•</span>
                <span>.xls</span>
                <span>•</span>
                <span>.csv</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Upload Status */}
      {uploadStatus && (
        <div
          data-testid="upload-status"
          className={`
            p-4 rounded-lg border flex items-start gap-3
            ${
              uploadStatus.success
                ? 'border-green-500/30 bg-green-500/10'
                : 'border-red-500/30 bg-red-500/10'
            }
          `}
        >
          {uploadStatus.success ? (
            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
          ) : (
            <XCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          )}
          
          <div className="flex-1">
            {uploadStatus.success ? (
              <>
                <p className="font-medium text-green-400 mb-2">Upload Successful</p>
                <div className="space-y-1 text-sm text-slate-300">
                  <p>File: <span className="font-mono">{uploadStatus.data.filename}</span></p>
                  <p>Sheets detected: {uploadStatus.data.sheets_detected.length}</p>
                  <p>Records: {uploadStatus.data.records_count}</p>
                  <p className="text-xs text-slate-500 mt-2">
                    Upload ID: {uploadStatus.data.id}
                  </p>
                </div>
              </>
            ) : (
              <>
                <p className="font-medium text-red-400 mb-1">Upload Failed</p>
                <p className="text-sm text-slate-300">{uploadStatus.error}</p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Upload History */}
      <div>
        <h2 className="text-2xl font-bold text-slate-100 mb-4">Upload History</h2>
        
        {uploads.length === 0 ? (
          <div className="p-8 rounded-lg border border-slate-800 bg-slate-950/50 text-center">
            <File className="w-12 h-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">No uploads yet</p>
            <p className="text-sm text-slate-600 mt-1">Upload your first file to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {uploads.map((upload) => (
              <div
                key={upload.id}
                data-testid={`upload-history-item-${upload.id}`}
                className="p-4 rounded-lg border border-slate-800 bg-slate-950/50 card-hover"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <File className="w-5 h-5 text-sky-400" />
                      <h3 className="font-medium text-slate-100">{upload.filename}</h3>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-500">Upload Time</p>
                        <p className="font-mono text-slate-300">
                          {new Date(upload.upload_time).toLocaleString()}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-500">Status</p>
                        <span className="inline-block px-2 py-1 rounded bg-green-500/20 text-green-400 text-xs font-medium">
                          {upload.status.toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="text-slate-500">Upload ID</p>
                        <p className="font-mono text-slate-300 text-xs">
                          {upload.id.substring(0, 8)}...
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* File Format Guidelines */}
      <div className="p-6 rounded-lg border border-slate-800 bg-slate-950/50">
        <h3 className="text-lg font-bold text-slate-100 mb-3">File Format Guidelines</h3>
        
        <div className="space-y-4 text-sm text-slate-400">
          <div>
            <p className="font-medium text-slate-300 mb-1">Supported Sheets:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Chiller data (name sheets as "CH 1", "CH 2", etc.)</li>
              <li>Pump data (name sheets as "Primary Pump", "Condenser Pump", etc.)</li>
              <li>Cooling Tower data (name sheets as "CT 1", "CT 2", etc.)</li>
              <li>Consumption/Energy data</li>
              <li>Baseline for M&V</li>
              <li>ROI/Financial data</li>
            </ul>
          </div>
          
          <div>
            <p className="font-medium text-slate-300 mb-1">Common Data Fields:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Timestamp/Date</li>
              <li>Load (RT/Tons)</li>
              <li>Power (kW)</li>
              <li>Temperatures (CHWS, CHWR, CWS, CWR)</li>
              <li>Flow rates</li>
              <li>Status</li>
            </ul>
          </div>
          
          <p className="text-xs text-slate-500 italic">
            The system will auto-detect sheet types and extract relevant data fields.
            Missing values will be handled gracefully.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Upload;
