# All IT Tech Solutions — Full E-commerce Scaffold

## Summary of changes
This scaffold includes:
- Next.js + TypeScript + Tailwind CSS project structure (`src/pages`, `src/styles`, `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`)
- Supabase client integration (`src/lib/supabaseClient.ts`)
- Database migration (`supabase/migrations/001_init.sql`) with:
  - `roles`, `profiles`, `categories`, `products`, `product_images`, `orders`, `order_items`, `payment_records`, `business_settings`, `admin_notes`
- Seed data (`supabase/seed/seed_products.sql`) for categories and initial products
  - Seed products are inserted with `verify_required = true` and unknown stock status
- `.env.example`, `package.json`, and base app pages (`/`, `/shop`, `/admin`)

## Supabase setup (reviewer/merger)
1. Create a new Supabase project.
2. Set local environment variables from `.env.example` (never commit real values):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only secret)
   - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=product-images`
   - `NEXT_PUBLIC_SITE_URL`
3. Apply SQL in order:
   - `supabase/migrations/001_init.sql`
   - `supabase/seed/seed_products.sql`
4. Keep `SUPABASE_SERVICE_ROLE_KEY` only in secure local/server environments while running admin/server scripts. Do not expose it in client code or commit history.

## Storage bucket setup
Create a Supabase Storage bucket named `product-images` and configure app environments (Vercel + local `.env`) to use the same bucket value.

## Admin invite flow (required)
After migrations are applied, invite the initial admin user in Supabase Auth:
- `shastriniteshns7@gmail.com`

The admin must set their password via the invite link sent by Supabase. Do **not** seed plaintext passwords.

## Security notes
RLS policies still need to be applied after migrations. Example starter policies (adjust as needed):

```sql
alter table profiles enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payment_records enable row level security;

create policy "users can read own profile" on profiles
for select using (auth.uid() = id);

create policy "users can update own profile" on profiles
for update using (auth.uid() = id);

create policy "users can read own orders" on orders
for select using (customer_id = auth.uid());

create policy "users can create own orders" on orders
for insert with check (customer_id = auth.uid());
```

Before enabling public ordering, enforce server-side validation for stock and final price at order creation/payment verification endpoints.

## Next implementation steps
- Admin UI: product CRUD, image uploads, stock management
- Order APIs and checkout flow
- Payment verification endpoints
- Complete RLS policy suite (customer/admin paths)
- Vercel deployment + environment wiring

## Testing checklist for PR review
- [ ] Run migrations and seed scripts in a fresh Supabase project
- [ ] Verify categories and products were inserted with `verify_required = true`
- [ ] Confirm admin invite email is sent to `shastriniteshns7@gmail.com` and invite link works
- [ ] Run `npm install && npm run dev` and verify `/`, `/shop`, and `/admin` load

## PR metadata
- Suggested PR title: **feat: add full e-commerce scaffold (Next.js + Supabase + seed data)**
- Branch: `feature/full-ecommerce-scaffold`
- Branch link: https://github.com/niteshshastri/all-it-tech-solutions/tree/feature/full-ecommerce-scaffold
- Compare link: https://github.com/niteshshastri/all-it-tech-solutions/compare/main...feature/full-ecommerce-scaffold

## Secrets reminder
Never commit `SUPABASE_SERVICE_ROLE_KEY` or any other secrets/tokens.
