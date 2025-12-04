// ComparePro Dashboard - Type Definitions

/**
 * Badge types for product/item cards
 */
export type BadgeType = 'leader' | 'popular' | 'rising' | 'custom';

export interface Badge {
  type: BadgeType;
  text: string;
}

/**
 * Main comparison item interface
 * Represents a single product/item in the comparison dashboard
 */
export interface ComparisonItem {
  id: string;
  name: string;
  description: string;
  url: string;
  logoUrl?: string;
  badge?: Badge;
  metrics?: Record<string, number>;  // e.g., { "Performance": 5, "Reliability": 4 }
  features?: Record<string, boolean | 'partial'>;  // e.g., { "SSO": true, "API": "partial" }
  highlights?: string[];  // Key strengths
  cons?: string[];  // Drawbacks
  idealFor?: string;  // "Best for" description
  accentColor?: string;  // Hex color code
  createdAt?: string;
}

/**
 * Raw CSV row before transformation
 */
export interface CSVRow {
  name: string;
  description: string;
  url: string;
  [key: string]: string;  // Dynamic columns
}

/**
 * CSV validation result
 */
export interface CSVValidationResult {
  valid: boolean;
  errors: string[];
  warnings?: string[];
}

/**
 * Dashboard state for the main app
 */
export interface DashboardState {
  items: ComparisonItem[];
  selectedIds: string[];
  expandedId: string | null;
  activeFilter: string;
  sortBy: SortOption;
  isAddingItem: boolean;
  editingItemId: string | null;
  isUploadModalOpen: boolean;
}

/**
 * Dashboard actions for reducer
 */
export type DashboardAction =
  | { type: 'SET_ITEMS'; payload: ComparisonItem[] }
  | { type: 'ADD_ITEM'; payload: ComparisonItem }
  | { type: 'UPDATE_ITEM'; payload: ComparisonItem }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'TOGGLE_SELECTION'; payload: string }
  | { type: 'SELECT_ALL' }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'SET_EXPANDED'; payload: string | null }
  | { type: 'SET_FILTER'; payload: string }
  | { type: 'SET_SORT'; payload: SortOption }
  | { type: 'SET_ADDING_ITEM'; payload: boolean }
  | { type: 'SET_EDITING_ITEM'; payload: string | null }
  | { type: 'SET_UPLOAD_MODAL'; payload: boolean };

/**
 * Sort options
 */
export type SortOption =
  | 'name-asc'
  | 'name-desc'
  | 'newest'
  | 'oldest'
  | 'metric-highest'
  | 'metric-lowest';

/**
 * Filter options
 */
export interface FilterOption {
  id: string;
  label: string;
  predicate: (item: ComparisonItem) => boolean;
}

/**
 * Stats for the stats bar
 */
export interface DashboardStats {
  totalItems: number;
  selectedCount: number;
  averageMetric: number;
  topPerformer: string | null;
}

/**
 * Upload status for CSV upload flow
 */
export type UploadStatus = 'idle' | 'parsing' | 'validating' | 'saving' | 'success' | 'error';

export interface UploadState {
  status: UploadStatus;
  progress: number;
  error: string | null;
  itemCount: number;
}

/**
 * Supabase database row type (as stored in PostgreSQL)
 */
export interface ProductRow {
  id: string;
  created_at: string;
  name: string;
  description: string;
  url: string;
  logo_url: string | null;
  badge: Badge | null;
  metrics: Record<string, number> | null;
  features: Record<string, boolean | 'partial'> | null;
  highlights: string[] | null;
  cons: string[] | null;
  ideal_for: string | null;
  accent_color: string | null;
  user_id: string | null;
}

/**
 * Transform database row to ComparisonItem
 */
export function rowToComparisonItem(row: ProductRow): ComparisonItem {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    url: row.url,
    logoUrl: row.logo_url ?? undefined,
    badge: row.badge ?? undefined,
    metrics: row.metrics ?? undefined,
    features: row.features ?? undefined,
    highlights: row.highlights ?? undefined,
    cons: row.cons ?? undefined,
    idealFor: row.ideal_for ?? undefined,
    accentColor: row.accent_color ?? undefined,
    createdAt: row.created_at,
  };
}

/**
 * Transform ComparisonItem to database row format
 */
export function comparisonItemToRow(item: ComparisonItem): Omit<ProductRow, 'id' | 'created_at' | 'user_id'> {
  return {
    name: item.name,
    description: item.description,
    url: item.url,
    logo_url: item.logoUrl ?? null,
    badge: item.badge ?? null,
    metrics: item.metrics ?? null,
    features: item.features ?? null,
    highlights: item.highlights ?? null,
    cons: item.cons ?? null,
    ideal_for: item.idealFor ?? null,
    accent_color: item.accentColor ?? null,
  };
}
