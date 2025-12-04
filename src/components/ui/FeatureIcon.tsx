import './FeatureIcon.css';

interface FeatureIconProps {
  value: boolean | 'partial';
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function FeatureIcon({ value, label, size = 'md' }: FeatureIconProps) {
  const getIcon = () => {
    if (value === true) return '✓';
    if (value === 'partial') return '~';
    return '✕';
  };

  const getClassName = () => {
    if (value === true) return 'feature-icon--yes';
    if (value === 'partial') return 'feature-icon--partial';
    return 'feature-icon--no';
  };

  const getAriaLabel = () => {
    if (value === true) return `${label || 'Feature'}: Available`;
    if (value === 'partial') return `${label || 'Feature'}: Partially available`;
    return `${label || 'Feature'}: Not available`;
  };

  return (
    <span
      className={`feature-icon feature-icon--${size} ${getClassName()}`}
      role="img"
      aria-label={getAriaLabel()}
      title={getAriaLabel()}
    >
      {getIcon()}
    </span>
  );
}
