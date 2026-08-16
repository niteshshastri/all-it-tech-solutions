# Development README — All IT Tech Solutions

This README provides step-by-step instructions to set up the project locally, run database migrations and seeds on Supabase, create the initial admin, and deploy to Vercel.

Important: Do NOT expose your SUPABASE_SERVICE_ROLE_KEY publicly. Run migration scripts from a secure local machine or CI.

Prerequisites
- Node.js 18+
- npm or yarn
- A Supabase account and project
- Vercel account (for deployment)

Local setup
1. Clone the repository
   git clone https://github.com/niteshshastri/all-it-tech-solutions.git
   cd all-it-tech-solutions

2. Install
   npm install

3. Copy environment file
   cp .env.example .env.local
   Fill the values after creating a Supabase project (see next section).

Supabase setup & migrations
1. Create a Supabase project at https://app.supabase.com
2. Create a new PostgreSQL database (default in project creation)
3. In the Supabase project, open Project Settings → API and copy:
   - Project URL → set NEXT_PUBLIC_SUPABASE_URL
   - Anon (public) key → set NEXT_PUBLIC_SUPABASE_ANON_KEY

4. Set SUPABASE_SERVICE_ROLE_KEY locally in a secure environment (do NOT commit).

5. Apply migrations and RLS/functions and seed data using the SQL Editor (recommended):
   - Open SQL Editor → New Query
   - Paste the contents of `supabase/migrations/001_init.sql` and Run
   - Paste the contents of `supabase/migrations/002_rls_and_functions.sql` and Run
   - Paste the contents of `supabase/seed/seed_products.sql` and Run

   Alternatively, use psql with the DB connection string from Supabase settings.

6. Create a Storage bucket for product images:
   - In Supabase → Storage → Create bucket named `product-images` (or the name you set in NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET).

Admin invite & initial admin
- After running migrations, invite the admin account from Supabase Authentication → Users → Invite user.
- Invite email: shastriniteshns7@gmail.com
- The admin will receive an invite link to set a password and will then be able to access /admin.

Run locally
- Start dev server: npm run dev
- Visit http://localhost:3000/ , /shop, /admin

Important operational notes
- All seeded products have `verify_required = true` and `stock_status = 'unknown'`. The admin must verify stock quantities before enabling public ordering.
- To enable ordering in production you must ensure RLS policies and server-side APIs are deployed with SUPABASE_SERVICE_ROLE_KEY available server-side (for Next.js API routes on Vercel, set it as a Vercel project secret).

API endpoints (server-side)
- POST /api/orders/create  — create an order (authenticated customer). Expects Authorization: Bearer <access_token>
- POST /api/payments/upi — record a UPI txn reference for an order (authenticated customer).
- POST /api/admin/orders/[id]/verify-payment — admin-only endpoint to mark payment verified and update order status.

Deployment to Vercel
- Create a Vercel project that points to this GitHub repository.
- Add environment variables in Vercel Dashboard (NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY (server-only), NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET, NEXT_PUBLIC_SITE_URL)
- Deploy. After deploying, configure your custom domain (alltechitsolutionpune.com) in Vercel and add DNS records as instructed.

Support & next steps
- The PR includes additional admin UI work in progress. After merging, I will continue adding admin product CRUD, image uploads, and UI tests.
