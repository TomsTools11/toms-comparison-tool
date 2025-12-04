import './RatingBar.css';

interface RatingBarProps {
  label: string;
  value: number; // 1-5
  showValue?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

function getScoreColor(value: number): string {
  if (value >= 4.5) return 'excellent';
  if (value >= 3.5) return 'good';
  if (value >= 2.5) return 'average';
  return 'poor';
}

export function RatingBar({ label, value, showValue = true, size = 'md' }: RatingBarProps) {
  const percentage = (value / 5) * 100;
  const colorClass = getScoreColor(value);

  return (
    <div className={`rating-bar rating-bar--${size}`}>
      <div className="rating-bar__header">
        <span className="rating-bar__label">{label}</span>
        {showValue && (
          <span className={`rating-bar__value rating-bar__value--${colorClass}`}>
            {value.toFixed(1)}
          </span>
        )}
      </div>
      <div className="rating-bar__track">
        <div
          className={`rating-bar__fill rating-bar__fill--${colorClass}`}
          style={{ width: `${percentage}%` }}
          role="progressbar"
          aria-valuenow={value}
          aria-valuemin={1}
          aria-valuemax={5}
          aria-label={`${label}: ${value} out of 5`}
        />
      </div>
    </div>
  );
}
