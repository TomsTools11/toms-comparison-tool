```
# Deployment & Implementation Plan: ComparePro Dashboard

## 1. Tech Stack Confirmation
**Status:** ✅ APPROVED

This architecture uses the **JAMstack** model:
*   **Frontend (Compute & Hosting):** Netlify
*   **Backend (Database & Storage):** Supabase

No additional services (like AWS, Railway, or Heroku) are required. This stack allows for a free-tier MVP that scales automatically.

---

## 2. Database Schema Design (Supabase)

Since the application allows users to add custom metrics and feature flags on the fly, we will leverage PostgreSQL's JSONB data types to maintain flexibility while keeping the schema simple.

### Table: products

| Column Name | Data Type | Notes |
| :--- | :--- | :--- |
| id | uuid | Primary Key, Default: uuid_generate_v4() |
| created_at | timestamptz | Default: now() |
| name | text | Product Name |
| description | text | |
| logo_url | text | URL from Supabase Storage |
| badge | jsonb | Stores { type: "leader", text: "..." } |
| metrics | jsonb | Stores key-value pairs { "Performance": 5, "UX": 4 } |
| features | jsonb | Stores { "SSO": true, "API": "partial" } |
| highlights | text[] | Array of strings |
| cons | text[] | Array of strings |
| ideal_for | text | |
| accent_color | text | Hex code |

---

## 3. Storage Setup (Supabase)

The file upload feature requires a dedicated storage bucket.

1. **Create Bucket:** Named product-logos
2. **Access:** Set to **Public** (images need to be viewable by the dashboard).
3. **Policies:**
    *   SELECT: Enable for all users (public).
    *   INSERT: Enable for authenticated users (or anon if open MVP).

---

## 4. Implementation Steps

### Step 1: Environment Setup
1. Create a Supabase project.
2. Run the SQL query (derived from schema above) in the SQL Editor.
3. Create the product-logos bucket.
4. Copy SUPABASE_URL and SUPABASE_ANON_KEY.

### Step 2: Code Refactoring (Service Layer)
We need to abstract the logic away from localStorage.

*   **Install SDK:** npm install @supabase/supabase-js
*   **Create Client:** src/lib/supabase.ts
*   **Create Service:** src/services/productService.ts
       fetchProducts(): supabase.from('products').select('')
    *   uploadLogo(file): Uploads to bucket, returns public URL.
    *   saveProduct(data): Inserts/Updates row in products table.

### Step 3: Frontend Integration
*   **Update App.tsx:** Replace useEffect (localStorage load) with useEffect (Supabase fetch).
*   **Update DataEntryModal.tsx:**
    *   Change the file input handler to call uploadLogo.
    *   Await the URL.
    *   Submit the final object to saveProduct.

### Step 4: Netlify Deployment
1. Push code to GitHub.
2. Log in to Netlify -> "New site from Git".
3. **Build Settings:**
    *   Build command: npm run build
    *   Publish directory: dist
4. **Environment Variables:**
    *   Add VITE_SUPABASE_URL
    *   Add VITE_SUPABASE_KEY

---

## 5. Security Considerations (RLS)

By default, Supabase enables Row Level Security (RLS).

*   **For MVP (Public):** You can create a policy to "Enable read access for all" and "Enable insert access for anon".
*   **For Production:** You should implement Supabase Auth (Login).
    *   Add user_id column to products table.
    *   Policy: auth.uid() = user_id.
    *   This ensures users only see/edit their own comparison dashboards.

---

## 6. Future Proofing

*   **Server-Side Rendering (SSR):** If SEO becomes critical, migrating to Next.js (hosted on Vercel or Netlify) would allow pre-rendering comparison pages.
*   **Team Sharing:** Since data is now in the cloud, you can easily add a "Share" feature that generates a unique link (e.g., app.com/share/xyz) to a specific comparison set.
```