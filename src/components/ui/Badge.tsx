import type { Badge as BadgeType } from '../../types/comparison';
import './Badge.css';

interface BadgeProps {
  badge: BadgeType;
  size?: 'sm' | 'md' | 'lg';
}

const badgeIcons: Record<string, string> = {
  leader: '👑',
  popular: '🔥',
  rising: '📈',
  custom: '⭐',
};

export function Badge({ badge, size = 'md' }: BadgeProps) {
  const icon = badgeIcons[badge.type] || badgeIcons.custom;

  return (
    <span className={`badge badge--${badge.type} badge--${size}`}>
      <span className="badge__icon" aria-hidden="true">
        {icon}
      </span>
      <span className="badge__text">{badge.text}</span>
    </span>
  );
}
