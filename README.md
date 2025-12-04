# ComparePro Dashboard

A React TypeScript comparison dashboard that allows users to upload a CSV file to instantly create a comparison interface. Data saves to Supabase immediately, with single upload mode replacing existing data.

## Features

- **CSV Upload**: Drag-and-drop or click to upload CSV files
- **Dynamic Metrics**: Numeric columns (1-5) automatically become rating bars
- **Boolean Features**: true/false columns become checkmark features
- **Side-by-Side Comparison**: Select items to compare in a detailed table
- **Dark Theme**: Professional dark UI following Tom Panos design system
- **Responsive**: Works on mobile, tablet, and desktop
- **Supabase Backend**: Persistent storage with PostgreSQL

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier works)

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd toms-comparison-tool
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up Supabase**
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to SQL Editor and run the following:
   ```sql
   CREATE TABLE products (
     id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
     created_at timestamptz DEFAULT now(),
     name text NOT NULL,
     description text,
     url text,
     logo_url text,
     badge jsonb,
     metrics jsonb,
     features jsonb,
     highlights text[],
     cons text[],
     ideal_for text,
     accent_color text,
     user_id uuid
   );

   -- Enable Row Level Security (optional for MVP)
   ALTER TABLE products ENABLE ROW LEVEL SECURITY;

   -- Allow public read/write for MVP
   CREATE POLICY "Allow public access" ON products FOR ALL USING (true);
   ```

4. **Configure environment**
   - Copy `.env.example` to `.env.local`
   ```bash
   cp .env.example .env.local
   ```
   - Add your Supabase credentials:
   ```
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```

5. **Start development server**
   ```bash
   npm run dev
   ```

## CSV Format

### Required Columns
- `name` - Item/product name
- `description` - Item description
- `url` - Website URL

### Optional Columns
- **Metrics** (numeric 1-5): Any column with numbers 1-5 becomes a rating bar
- **Features** (boolean): Columns with true/false become feature checkmarks
- `highlights` - Comma-separated list of strengths
- `cons` - Comma-separated list of drawbacks
- `ideal_for` - "Best for" description
- `accent_color` - Hex color code (e.g., #407EC9)
- `badge_type` - One of: leader, popular, rising, custom
- `badge_text` - Badge display text

### Example CSV
```csv
name,description,url,performance,reliability,api_access,highlights,cons,ideal_for
Product A,Enterprise solution,https://example.com,5,4,true,"24/7 Support,API First",Premium pricing,Large teams
Product B,Budget option,https://example.com,3,4,false,"Easy setup,Good docs",Limited features,Small businesses
```

See the `examples/` folder for more sample CSV files.

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npm run lint
```

## Deployment to Netlify

1. Push code to GitHub
2. Connect repository in Netlify
3. Configure build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Add environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Deploy!

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: CSS Custom Properties (dark theme)
- **Backend**: Supabase (PostgreSQL + Storage)
- **CSV Parsing**: PapaParse
- **Hosting**: Netlify (recommended)

## Project Structure

```
src/
├── components/       # React components
│   ├── ui/          # Reusable UI components
│   ├── CSVUpload/   # CSV upload modal
│   ├── ItemCard/    # Product cards
│   ├── ItemGrid/    # Grid layout
│   └── ...
├── hooks/           # Custom React hooks
├── lib/             # External library setup
├── services/        # API and data services
├── types/           # TypeScript definitions
├── styles/          # Global CSS
└── App.tsx          # Main application
```

## License

MIT
