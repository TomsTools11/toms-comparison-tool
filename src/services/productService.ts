import { supabase, isSupabaseConfigured } from '../lib/supabase';
import type { ComparisonItem, ProductRow } from '../types/comparison';
import { rowToComparisonItem, comparisonItemToRow } from '../types/comparison';

const TABLE_NAME = 'products';

/**
 * Fetch all products from Supabase
 */
export async function fetchProducts(): Promise<ComparisonItem[]> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, returning empty array');
    return [];
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching products:', error);
    throw new Error(`Failed to fetch products: ${error.message}`);
  }

  return (data as ProductRow[]).map(rowToComparisonItem);
}

/**
 * Clear all products from the database (for single upload mode)
 */
export async function clearAllProducts(): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping clear');
    return;
  }

  // Delete all rows - using a condition that's always true
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000'); // Delete all (id is never this value)

  if (error) {
    console.error('Error clearing products:', error);
    throw new Error(`Failed to clear products: ${error.message}`);
  }
}

/**
 * Bulk insert products into the database
 */
export async function bulkInsertProducts(items: ComparisonItem[]): Promise<ComparisonItem[]> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, returning items as-is');
    return items;
  }

  if (items.length === 0) {
    return [];
  }

  const rows = items.map(comparisonItemToRow);

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(rows)
    .select();

  if (error) {
    console.error('Error inserting products:', error);
    throw new Error(`Failed to insert products: ${error.message}`);
  }

  return (data as ProductRow[]).map(rowToComparisonItem);
}

/**
 * Save a single product (insert or update)
 */
export async function saveProduct(item: Partial<ComparisonItem> & { name: string; description: string; url: string }): Promise<ComparisonItem> {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase is not configured');
  }

  const row = comparisonItemToRow(item as ComparisonItem);

  if (item.id) {
    // Update existing product
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .update(row)
      .eq('id', item.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating product:', error);
      throw new Error(`Failed to update product: ${error.message}`);
    }

    return rowToComparisonItem(data as ProductRow);
  } else {
    // Insert new product
    const { data, error } = await supabase
      .from(TABLE_NAME)
      .insert(row)
      .select()
      .single();

    if (error) {
      console.error('Error inserting product:', error);
      throw new Error(`Failed to insert product: ${error.message}`);
    }

    return rowToComparisonItem(data as ProductRow);
  }
}

/**
 * Delete a single product by ID
 */
export async function deleteProduct(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, skipping delete');
    return;
  }

  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting product:', error);
    throw new Error(`Failed to delete product: ${error.message}`);
  }
}

/**
 * Get a single product by ID
 */
export async function getProductById(id: string): Promise<ComparisonItem | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      // No rows returned
      return null;
    }
    console.error('Error fetching product:', error);
    throw new Error(`Failed to fetch product: ${error.message}`);
  }

  return rowToComparisonItem(data as ProductRow);
}

/**
 * Replace all products with new data (clear + bulk insert)
 * This is the main function for CSV upload
 */
export async function replaceAllProducts(items: ComparisonItem[]): Promise<ComparisonItem[]> {
  if (!isSupabaseConfigured()) {
    console.warn('Supabase not configured, returning items as-is');
    return items;
  }

  // Clear existing products
  await clearAllProducts();

  // Insert new products
  if (items.length === 0) {
    return [];
  }

  return await bulkInsertProducts(items);
}
