import type { ComparisonItem } from '../../types/comparison';
import { ItemCard } from '../ItemCard';
import { EmptyState } from '../EmptyState';
import './ItemGrid.css';

interface ItemGridProps {
  items: ComparisonItem[];
  selectedIds: string[];
  expandedId: string | null;
  loading?: boolean;
  onToggleSelection: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onUploadClick: () => void;
}

export function ItemGrid({
  items,
  selectedIds,
  expandedId,
  loading = false,
  onToggleSelection,
  onToggleExpand,
  onUploadClick,
}: ItemGridProps) {
  if (loading) {
    return (
      <div className="item-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="item-grid__skeleton">
            <div className="item-grid__skeleton-header">
              <div className="item-grid__skeleton-avatar" />
              <div className="item-grid__skeleton-title" />
            </div>
            <div className="item-grid__skeleton-line" />
            <div className="item-grid__skeleton-line item-grid__skeleton-line--short" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return <EmptyState onUploadClick={onUploadClick} />;
  }

  return (
    <div className="item-grid">
      {items.map((item, index) => (
        <ItemCard
          key={item.id}
          item={item}
          isSelected={selectedIds.includes(item.id)}
          isExpanded={expandedId === item.id}
          onToggleSelection={onToggleSelection}
          onToggleExpand={onToggleExpand}
          animationDelay={index * 50}
        />
      ))}
    </div>
  );
}
