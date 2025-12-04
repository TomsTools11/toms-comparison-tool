import './FloatingIndicator.css';

interface FloatingIndicatorProps {
  selectedCount: number;
  onScrollToComparison: () => void;
}

export function FloatingIndicator({ selectedCount, onScrollToComparison }: FloatingIndicatorProps) {
  if (selectedCount === 0) {
    return null;
  }

  return (
    <div className="floating-indicator" role="status" aria-live="polite">
      <div className="floating-indicator__content">
        <span className="floating-indicator__count">
          {selectedCount} item{selectedCount !== 1 ? 's' : ''} selected
        </span>
        {selectedCount >= 2 && (
          <button
            className="floating-indicator__button"
            onClick={onScrollToComparison}
            aria-label="View comparison"
          >
            View Comparison
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="floating-indicator__arrow"
            >
              <path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
