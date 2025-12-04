import { useState, useRef, useCallback, type DragEvent, type ChangeEvent } from 'react';
import { Button } from '../ui';
import { processCSVUpload } from '../../services/csvService';
import type { ComparisonItem, UploadState } from '../../types/comparison';
import './CSVUpload.css';

interface CSVUploadProps {
  onUploadComplete: (items: ComparisonItem[]) => Promise<void>;
  onClose?: () => void;
}

export function CSVUpload({ onUploadComplete, onClose }: CSVUploadProps) {
  const [uploadState, setUploadState] = useState<UploadState>({
    status: 'idle',
    progress: 0,
    error: null,
    itemCount: 0,
  });
  const [isDragging, setIsDragging] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [validationWarnings, setValidationWarnings] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetState = useCallback(() => {
    setUploadState({
      status: 'idle',
      progress: 0,
      error: null,
      itemCount: 0,
    });
    setValidationErrors([]);
    setValidationWarnings([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      resetState();
      setUploadState((prev) => ({ ...prev, status: 'parsing', progress: 20 }));

      try {
        // Process the CSV file
        setUploadState((prev) => ({ ...prev, status: 'validating', progress: 40 }));
        const { items, validation } = await processCSVUpload(file);

        if (!validation.valid) {
          setValidationErrors(validation.errors);
          setUploadState((prev) => ({
            ...prev,
            status: 'error',
            error: 'CSV validation failed',
          }));
          return;
        }

        if (validation.warnings && validation.warnings.length > 0) {
          setValidationWarnings(validation.warnings);
        }

        // Save to database
        setUploadState((prev) => ({ ...prev, status: 'saving', progress: 70 }));
        await onUploadComplete(items);

        setUploadState({
          status: 'success',
          progress: 100,
          error: null,
          itemCount: items.length,
        });
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Upload failed';
        setUploadState({
          status: 'error',
          progress: 0,
          error: errorMessage,
          itemCount: 0,
        });
      }
    },
    [onUploadComplete, resetState]
  );

  const handleDragOver = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: DragEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleFileChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
        handleFile(files[0]);
      }
    },
    [handleFile]
  );

  const handleButtonClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const isProcessing = ['parsing', 'validating', 'saving'].includes(uploadState.status);

  return (
    <div className="csv-upload">
      <div className="csv-upload__header">
        <h2 className="csv-upload__title">Upload CSV</h2>
        {onClose && (
          <button className="csv-upload__close" onClick={onClose} aria-label="Close">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>

      <div
        className={`csv-upload__dropzone ${isDragging ? 'csv-upload__dropzone--active' : ''} ${
          uploadState.status === 'error' ? 'csv-upload__dropzone--error' : ''
        } ${uploadState.status === 'success' ? 'csv-upload__dropzone--success' : ''}`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        role="button"
        tabIndex={0}
        aria-label="Drop CSV file here or click to select"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          className="csv-upload__input"
          aria-hidden="true"
        />

        {uploadState.status === 'idle' && (
          <>
            <div className="csv-upload__icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path
                  d="M7 18a4 4 0 01-.88-7.903A5 5 0 1115.9 6h.1a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="csv-upload__text">
              Drag and drop your CSV file here
              <br />
              <span className="csv-upload__text--muted">or click to select a file</span>
            </p>
            <Button variant="secondary" size="sm" onClick={handleButtonClick}>
              Select File
            </Button>
          </>
        )}

        {isProcessing && (
          <div className="csv-upload__processing">
            <div className="csv-upload__spinner" />
            <p className="csv-upload__status">
              {uploadState.status === 'parsing' && 'Parsing CSV...'}
              {uploadState.status === 'validating' && 'Validating data...'}
              {uploadState.status === 'saving' && 'Saving to database...'}
            </p>
            <div className="csv-upload__progress">
              <div
                className="csv-upload__progress-bar"
                style={{ width: `${uploadState.progress}%` }}
              />
            </div>
          </div>
        )}

        {uploadState.status === 'success' && (
          <div className="csv-upload__success">
            <div className="csv-upload__success-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="csv-upload__success-text">
              Successfully uploaded <strong>{uploadState.itemCount}</strong> items
            </p>
            <Button variant="secondary" size="sm" onClick={resetState}>
              Upload Another
            </Button>
          </div>
        )}

        {uploadState.status === 'error' && (
          <div className="csv-upload__error">
            <div className="csv-upload__error-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M15 9l-6 6M9 9l6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="csv-upload__error-text">{uploadState.error}</p>
            <Button variant="secondary" size="sm" onClick={resetState}>
              Try Again
            </Button>
          </div>
        )}
      </div>

      {validationErrors.length > 0 && (
        <div className="csv-upload__errors">
          <h4>Validation Errors</h4>
          <ul>
            {validationErrors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      {validationWarnings.length > 0 && (
        <div className="csv-upload__warnings">
          <h4>Warnings</h4>
          <ul>
            {validationWarnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="csv-upload__help">
        <h4>CSV Format Requirements</h4>
        <p>
          <strong>Required columns:</strong> name, description, url
        </p>
        <p>
          <strong>Optional:</strong> highlights, cons, ideal_for, accent_color, badge_type,
          badge_text
        </p>
        <p>
          Any numeric columns (1-5) become metrics. Boolean columns (true/false) become features.
        </p>
      </div>
    </div>
  );
}
