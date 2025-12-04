import { useState } from 'react';
import type { ComparisonItem } from '../../types/comparison';
import { Badge, RatingBar, FeatureIcon } from '../ui';
import './ItemCard.css';

interface ItemCardProps {
  item: ComparisonItem;
  isSelected: boolean;
  isExpanded: boolean;
  onToggleSelection: (id: string) => void;
  onToggleExpand: (id: string) => void;
  animationDelay?: number;
}

export function ItemCard({
  item,
  isSelected,
  isExpanded,
  onToggleSelection,
  onToggleExpand,
  animationDelay = 0,
}: ItemCardProps) {
  const [imageError, setImageError] = useState(false);

  const accentStyle = item.accentColor
    ? { '--card-accent': item.accentColor } as React.CSSProperties
    : {};

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleExpand(item.id);
    }
  };

  const handleCheckboxKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onToggleSelection(item.id);
    }
  };

  const metrics = item.metrics ? Object.entries(item.metrics) : [];
  const features = item.features ? Object.entries(item.features) : [];
  const hasDetails = metrics.length > 0 || features.length > 0 || item.highlights?.length || item.cons?.length;

  return (
    <article
      className={`item-card ${isSelected ? 'item-card--selected' : ''} ${
        isExpanded ? 'item-card--expanded' : ''
      }`}
      style={{
        ...accentStyle,
        animationDelay: `${animationDelay}ms`,
      }}
      role="article"
      aria-expanded={isExpanded}
    >
      {/* Selection Checkbox */}
      <div
        className="item-card__checkbox"
        role="checkbox"
        aria-checked={isSelected}
        tabIndex={0}
        onClick={() => onToggleSelection(item.id)}
        onKeyDown={handleCheckboxKeyDown}
      >
        <div className="item-card__checkbox-box">
          {isSelected && (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>

      {/* Card Header */}
      <div
        className="item-card__header"
        onClick={() => onToggleExpand(item.id)}
        onKeyDown={handleKeyDown}
        tabIndex={0}
        role="button"
        aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.name}`}
      >
        {/* Logo */}
        {item.logoUrl && !imageError && (
          <div className="item-card__logo">
            <img
              src={item.logoUrl}
              alt={`${item.name} logo`}
              onError={() => setImageError(true)}
            />
          </div>
        )}

        {/* Title & Badge */}
        <div className="item-card__title-section">
          <h3 className="item-card__name">{item.name}</h3>
          {item.badge && <Badge badge={item.badge} size="sm" />}
        </div>

        {/* Expand Arrow */}
        {hasDetails && (
          <div className={`item-card__expand ${isExpanded ? 'item-card__expand--open' : ''}`}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="item-card__description">{item.description}</p>

      {/* URL */}
      <a
        href={item.url}
        target="_blank"
        rel="noopener noreferrer"
        className="item-card__url"
        onClick={(e) => e.stopPropagation()}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path
            d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6M15 3h6v6M10 14L21 3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        {new URL(item.url.startsWith('http') ? item.url : `https://${item.url}`).hostname}
      </a>

      {/* Ideal For */}
      {item.idealFor && (
        <div className="item-card__ideal-for">
          <span className="item-card__ideal-for-label">Best for:</span>
          <span className="item-card__ideal-for-value">{item.idealFor}</span>
        </div>
      )}

      {/* Expanded Content */}
      {hasDetails && (
        <div className={`item-card__details ${isExpanded ? 'item-card__details--visible' : ''}`}>
          {/* Metrics */}
          {metrics.length > 0 && (
            <div className="item-card__metrics">
              <h4 className="item-card__section-title">Metrics</h4>
              <div className="item-card__metrics-list">
                {metrics.map(([key, value]) => (
                  <RatingBar key={key} label={key} value={value} size="sm" />
                ))}
              </div>
            </div>
          )}

          {/* Features */}
          {features.length > 0 && (
            <div className="item-card__features">
              <h4 className="item-card__section-title">Features</h4>
              <div className="item-card__features-list">
                {features.map(([key, value]) => (
                  <div key={key} className="item-card__feature">
                    <FeatureIcon value={value} label={key} size="sm" />
                    <span className="item-card__feature-label">{key}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Highlights */}
          {item.highlights && item.highlights.length > 0 && (
            <div className="item-card__highlights">
              <h4 className="item-card__section-title">Highlights</h4>
              <ul className="item-card__tags item-card__tags--success">
                {item.highlights.map((highlight, index) => (
                  <li key={index}>{highlight}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Cons */}
          {item.cons && item.cons.length > 0 && (
            <div className="item-card__cons">
              <h4 className="item-card__section-title">Considerations</h4>
              <ul className="item-card__tags item-card__tags--warning">
                {item.cons.map((con, index) => (
                  <li key={index}>{con}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
