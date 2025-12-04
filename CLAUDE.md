# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a **React TypeScript comparison dashboard application** (ComparePro Dashboard) that allows users to input, view, and compare data across multiple items in a side-by-side interface. The project follows the Tom Panos Design System with a dark theme, professional aesthetics, and sophisticated micro-interactions.

## Key Characteristics

- **Language**: TypeScript with React (modern hooks-based patterns)
- **Styling**: CSS custom properties (variables) for theming and responsive design
- **Architecture**: Component-based with state management via `useReducer`
- **Design System**: Tom Panos dark theme with specific color palette, typography, and spacing scale
- **Type Safety**: Full TypeScript with strict type definitions for all components and state
- **Deployment**: Netlify (frontend) + Supabase (backend database & storage)
- **Data Persistence**: Server-side PostgreSQL via Supabase (replacing localStorage)

## Development Commands

```bash
# Build the project
npm run build

# Run development server
npm run dev

# Run tests (if configured)
npm test

# Lint code
npm run lint

# Format code
npm run format
```

## Tech Stack & Infrastructure

### Backend Services

**Supabase (JAMstack Backend):**
- PostgreSQL database for persistent data storage
- File storage bucket for product logos and assets
- Row Level Security (RLS) for data privacy
- Real-time subscriptions support (future enhancement)

**Frontend Hosting:**
- Netlify for deployment and hosting
- Automatic builds from GitHub push
- Environment variables for Supabase credentials

### Environment Variables

Required `.env` or `.env.local` for development:
```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

For deployment to Netlify:
- Add these same variables in Netlify dashboard under Site Settings > Build & Deploy > Environment

## Database Schema (Supabase PostgreSQL)

### Table: `products`

| Column | Type | Description |
|--------|------|-------------|
| id | uuid | Primary key (auto-generated) |
| created_at | timestamptz | Timestamp of creation |
| name | text | Product name |
| description | text | Product description |
| logo_url | text | URL from Supabase Storage (product-logos bucket) |
| badge | jsonb | Badge object: `{ type: "leader"\|"popular"\|"rising"\|"custom", text: string }` |
| metrics | jsonb | Custom metrics object: `{ "Performance": 5, "Reliability": 4, ... }` |
| features | jsonb | Feature flags object: `{ "SSO": true, "API": "partial", ... }` |
| highlights | text[] | Array of key strengths |
| cons | text[] | Array of drawbacks |
| ideal_for | text | "Best for" description |
| accent_color | text | Hex color code for card accent |
| user_id | uuid | Foreign key to auth.users (for production RLS) |

**Note:** JSONB columns provide flexibility for custom metrics and features without schema changes.

### Supabase Storage

**Bucket:** `product-logos`
- Access level: Public (images must be viewable)
- Policies: Allow SELECT for all users, INSERT for authenticated users (or anon for MVP)

## Core Architecture

### Service Layer (Backend Integration)

**Key Files:**
- `src/lib/supabase.ts` - Supabase client initialization
- `src/services/productService.ts` - Product data operations
- `src/services/storageService.ts` - Logo upload and file management

**Main Service Functions:**

```typescript
// productService.ts
fetchProducts(): Promise<ComparisonItem[]>
// Retrieves all products from database, ordered by created_at

saveProduct(data: Partial<ComparisonItem>): Promise<ComparisonItem>
// Inserts or updates a product row

deleteProduct(id: string): Promise<void>
// Deletes a product by ID

// storageService.ts
uploadLogo(file: File): Promise<string>
// Uploads logo to product-logos bucket, returns public URL

deleteLogo(logoUrl: string): Promise<void>
// Removes logo from storage
```

### State Management Pattern

The application uses a `useReducer` hook for dashboard state with the following structure:

```typescript
interface DashboardState {
  items: ComparisonItem[];
  selectedIds: string[];
  expandedId: string | null;
  activeFilter: string;
  sortBy: string;
  isAddingItem: boolean;
  editingItemId: string | null;
}
```

Actions are dispatched through a custom `useDashboard` hook that returns:
- `state`: Current dashboard state
- `dispatch`: Action dispatcher
- `filteredItems`: Memoized filtered items
- `sortedItems`: Memoized sorted items
- `selectedItems`: Memoized selected items for comparison

### Component Hierarchy

**Main Components:**
1. **Dashboard** - Root container component
2. **DashboardHeader** - Centered header with title, subtitle, and badge
3. **StatsBar** - Dynamic stats display (items compared, avg score, etc.)
4. **FilterControls** - Tab-based filtering and dropdown sorting
5. **ItemGrid** - Responsive card grid layout
6. **ItemCard** - Individual comparison item card (expandable)
7. **ComparisonTable** - Side-by-side comparison table
8. **FloatingIndicator** - Fixed bottom indicator for selection
9. **DataEntryForm** - Modal for adding/editing items

**UI Components (Atomic):**
- **Badge** - Multi-type badge component
- **RatingBar** - Metric visualization bar
- **FeatureIcon** - Boolean feature indicator (✓/✗/~)
- **Button** - Reusable button component

### Data Model

```typescript
interface ComparisonItem {
  id: string;
  name: string;
  description?: string;
  badge?: { type: 'leader' | 'popular' | 'rising' | 'custom'; text: string };
  metrics: Record<string, number>;        // Score values 1-5
  features: Record<string, boolean | 'partial'>;
  highlights: string[];                    // Key strengths
  cons: string[];                          // Drawbacks
  idealFor?: string;                       // "Best for" description
  customFields?: Record<string, string | number>;
  accentColor?: string;                    // Card accent color
}
```

## Design System Implementation

### CSS Variables Foundation

All design tokens are defined as CSS custom properties at `:root`:

**Color Palette (Dark Theme):**
- `--color-bg-primary`: #191919
- `--color-bg-secondary`: #202020
- `--color-bg-elevated`: #2a2a2a
- `--color-text-primary`: #FFFFFF
- `--color-text-secondary`: #EDEEEE
- `--color-text-muted`: #A7A39A
- `--color-blue-primary`: #407EC9
- `--color-success`: #448361
- `--color-warning`: #D9730D
- `--color-error`: #D44E49

**Typography:**
- Display Font: 'Red Hat Display' (import from Google Fonts)
- Body Font: system fonts (`-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto`)
- Headers: 600-700 weight, display font
- Body: 400-500 weight

**Spacing Scale:**
- xs: 0.25rem, sm: 0.5rem, md: 1rem, lg: 1.5rem, xl: 2rem, 2xl: 3rem

**Transitions:**
- `--transition-fast`: 150ms ease
- `--transition-base`: 250ms ease
- `--transition-slow`: 350ms cubic-bezier(0.4, 0, 0.2, 1)

### Responsive Breakpoints

Mobile-first approach with breakpoints at:
- 640px (sm): 2-column grid for cards
- 1024px (lg): 3-column grid
- 1280px (xl): 4-column grid

## Key Implementation Details

### Card Animations

- **Staggered Entry**: Cards fade in with `translateY(10px)` using increasing animation delays
- **Hover Lift**: `translateY(-4px)` with enhanced shadow on hover
- **Selection State**: Blue border with glow shadow effect

### Floating Indicator

- Fixed position at bottom center
- Slides up from bottom with smooth animation
- Bounce animation on arrow icon (infinite 1.5s loop)
- Respects `prefers-reduced-motion` for accessibility

### Comparison Table

- Empty state when < 2 items selected
- Sticky first column on horizontal scroll
- Colored badges for metric scores (green/orange/red based on value)
- Check/X/tilde icons for boolean features

## Important Patterns

### Performance Optimization

Use `useMemo` for:
- `filteredItems` calculation based on state.items and activeFilter
- `sortedItems` calculation based on filteredItems and sortBy
- `selectedItems` filtering from state.items

Use `useCallback` for event handlers passed to child components to prevent unnecessary re-renders.

### Accessibility Requirements

1. **ARIA Labels**: Filter tabs use `role="tablist"`, cards use `role="article"`
2. **Keyboard Navigation**: Cards expandable/selectable via Enter/Space, Escape closes modals
3. **Screen Reader Support**: Hidden labels for icon-only buttons, live regions for selection updates
4. **Focus Management**: Visible focus indicators (blue outline), focus trap in modals
5. **Reduced Motion**: Respect `@media (prefers-reduced-motion: reduce)`

### Form Validation

DataEntryForm should validate:
- Item name is required and non-empty
- At least one metric provided
- Color picker values are valid hex colors
- Tags/highlights are properly formatted

## File Structure Convention

```
src/
├── components/
│   ├── Dashboard/
│   ├── DashboardHeader/
│   ├── StatsBar/
│   ├── FilterControls/
│   ├── ItemGrid/
│   ├── ItemCard/
│   ├── ComparisonTable/
│   ├── FloatingIndicator/
│   ├── DataEntryForm/
│   └── ui/
│       ├── Badge.tsx
│       ├── RatingBar.tsx
│       ├── FeatureIcon.tsx
│       └── Button.tsx
├── hooks/
│   ├── useDashboard.ts
│   └── useProducts.ts              # NEW: Manages Supabase product fetching
├── lib/
│   └── supabase.ts                 # NEW: Supabase client initialization
├── services/
│   ├── productService.ts           # NEW: Product CRUD operations
│   └── storageService.ts           # NEW: Logo upload & deletion
├── types/
│   └── comparison.ts
├── utils/
│   ├── filters.ts
│   └── sorting.ts
├── styles/
│   └── variables.css
├── App.tsx
└── .env.local                      # Local environment variables
```

## Data Persistence with Supabase

Products are persisted to PostgreSQL via Supabase rather than localStorage:

**Data Flow:**
1. **App Mount:** `useProducts` hook fetches products from database on component mount
2. **Add Product:** DataEntryForm calls `productService.saveProduct()` which inserts row
3. **Update Product:** Edit flow calls `productService.saveProduct()` with updated data
4. **Delete Product:** Delete action calls `productService.deleteProduct()`
5. **Image Upload:** File input handler calls `storageService.uploadLogo()`, returns public URL

**Custom Hook: `useProducts()`**
```typescript
const { products, loading, error, refresh } = useProducts();
// products: ComparisonItem[] from database
// loading: boolean indicating fetch status
// error: Error object if fetch failed
// refresh: function to manually refetch products
```

**Environment Setup for Development:**
1. Create a Supabase project at supabase.com
2. Create `products` table using SQL Editor (see Database Schema section)
3. Create `product-logos` storage bucket
4. Copy SUPABASE_URL and SUPABASE_ANON_KEY to `.env.local`
5. Run `npm run dev` - the app will now sync with Supabase

## Deployment to Netlify

**Prerequisites:**
- Code pushed to GitHub repository
- Supabase project created and configured
- Database and storage bucket set up

**Deployment Steps:**

1. **Connect Repository:**
   - Log in to netlify.com
   - Click "New site from Git" → Select GitHub
   - Choose the repository

2. **Build Configuration:**
   - Build command: `npm run build`
   - Publish directory: `dist` (or `build` depending on build tool)

3. **Environment Variables:**
   - Go to Site Settings → Build & Deploy → Environment
   - Add two variables:
     - `VITE_SUPABASE_URL` = your Supabase project URL
     - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - **Note:** Variable names must start with `VITE_` to be exposed to frontend

4. **Deploy:**
   - Netlify automatically builds and deploys on GitHub push
   - View deployments under the "Deployments" tab

**Troubleshooting:**
- If environment variables not loading, ensure names start with `VITE_` prefix
- Check Netlify build logs for TypeScript or import errors
- Verify `dist` folder exists and contains all built assets

## Security & Row Level Security (RLS)

### MVP Phase (Public)

For the initial public MVP:
- RLS is enabled but policies allow public read/write
- No authentication required
- Anyone can view and add products

**Recommended Policies:**
```sql
-- Allow all users to read products
CREATE POLICY "Allow public read" ON products FOR SELECT USING (true);

-- Allow anonymous inserts
CREATE POLICY "Allow public insert" ON products FOR INSERT WITH CHECK (true);

-- Allow deletion (or restrict as needed)
CREATE POLICY "Allow public delete" ON products FOR DELETE USING (true);
```

### Production Phase (With Authentication)

For production with user accounts:
1. Add `user_id` column to products table (tracks product owner)
2. Link products to authenticated users via foreign key
3. Implement RLS policies enforcing `auth.uid() = user_id`
4. Users only see/edit their own products
5. Add Supabase Auth (login/signup) to the app

**Recommended Policies:**
```sql
-- Users can only see their own products
CREATE POLICY "Users can see own products" ON products FOR SELECT
  USING (auth.uid() = user_id);

-- Users can only insert their own products
CREATE POLICY "Users can insert own products" ON products FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can only update their own products
CREATE POLICY "Users can update own products" ON products FOR UPDATE
  USING (auth.uid() = user_id);

-- Users can only delete their own products
CREATE POLICY "Users can delete own products" ON products FOR DELETE
  USING (auth.uid() = user_id);
```

## Testing Considerations

When writing tests:
- Test individual components with various prop combinations
- Test state management reducer actions
- Test filter and sort utility functions
- Verify accessibility (keyboard navigation, ARIA attributes)
- Test responsive behavior at different breakpoints
- Verify animation respect for `prefers-reduced-motion`

## Common Development Tasks

### Adding a New Metric Type

1. Update `ComparisonItem` interface in types
2. Add corresponding gradient color in CSS variables for `RatingBar`
3. Update filter/sort utilities if needed
4. Add to example data if applicable

### Creating a New Filter

1. Add filter function and configuration to `FilterControls`
2. Update filter utilities
3. Dispatch `SET_FILTER` action with filter ID
4. Test with various data sets

### Modifying Design System Colors

1. Update CSS variables in styles/variables.css
2. Ensure all references use variable names (never hardcode colors)
3. Test light/dark theme contrast compliance
4. Verify all components render correctly with new colors

## Future Enhancements

### Near Term
- **Team Sharing:** Generate shareable links to comparison sets (e.g., `/share/xyz`)
- **Real-time Updates:** Supabase subscriptions for live product data changes
- **Comparison History:** Save and load multiple comparison sets

### Medium Term
- **User Accounts:** Supabase Auth integration for login/signup
- **Private Dashboards:** Users create private comparison sets with RLS
- **Export Features:** Export comparisons as PDF, CSV, or image

### Long Term
- **Server-Side Rendering:** Migrate to Next.js for SEO optimization
- **Embeddable Widgets:** Embed comparison tables on external sites
- **API Endpoint:** Public API for third-party integrations

## Reference Documentation

**Primary Documents:**
- `comparison-dashboard-builder-tool-build-guidelines.md` - Complete UI/UX specification
- `comparison-dashboard-system-instructions.txt` - System context and principles
- `Deployment & Implementation Plan.md` - Backend architecture and deployment guide

**When Building Components:**
- Refer to visual structure diagrams in build guidelines
- Follow badge component system exactly as specified
- Implement all accessibility requirements
- Match animation timing and easing functions precisely
- Use example data structure when creating test data

**When Integrating with Backend:**
- Follow service layer patterns in `src/services/`
- Use TypeScript types from `src/types/comparison.ts`
- Ensure error handling in service calls
- Handle loading/error states in components
