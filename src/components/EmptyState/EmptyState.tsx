import { Button } from '../ui';
import './EmptyState.css';

interface EmptyStateProps {
  onUploadClick: () => void;
}

export function EmptyState({ onUploadClick }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path
            d="M9 17H7A5 5 0 017 7h2M15 7h2a5 5 0 010 10h-2M8 12h8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <h2 className="empty-state__title">No items to compare</h2>
      <p className="empty-state__description">
        Upload a CSV file to start comparing products, services, or any items side by side.
      </p>

      <Button
        variant="primary"
        size="lg"
        onClick={onUploadClick}
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path
              d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        }
      >
        Upload CSV
      </Button>

      <div className="empty-state__help">
        <h4>CSV Format</h4>
        <div className="empty-state__format">
          <div className="empty-state__column">
            <span className="empty-state__column-label">Required:</span>
            <code>name</code>
            <code>description</code>
            <code>url</code>
          </div>
          <div className="empty-state__column">
            <span className="empty-state__column-label">Optional:</span>
            <code>highlights</code>
            <code>cons</code>
            <code>metrics (1-5)</code>
          </div>
        </div>
      </div>
    </div>
  );
}
