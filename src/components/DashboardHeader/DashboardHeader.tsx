import { Button } from '../ui';
import './DashboardHeader.css';

interface DashboardHeaderProps {
  title?: string;
  subtitle?: string;
  itemCount?: number;
  onUploadClick: () => void;
}

export function DashboardHeader({
  title = 'ComparePro Dashboard',
  subtitle = 'Compare products and make informed decisions',
  itemCount = 0,
  onUploadClick,
}: DashboardHeaderProps) {
  return (
    <header className="dashboard-header">
      <div className="dashboard-header__content">
        <div className="dashboard-header__text">
          <h1 className="dashboard-header__title">
            <span className="gradient-text">{title}</span>
          </h1>
          <p className="dashboard-header__subtitle">{subtitle}</p>
        </div>
        <div className="dashboard-header__actions">
          {itemCount > 0 && (
            <span className="dashboard-header__count">
              {itemCount} item{itemCount !== 1 ? 's' : ''}
            </span>
          )}
          <Button
            variant="primary"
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
        </div>
      </div>
    </header>
  );
}
