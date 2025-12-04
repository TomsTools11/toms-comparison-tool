import { useState, useCallback, useMemo } from 'react';
import type { ComparisonItem } from './types/comparison';
import { useProducts } from './hooks/useProducts';
import {
  DashboardHeader,
  ItemGrid,
  ComparisonTable,
  FloatingIndicator,
  StatsBar,
  CSVUpload,
} from './components';
import './App.css';

function App() {
  const { products, loading, error, replaceAll } = useProducts();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  // Selected items for comparison
  const selectedItems = useMemo(() => {
    return products.filter((item) => selectedIds.includes(item.id));
  }, [products, selectedIds]);

  // Handle CSV upload
  const handleUploadComplete = useCallback(
    async (items: ComparisonItem[]) => {
      await replaceAll(items);
      setSelectedIds([]);
      setExpandedId(null);
      setIsUploadModalOpen(false);
    },
    [replaceAll]
  );

  // Toggle item selection
  const handleToggleSelection = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }, []);

  // Toggle item expansion
  const handleToggleExpand = useCallback((id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  }, []);

  // Clear all selections
  const handleClearSelection = useCallback(() => {
    setSelectedIds([]);
  }, []);

  // Scroll to comparison section
  const handleScrollToComparison = useCallback(() => {
    const element = document.getElementById('comparison');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Open upload modal
  const handleUploadClick = useCallback(() => {
    setIsUploadModalOpen(true);
  }, []);

  // Close upload modal
  const handleCloseUpload = useCallback(() => {
    setIsUploadModalOpen(false);
  }, []);

  return (
    <div className="app">
      <DashboardHeader
        itemCount={products.length}
        onUploadClick={handleUploadClick}
      />

      <main className="app__main">
        <div className="container">
          {/* Error Display */}
          {error && (
            <div className="app__error" role="alert">
              <p>Error: {error.message}</p>
              <button onClick={() => window.location.reload()}>Retry</button>
            </div>
          )}

          {/* Stats Bar */}
          <StatsBar items={products} selectedCount={selectedIds.length} />

          {/* Item Grid */}
          <ItemGrid
            items={products}
            selectedIds={selectedIds}
            expandedId={expandedId}
            loading={loading}
            onToggleSelection={handleToggleSelection}
            onToggleExpand={handleToggleExpand}
            onUploadClick={handleUploadClick}
          />

          {/* Comparison Table */}
          <ComparisonTable
            items={selectedItems}
            onClearSelection={handleClearSelection}
          />
        </div>
      </main>

      {/* Floating Selection Indicator */}
      <FloatingIndicator
        selectedCount={selectedIds.length}
        onScrollToComparison={handleScrollToComparison}
      />

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="app__modal-overlay" onClick={handleCloseUpload}>
          <div
            className="app__modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="upload-modal-title"
          >
            <CSVUpload
              onUploadComplete={handleUploadComplete}
              onClose={handleCloseUpload}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
