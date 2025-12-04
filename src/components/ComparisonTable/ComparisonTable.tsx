import type { ComparisonItem } from '../../types/comparison';
import { RatingBar, FeatureIcon, Button } from '../ui';
import './ComparisonTable.css';

interface ComparisonTableProps {
  items: ComparisonItem[];
  onClearSelection: () => void;
}

export function ComparisonTable({ items, onClearSelection }: ComparisonTableProps) {
  if (items.length < 2) {
    return (
      <div className="comparison-table__empty">
        <div className="comparison-table__empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p>Select at least 2 items to compare</p>
        <span className="comparison-table__empty-hint">
          Click the checkbox on any card to select it
        </span>
      </div>
    );
  }

  // Collect all unique metric and feature keys
  const allMetrics = new Set<string>();
  const allFeatures = new Set<string>();

  items.forEach((item) => {
    if (item.metrics) {
      Object.keys(item.metrics).forEach((key) => allMetrics.add(key));
    }
    if (item.features) {
      Object.keys(item.features).forEach((key) => allFeatures.add(key));
    }
  });

  const metricKeys = Array.from(allMetrics);
  const featureKeys = Array.from(allFeatures);

  return (
    <section className="comparison-table" id="comparison">
      <div className="comparison-table__header">
        <h2 className="comparison-table__title">Comparison</h2>
        <Button variant="ghost" size="sm" onClick={onClearSelection}>
          Clear Selection ({items.length})
        </Button>
      </div>

      <div className="comparison-table__wrapper">
        <table className="comparison-table__table">
          <thead>
            <tr>
              <th className="comparison-table__sticky-col">Attribute</th>
              {items.map((item) => (
                <th key={item.id}>
                  <div className="comparison-table__item-header">
                    <span className="comparison-table__item-name">{item.name}</span>
                    {item.badge && (
                      <span className={`comparison-table__badge comparison-table__badge--${item.badge.type}`}>
                        {item.badge.text}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {/* Description Row */}
            <tr>
              <td className="comparison-table__sticky-col">Description</td>
              {items.map((item) => (
                <td key={item.id}>
                  <p className="comparison-table__description">{item.description}</p>
                </td>
              ))}
            </tr>

            {/* URL Row */}
            <tr>
              <td className="comparison-table__sticky-col">Website</td>
              {items.map((item) => (
                <td key={item.id}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="comparison-table__link"
                  >
                    {new URL(item.url.startsWith('http') ? item.url : `https://${item.url}`).hostname}
                  </a>
                </td>
              ))}
            </tr>

            {/* Ideal For Row */}
            {items.some((item) => item.idealFor) && (
              <tr>
                <td className="comparison-table__sticky-col">Best For</td>
                {items.map((item) => (
                  <td key={item.id}>
                    {item.idealFor || <span className="comparison-table__empty-cell">-</span>}
                  </td>
                ))}
              </tr>
            )}

            {/* Metrics Section */}
            {metricKeys.length > 0 && (
              <>
                <tr className="comparison-table__section-header">
                  <td className="comparison-table__sticky-col" colSpan={items.length + 1}>
                    Metrics
                  </td>
                </tr>
                {metricKeys.map((key) => (
                  <tr key={key}>
                    <td className="comparison-table__sticky-col">{key}</td>
                    {items.map((item) => (
                      <td key={item.id}>
                        {item.metrics?.[key] ? (
                          <div className="comparison-table__metric">
                            <RatingBar label="" value={item.metrics[key]} showValue={true} size="sm" />
                          </div>
                        ) : (
                          <span className="comparison-table__empty-cell">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            )}

            {/* Features Section */}
            {featureKeys.length > 0 && (
              <>
                <tr className="comparison-table__section-header">
                  <td className="comparison-table__sticky-col" colSpan={items.length + 1}>
                    Features
                  </td>
                </tr>
                {featureKeys.map((key) => (
                  <tr key={key}>
                    <td className="comparison-table__sticky-col">{key}</td>
                    {items.map((item) => (
                      <td key={item.id}>
                        {item.features?.[key] !== undefined ? (
                          <FeatureIcon value={item.features[key]} label={key} />
                        ) : (
                          <span className="comparison-table__empty-cell">-</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </>
            )}

            {/* Highlights Section */}
            {items.some((item) => item.highlights?.length) && (
              <tr>
                <td className="comparison-table__sticky-col">Highlights</td>
                {items.map((item) => (
                  <td key={item.id}>
                    {item.highlights && item.highlights.length > 0 ? (
                      <ul className="comparison-table__list comparison-table__list--success">
                        {item.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="comparison-table__empty-cell">-</span>
                    )}
                  </td>
                ))}
              </tr>
            )}

            {/* Cons Section */}
            {items.some((item) => item.cons?.length) && (
              <tr>
                <td className="comparison-table__sticky-col">Considerations</td>
                {items.map((item) => (
                  <td key={item.id}>
                    {item.cons && item.cons.length > 0 ? (
                      <ul className="comparison-table__list comparison-table__list--warning">
                        {item.cons.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    ) : (
                      <span className="comparison-table__empty-cell">-</span>
                    )}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
