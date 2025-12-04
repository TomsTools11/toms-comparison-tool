import type { ComparisonItem } from '../../types/comparison';
import './StatsBar.css';

interface StatsBarProps {
  items: ComparisonItem[];
  selectedCount: number;
}

export function StatsBar({ items, selectedCount }: StatsBarProps) {
  // Calculate average metric score
  const calculateAverageMetric = (): number | null => {
    const allMetrics: number[] = [];
    items.forEach((item) => {
      if (item.metrics) {
        Object.values(item.metrics).forEach((value) => {
          allMetrics.push(value);
        });
      }
    });

    if (allMetrics.length === 0) return null;
    return allMetrics.reduce((a, b) => a + b, 0) / allMetrics.length;
  };

  // Find top performer (highest average metric)
  const findTopPerformer = (): string | null => {
    if (items.length === 0) return null;

    let topName: string | null = null;
    let topAvg = 0;

    items.forEach((item) => {
      if (item.metrics) {
        const values = Object.values(item.metrics);
        if (values.length > 0) {
          const avg = values.reduce((a, b) => a + b, 0) / values.length;
          if (avg > topAvg) {
            topAvg = avg;
            topName = item.name;
          }
        }
      }
    });

    return topName;
  };

  // Count total features available
  const countFeatures = (): number => {
    const allFeatures = new Set<string>();
    items.forEach((item) => {
      if (item.features) {
        Object.keys(item.features).forEach((key) => allFeatures.add(key));
      }
    });
    return allFeatures.size;
  };

  const avgMetric = calculateAverageMetric();
  const topPerformer = findTopPerformer();
  const featureCount = countFeatures();

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="stats-bar">
      <div className="stats-bar__stat">
        <span className="stats-bar__value">{items.length}</span>
        <span className="stats-bar__label">Total Items</span>
      </div>

      <div className="stats-bar__stat stats-bar__stat--blue">
        <span className="stats-bar__value">{selectedCount}</span>
        <span className="stats-bar__label">Selected</span>
      </div>

      {avgMetric !== null && (
        <div className="stats-bar__stat stats-bar__stat--green">
          <span className="stats-bar__value">{avgMetric.toFixed(1)}</span>
          <span className="stats-bar__label">Avg Score</span>
        </div>
      )}

      {topPerformer && (
        <div className="stats-bar__stat stats-bar__stat--gold">
          <span className="stats-bar__value stats-bar__value--text">{topPerformer}</span>
          <span className="stats-bar__label">Top Performer</span>
        </div>
      )}

      {featureCount > 0 && (
        <div className="stats-bar__stat stats-bar__stat--purple">
          <span className="stats-bar__value">{featureCount}</span>
          <span className="stats-bar__label">Features Tracked</span>
        </div>
      )}
    </div>
  );
}
