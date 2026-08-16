# All Tech IT Solution Pune - E-Commerce Scaffold

## Summary of changes
- Next.js + TypeScript + Tailwind scaffold with basic pages: `/`, `/shop`, `/admin`
- Supabase client bootstrap at `src/lib/supabase/client.ts`
- Database migration at `supabase/migrations/001_init.sql` covering:
  - `roles`
  - `profiles`
  - `categories`
  - `products`
  - `product_images`
  - `orders`
  - `order_items`
  - `payment_records`
  - `business_settings`
  - `admin_notes`
- Seed data at `supabase/seed/001_seed_categories_products.sql`
  - Inserts starter categories and products
  - Keeps all seeded products as `verify_required=true` with unknown stock (`stock_quantity=NULL`)
- Environment template in `.env.example`
- Updated `package.json` from scaffold

## Local setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy env template:
   ```bash
   cp .env.example .env.local
   ```
3. Start dev server:
   ```bash
   npm run dev
   ```
4. Verify pages:
   - `http://localhost:3000/`
   - `http://localhost:3000/shop`
   - `http://localhost:3000/admin`

## Supabase project setup
1. Create a new Supabase project.
2. Set these values in `.env.local` and Vercel environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (**server-only, never expose in frontend code**)
   - `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET` (`product-images`)
   - `NEXT_PUBLIC_SITE_URL`

## Run migrations and seed scripts (service-role workflow)
> Do **not** commit keys. Export `SUPABASE_SERVICE_ROLE_KEY` only in your secure shell/CI environment.

1. Open Supabase SQL Editor for your project (authenticated admin context).
2. Run `supabase/migrations/001_init.sql`.
3. Run `supabase/seed/001_seed_categories_products.sql`.
4. Validate records:
   - categories inserted
   - products inserted
   - all products have `verify_required=true` and `stock_quantity IS NULL`

## Supabase Storage bucket configuration
1. Create a public bucket named `product-images`.
2. Keep upload/write operations restricted to admin-only server paths.
3. Set `NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET=product-images` in local and Vercel environments.

## Admin invite flow
After migrations are applied, invite the initial admin email from Supabase Auth:
- `shastriniteshns7@gmail.com`

The invited admin sets their password using the invite link and then accesses `/admin`.

## Security notes
- RLS policies are **not automatically applied** by this scaffold and must be added after migrations.
- Apply recommended baseline SQL:

```sql
alter table public.profiles enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_records enable row level security;
alter table public.admin_notes enable row level security;

create policy "profiles_self_read"
on public.profiles for select
using (auth.uid() = id);

create policy "orders_owner_read"
on public.orders for select
using (customer_email = auth.jwt() ->> 'email');

create policy "orders_admin_all"
on public.orders for all
using (
  exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.id = auth.uid() and r.name = 'admin'
  )
)
with check (
  exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.id = auth.uid() and r.name = 'admin'
  )
);
```

- Add strict server-side validation for stock and price before enabling public ordering.
- Never commit `SUPABASE_SERVICE_ROLE_KEY` or any secret to the repository.

## Next steps
- Implement admin UI for product CRUD, image upload, and stock management
- Build order APIs and payment verification endpoints
- Finalize and harden RLS policies for all tables
- Deploy to Vercel with production environment variables

## Testing checklist
- [ ] Run migrations and seed scripts in a fresh Supabase project
- [ ] Verify categories and products inserted with `verify_required=true`
- [ ] Confirm admin invite email is sent (`shastriniteshns7@gmail.com`) and invite link works
- [ ] Start dev server (`npm install && npm run dev`) and verify basic pages load (`/`, `/shop`, `/admin`)

## Reviewer reminder
Do **not** commit `SUPABASE_SERVICE_ROLE_KEY` or any other secret.
