# Comparison Dashboard Builder - Build Prompt

## Overview

Build a **React TypeScript comparison dashboard** that allows users to input, view, and compare data across multiple items. The design should closely follow the Tom Panos Design System with a dark theme, professional aesthetics, and sophisticated interactions.

---

## Role & Context

```
You are an expert React TypeScript developer with deep expertise in:
- Modern React patterns (hooks, context, custom hooks)
- TypeScript type safety and generics
- Responsive CSS architecture with CSS custom properties
- Accessible, interactive UI components
- State management patterns
- Data visualization and comparison interfaces

Your task is to build a comprehensive comparison dashboard that enables users to:
1. Input data for items they want to compare
2. View items in an interactive card grid
3. Select items for side-by-side comparison
4. Filter, sort, and analyze the data
```

---

## Design System Requirements

### Color Palette (Dark Theme)

```css
/* Brand Colors */
--color-bg-primary: #191919;
--color-bg-secondary: #202020;
--color-bg-elevated: #2a2a2a;
--color-bg-hover: #333333;

--color-text-primary: #FFFFFF;
--color-text-secondary: #EDEEEE;
--color-text-muted: #A7A39A;

--color-blue-primary: #407EC9;
--color-blue-primary-hover: #327DA9;
--color-blue-secondary: #1E73BE;

--color-success: #448361;
--color-warning: #D9730D;
--color-error: #D44E49;

--color-border: #3a3a3a;
--color-border-hover: #4a4a4a;
```

### Typography

```css
--font-display: 'Red Hat Display', system-ui, -apple-system, sans-serif;
--font-body: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
```

- Import Red Hat Display from Google Fonts
- Use clamp() for responsive font sizes
- Headers: 600-700 weight, display font
- Body: system fonts, 400-500 weight

### Spacing Scale

```css
--space-xs: 0.25rem;
--space-sm: 0.5rem;
--space-md: 1rem;
--space-lg: 1.5rem;
--space-xl: 2rem;
--space-2xl: 3rem;
```

### Border Radius

```css
--radius-sm: 0.375rem;
--radius-md: 0.5rem;
--radius-lg: 0.75rem;
--radius-xl: 1rem;
--radius-full: 9999px;
```

### Shadows & Effects

```css
--shadow-sm: 0 1px 2px rgba(0,0,0,0.3);
--shadow-md: 0 4px 12px rgba(0,0,0,0.4);
--shadow-lg: 0 8px 24px rgba(0,0,0,0.5);
--shadow-glow: 0 0 20px rgba(64, 126, 201, 0.15);

--transition-fast: 150ms ease;
--transition-base: 250ms ease;
--transition-slow: 350ms cubic-bezier(0.4, 0, 0.2, 1);
```

---

## Component Architecture

### 1. Data Entry Interface

Create a modal or slide-out panel for data entry with the following:

```typescript
interface ComparisonItem {
  id: string;
  name: string;
  description?: string;
  badge?: {
    type: 'leader' | 'popular' | 'rising' | 'custom';
    text: string;
  };
  metrics: Record<string, number>; // Score values 1-5 or custom range
  features: Record<string, boolean | 'partial'>; // Boolean feature flags
  highlights: string[]; // Key strengths as tags
  cons: string[]; // Drawbacks list
  idealFor?: string; // "Best for" description
  customFields?: Record<string, string | number>; // Extensible fields
  accentColor?: string; // Card accent color
}
```

**Data Entry Form Requirements:**
- Dynamic field addition for metrics (name + value 1-5)
- Dynamic field addition for boolean features
- Tag input for highlights (comma-separated or chips)
- List input for cons
- Color picker for accent color
- Form validation with clear error states
- Save, edit, and delete functionality

### 2. Dashboard Header Component

```tsx
<DashboardHeader
  title="Comparison Dashboard"
  subtitle="Analyze and compare your data side-by-side"
  badge={{ icon: <SearchIcon />, text: "Comparison Tool" }}
/>
```

**Visual Requirements:**
- Centered header with gradient text on title
- Badge with icon (pill shape, blue gradient border)
- Responsive typography with clamp()

### 3. Stats Bar Component

```tsx
interface StatCardProps {
  value: string | number;
  label: string;
  colorVariant: 'blue' | 'green' | 'orange' | 'purple';
}

<StatsBar>
  <StatCard value={items.length} label="Items Compared" colorVariant="blue" />
  <StatCard value={calculateAverage('metrics.overall')} label="Avg Score" colorVariant="green" />
  {/* Dynamic stats based on data */}
</StatsBar>
```

**Visual Requirements:**
- 2-column grid on mobile, 4-column on desktop
- Cards with secondary background, hover lift effect
- Large colored values with muted labels

### 4. Filter & Sort Controls

```tsx
interface FilterConfig {
  tabs: Array<{
    id: string;
    label: string;
    filterFn: (item: ComparisonItem) => boolean;
  }>;
  sortOptions: Array<{
    value: string;
    label: string;
    sortFn: (a: ComparisonItem, b: ComparisonItem) => number;
  }>;
}
```

**Visual Requirements:**
- Filter tabs: pill-shaped buttons with active state
- Sort dropdown: custom styled select with chevron icon
- Responsive: stack on mobile, row on desktop

### 5. Item Card Grid Component

```tsx
<ItemCard
  item={item}
  isSelected={selectedIds.includes(item.id)}
  isExpanded={expandedId === item.id}
  onToggleSelect={() => toggleSelect(item.id)}
  onToggleExpand={() => toggleExpand(item.id)}
/>
```

**Card Structure:**
```
┌─────────────────────────────────────┐
│ ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ (accent bar)      │
│ [Badge] Item Name           [☐]    │
│ Tagline/Description                │
│ ─────────────────────────────────  │
│ ┌──────┐ ┌──────┐ ┌──────┐        │
│ │ 4.5  │ │ 3.8  │ │ 4.2  │        │
│ │Metric│ │Metric│ │Metric│        │
│ └──────┘ └──────┘ └──────┘        │
│ ─────────────────────────────────  │
│ Metric Bar ████████░░ 80%         │
│ Metric Bar ██████░░░░ 60%         │
│ ─────────────────────────────────  │
│ [tag1] [tag2] [tag3] [tag4]        │
├─────────────────────────────────────┤ (expanded only)
│ ▶ Features                         │
│   ✓ Feature A   ✗ Feature B       │
│ ▶ Drawbacks                        │
│   • Con 1                          │
│   • Con 2                          │
│ ▶ Best For                         │
│   [description box]                │
└─────────────────────────────────────┘
```

**Visual Requirements:**
- Accent color bar at top (3px height)
- Selection checkbox in top-right corner
- Hover: translateY(-4px), enhanced shadow
- Selected state: blue border, glow shadow
- Expandable section with smooth animation
- Staggered fade-in animation on render

### 6. Comparison Table Component

```tsx
<ComparisonTable
  items={selectedItems}
  metrics={metricDefinitions}
  features={featureDefinitions}
  onClearSelection={clearAll}
/>
```

**Table Structure:**
```
┌──────────────────┬─────────┬─────────┬─────────┐
│ Feature          │ Item A  │ Item B  │ Item C  │
├──────────────────┼─────────┼─────────┼─────────┤
│ Metric 1         │ [4/5]   │ [3/5]   │ [5/5]   │
│ Metric 2         │ [3/5]   │ [4/5]   │ [4/5]   │
│ Feature X        │   ✓     │   ✗     │   ~     │
│ Feature Y        │   ✗     │   ✓     │   ✓     │
│ Custom Field     │  Value  │  Value  │  Value  │
└──────────────────┴─────────┴─────────┴─────────┘
```

**Visual Requirements:**
- Empty state with icon and instructions when < 2 selected
- Responsive horizontal scroll on mobile
- Colored badges for metric scores (green/orange/red)
- Check/X icons for boolean features
- Sticky first column on scroll

### 7. Floating Selection Indicator

```tsx
<FloatingIndicator
  count={selectedIds.length}
  isVisible={selectedIds.length >= 1}
  onClick={scrollToComparison}
/>
```

**Visual Requirements:**
- Fixed position at bottom center
- Slide-up animation when items selected
- Blue gradient background with glow
- Bounce animation on arrow icon
- Click scrolls to comparison section

### 8. Recommendations Section (Optional)

```tsx
<RecommendationsGrid>
  <RecommendationCard
    icon={<ShieldIcon />}
    iconBg="privacy"
    title="Best for Privacy"
    recommendation={findBestFor('metrics.privacy')}
  />
  {/* More recommendation cards */}
</RecommendationsGrid>
```

---

## State Management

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

// Actions
type DashboardAction =
  | { type: 'ADD_ITEM'; payload: ComparisonItem }
  | { type: 'UPDATE_ITEM'; payload: { id: string; updates: Partial<ComparisonItem> } }
  | { type: 'DELETE_ITEM'; payload: string }
  | { type: 'TOGGLE_SELECT'; payload: string }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'SET_EXPANDED'; payload: string | null }
  | { type: 'SET_FILTER'; payload: string }
  | { type: 'SET_SORT'; payload: string };
```

Use `useReducer` for complex state or create a custom hook:

```typescript
const useDashboard = () => {
  const [state, dispatch] = useReducer(dashboardReducer, initialState);
  
  const filteredItems = useMemo(() => 
    filterItems(state.items, state.activeFilter),
    [state.items, state.activeFilter]
  );
  
  const sortedItems = useMemo(() => 
    sortItems(filteredItems, state.sortBy),
    [filteredItems, state.sortBy]
  );
  
  const selectedItems = useMemo(() =>
    state.items.filter(item => state.selectedIds.includes(item.id)),
    [state.items, state.selectedIds]
  );
  
  return { state, dispatch, filteredItems, sortedItems, selectedItems };
};
```

---

## Interactions & Animations

### Card Hover Effects
```css
.item-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: var(--color-border-hover);
}

.item-card::before { /* accent bar */
  opacity: 0.7;
  transition: opacity var(--transition-fast);
}

.item-card:hover::before {
  opacity: 1;
}
```

### Staggered Card Animation
```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.item-card {
  animation: fadeIn var(--transition-slow) both;
}

.item-card:nth-child(1) { animation-delay: 0ms; }
.item-card:nth-child(2) { animation-delay: 50ms; }
.item-card:nth-child(3) { animation-delay: 100ms; }
/* ... continue for expected card count */
```

### Floating Indicator Animation
```css
.floating-indicator {
  transform: translateX(-50%) translateY(100px);
  opacity: 0;
  visibility: hidden;
  transition: all var(--transition-slow);
}

.floating-indicator--visible {
  transform: translateX(-50%) translateY(0);
  opacity: 1;
  visibility: visible;
}

@keyframes bounceDown {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
}

.floating-indicator__arrow {
  animation: bounceDown 1.5s ease-in-out infinite;
}
```

### Reduced Motion Support
```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## Rating Bar Component

```tsx
interface RatingBarProps {
  label: string;
  value: number; // 1-5
  maxValue?: number;
  colorVariant: 'privacy' | 'speed' | 'features' | 'sync' | 'ai';
}

<RatingBar label="Privacy" value={4} colorVariant="privacy" />
```

**Visual Structure:**
```
Privacy              4/5
████████████████░░░░░░░░ (80%)
```

**Gradient Colors by Variant:**
```css
--privacy: linear-gradient(90deg, #448361, #5fa57f);
--speed: linear-gradient(90deg, #407EC9, #5a9ada);
--features: linear-gradient(90deg, #D9730D, #e8923d);
--sync: linear-gradient(90deg, #8B5CF6, #a78bfa);
--ai: linear-gradient(90deg, #0891B2, #22d3ee);
```

---

## Badge Component System

```tsx
interface BadgeProps {
  type: 'leader' | 'popular' | 'rising' | 'high' | 'medium' | 'low';
  children: React.ReactNode;
}

// Usage
<Badge type="leader">Market Leader</Badge>
<Badge type="high">4.5/5</Badge>
```

**Styles:**
```css
.badge--leader { background: rgba(68, 131, 97, 0.2); color: var(--color-success); }
.badge--popular { background: rgba(64, 126, 201, 0.2); color: var(--color-blue-primary); }
.badge--rising { background: rgba(217, 115, 13, 0.2); color: var(--color-warning); }
.badge--high { background: rgba(68, 131, 97, 0.15); color: var(--color-success); }
.badge--medium { background: rgba(217, 115, 13, 0.15); color: var(--color-warning); }
.badge--low { background: rgba(212, 78, 73, 0.15); color: var(--color-error); }
```

---

## Feature Icon Component

```tsx
interface FeatureIconProps {
  status: boolean | 'partial';
}

const FeatureIcon: React.FC<FeatureIconProps> = ({ status }) => {
  if (status === true) return <CheckIcon className="icon--yes" />;
  if (status === 'partial') return <TildeIcon className="icon--partial" />;
  return <XIcon className="icon--no" />;
};
```

---

## Accessibility Requirements

1. **ARIA Labels:**
   - Filter tabs: `role="tablist"`, `role="tab"`, `aria-selected`
   - Cards: `role="article"`, keyboard focusable
   - Comparison table: proper table semantics
   - Floating indicator: `role="button"`, `tabindex="0"`

2. **Keyboard Navigation:**
   - Cards expandable/selectable via Enter/Space
   - Tab through all interactive elements
   - Escape closes modals/expanded sections

3. **Screen Reader Support:**
   - Hidden labels for icon-only buttons
   - Live regions for selection count updates
   - Descriptive link/button text

4. **Focus Management:**
   - Visible focus indicators (blue outline)
   - Focus trap in modals
   - Return focus after modal close

---

## Responsive Breakpoints

```css
/* Mobile first */
.item-grid {
  display: grid;
  gap: var(--space-lg);
}

@media (min-width: 640px) {
  .item-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (min-width: 1024px) {
  .item-grid { grid-template-columns: repeat(3, 1fr); }
}

@media (min-width: 1280px) {
  .item-grid { grid-template-columns: repeat(4, 1fr); }
}
```

---

## File Structure

```
src/
├── components/
│   ├── Dashboard/
│   │   ├── Dashboard.tsx
│   │   ├── Dashboard.module.css
│   │   └── index.ts
│   ├── Header/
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
│   └── useLocalStorage.ts
├── types/
│   └── comparison.ts
├── utils/
│   ├── filters.ts
│   └── sorting.ts
├── styles/
│   └── variables.css
└── App.tsx
```

---

## Success Criteria

The completed dashboard should:

1. **Functionality:**
   - [ ] Add/edit/delete comparison items via form
   - [ ] Display items in responsive card grid
   - [ ] Select multiple items for comparison
   - [ ] Show side-by-side comparison table
   - [ ] Filter items by category/criteria
   - [ ] Sort items by different metrics
   - [ ] Persist data to localStorage

2. **Visual Quality:**
   - [ ] Match Tom Panos dark theme design system
   - [ ] Smooth animations and transitions
   - [ ] Proper hover/focus states
   - [ ] Responsive across all breakpoints
   - [ ] Professional typography hierarchy

3. **User Experience:**
   - [ ] Intuitive data entry flow
   - [ ] Clear selection feedback
   - [ ] Floating indicator for navigation
   - [ ] Empty states with guidance
   - [ ] Loading states where needed

4. **Code Quality:**
   - [ ] Full TypeScript type safety
   - [ ] Proper React patterns (hooks, memoization)
   - [ ] Accessible markup (ARIA, keyboard)
   - [ ] Clean component architecture
   - [ ] Reusable UI components

---

## Example Data Structure

```typescript
const exampleItems: ComparisonItem[] = [
  {
    id: 'item-1',
    name: 'Product Alpha',
    description: 'Leading solution with enterprise features',
    badge: { type: 'leader', text: 'Market Leader' },
    metrics: {
      performance: 5,
      reliability: 4,
      value: 3,
      support: 5,
      innovation: 4
    },
    features: {
      cloudHosting: true,
      apiAccess: true,
      customBranding: 'partial',
      ssoIntegration: true,
      mobileApp: false
    },
    highlights: ['24/7 Support', 'Enterprise Ready', 'API First', 'SOC2 Certified'],
    cons: ['Premium pricing', 'Learning curve for new users'],
    idealFor: 'Large enterprises needing robust, scalable solutions with dedicated support.',
    accentColor: '#407EC9'
  }
  // ... more items
];
```

---

## Implementation Notes

1. **Start with the design system** - Create CSS variables and base styles first
2. **Build atomic components** - Badge, Button, RatingBar, FeatureIcon
3. **Create compound components** - ItemCard, StatsBar, FilterControls
4. **Implement state management** - useReducer hook with actions
5. **Add data entry form** - Modal with validation
6. **Wire up interactions** - Selection, expansion, filtering, sorting
7. **Polish animations** - Card hover, floating indicator, staggered entrance
8. **Test accessibility** - Keyboard navigation, screen reader
9. **Add localStorage persistence** - Save/load items
10. **Responsive testing** - All breakpoints

---

## Output Format

Generate a complete React TypeScript artifact that:
- Is self-contained in a single `.tsx` file for Claude artifacts
- Uses Tailwind CSS utilities where possible, inline styles for CSS variables
- Includes all components, types, and logic
- Has working state management and interactions
- Matches the visual design system exactly
- Is immediately usable and interactive
