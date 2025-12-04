import Papa from 'papaparse';
import type { ComparisonItem, CSVRow, CSVValidationResult } from '../types/comparison';

// Required columns that must be present in the CSV
const REQUIRED_COLUMNS = ['name', 'description', 'url'];

// Known optional columns with special handling
const KNOWN_COLUMNS = [
  'name',
  'description',
  'url',
  'highlights',
  'cons',
  'ideal_for',
  'accent_color',
  'badge_type',
  'badge_text',
];

// Columns that should be treated as features (boolean values)
const FEATURE_KEYWORDS = ['has_', 'is_', 'supports_', 'enabled', '_access', '_support'];

/**
 * Parse a CSV file and return the raw data
 */
export function parseCSVFile(file: File): Promise<CSVRow[]> {
  return new Promise((resolve, reject) => {
    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase().replace(/\s+/g, '_'),
      complete: (results) => {
        if (results.errors.length > 0) {
          const errorMessages = results.errors.map((e) => e.message).join(', ');
          reject(new Error(`CSV parsing error: ${errorMessages}`));
          return;
        }
        resolve(results.data);
      },
      error: (error) => {
        reject(new Error(`Failed to parse CSV: ${error.message}`));
      },
    });
  });
}

/**
 * Validate CSV structure - check required columns are present
 */
export function validateCSVStructure(data: CSVRow[]): CSVValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (data.length === 0) {
    errors.push('CSV file is empty');
    return { valid: false, errors, warnings };
  }

  // Check first row for column presence
  const firstRow = data[0];
  const columns = Object.keys(firstRow);

  // Check required columns
  for (const requiredCol of REQUIRED_COLUMNS) {
    if (!columns.includes(requiredCol)) {
      errors.push(`Missing required column: "${requiredCol}"`);
    }
  }

  // Validate each row has values for required columns
  data.forEach((row, index) => {
    if (!row.name?.trim()) {
      errors.push(`Row ${index + 2}: Missing "name" value`);
    }
    if (!row.description?.trim()) {
      warnings.push(`Row ${index + 2}: Missing "description" value`);
    }
    if (!row.url?.trim()) {
      warnings.push(`Row ${index + 2}: Missing "url" value`);
    } else if (!isValidUrl(row.url)) {
      warnings.push(`Row ${index + 2}: Invalid URL format "${row.url}"`);
    }
  });

  // Limit error messages to prevent overwhelming the user
  const maxErrors = 10;
  if (errors.length > maxErrors) {
    const remaining = errors.length - maxErrors;
    errors.splice(maxErrors);
    errors.push(`... and ${remaining} more errors`);
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings: warnings.slice(0, 5), // Limit warnings too
  };
}

/**
 * Transform CSV rows to ComparisonItem objects
 */
export function transformCSVToItems(rows: CSVRow[]): ComparisonItem[] {
  return rows.map((row, index) => {
    const item: ComparisonItem = {
      id: generateId(),
      name: row.name?.trim() || `Item ${index + 1}`,
      description: row.description?.trim() || '',
      url: normalizeUrl(row.url?.trim() || ''),
    };

    // Parse optional fields
    if (row.highlights) {
      item.highlights = parseCommaSeparated(row.highlights);
    }

    if (row.cons) {
      item.cons = parseCommaSeparated(row.cons);
    }

    if (row.ideal_for) {
      item.idealFor = row.ideal_for.trim();
    }

    if (row.accent_color) {
      const color = row.accent_color.trim();
      if (isValidHexColor(color)) {
        item.accentColor = color.startsWith('#') ? color : `#${color}`;
      }
    }

    // Parse badge
    if (row.badge_type || row.badge_text) {
      const badgeType = row.badge_type?.trim().toLowerCase();
      const badgeText = row.badge_text?.trim();
      if (badgeType && ['leader', 'popular', 'rising', 'custom'].includes(badgeType)) {
        item.badge = {
          type: badgeType as 'leader' | 'popular' | 'rising' | 'custom',
          text: badgeText || getBadgeDefaultText(badgeType),
        };
      }
    }

    // Parse dynamic columns as metrics or features
    const metrics: Record<string, number> = {};
    const features: Record<string, boolean | 'partial'> = {};

    for (const [key, value] of Object.entries(row)) {
      if (KNOWN_COLUMNS.includes(key) || !value?.trim()) continue;

      const trimmedValue = value.trim().toLowerCase();

      // Check if it's a feature (boolean)
      if (isFeatureColumn(key) || isBooleanValue(trimmedValue)) {
        features[formatColumnName(key)] = parseBoolean(trimmedValue);
      }
      // Check if it's a metric (numeric 1-5)
      else if (isNumericValue(trimmedValue)) {
        const numValue = parseFloat(trimmedValue);
        if (numValue >= 1 && numValue <= 5) {
          metrics[formatColumnName(key)] = numValue;
        }
      }
    }

    if (Object.keys(metrics).length > 0) {
      item.metrics = metrics;
    }

    if (Object.keys(features).length > 0) {
      item.features = features;
    }

    return item;
  });
}

/**
 * Complete CSV upload flow: parse, validate, transform
 */
export async function processCSVUpload(file: File): Promise<{
  items: ComparisonItem[];
  validation: CSVValidationResult;
}> {
  // Validate file type
  if (!file.name.endsWith('.csv')) {
    throw new Error('Please upload a CSV file');
  }

  // Validate file size (max 5MB)
  const maxSize = 5 * 1024 * 1024;
  if (file.size > maxSize) {
    throw new Error('File size exceeds 5MB limit');
  }

  // Parse CSV
  const rows = await parseCSVFile(file);

  // Validate structure
  const validation = validateCSVStructure(rows);

  if (!validation.valid) {
    return { items: [], validation };
  }

  // Transform to items
  const items = transformCSVToItems(rows);

  return { items, validation };
}

// ===== Helper Functions =====

function generateId(): string {
  return `item_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

function parseCommaSeparated(value: string): string[] {
  return value
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url.startsWith('http') ? url : `https://${url}`);
    return true;
  } catch {
    return false;
  }
}

function normalizeUrl(url: string): string {
  if (!url) return '';
  return url.startsWith('http') ? url : `https://${url}`;
}

function isValidHexColor(color: string): boolean {
  const hex = color.startsWith('#') ? color.slice(1) : color;
  return /^[0-9A-Fa-f]{6}$/.test(hex) || /^[0-9A-Fa-f]{3}$/.test(hex);
}

function isFeatureColumn(columnName: string): boolean {
  return FEATURE_KEYWORDS.some((keyword) => columnName.toLowerCase().includes(keyword));
}

function isBooleanValue(value: string): boolean {
  return ['true', 'false', 'yes', 'no', 'partial', '1', '0'].includes(value);
}

function isNumericValue(value: string): boolean {
  return !isNaN(parseFloat(value)) && isFinite(parseFloat(value));
}

function parseBoolean(value: string): boolean | 'partial' {
  if (value === 'partial') return 'partial';
  return ['true', 'yes', '1'].includes(value);
}

function formatColumnName(name: string): string {
  return name
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function getBadgeDefaultText(type: string): string {
  const defaults: Record<string, string> = {
    leader: 'Industry Leader',
    popular: 'Most Popular',
    rising: 'Rising Star',
    custom: 'Featured',
  };
  return defaults[type] || 'Featured';
}
