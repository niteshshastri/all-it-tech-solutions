insert into public.categories (name, slug, description)
values
  ('Laptops', 'laptops', 'Business and consumer laptops'),
  ('Printers', 'printers', 'Inkjet and laser printers'),
  ('Networking', 'networking', 'Routers, switches, and accessories'),
  ('CCTV', 'cctv', 'Surveillance cameras and kits')
on conflict (slug) do update
set
  name = excluded.name,
  description = excluded.description,
  updated_at = now();

with category_map as (
  select id, slug from public.categories where slug in ('laptops', 'printers', 'networking', 'cctv')
)
insert into public.products (category_id, name, slug, description, price, verify_required, stock_quantity, is_active)
values
  ((select id from category_map where slug = 'laptops'), 'HP ProBook 440 G9', 'hp-probook-440-g9', '14-inch business laptop', 67999.00, true, null, true),
  ((select id from category_map where slug = 'printers'), 'Canon PIXMA G3010', 'canon-pixma-g3010', 'Wireless all-in-one ink tank printer', 14999.00, true, null, true),
  ((select id from category_map where slug = 'networking'), 'TP-Link Archer C6', 'tp-link-archer-c6', 'Dual-band Wi-Fi router', 3299.00, true, null, true),
  ((select id from category_map where slug = 'cctv'), 'Hikvision 4CH CCTV Kit', 'hikvision-4ch-cctv-kit', '4 camera surveillance starter kit', 18999.00, true, null, true)
on conflict (slug) do update
set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  verify_required = true,
  stock_quantity = null,
  is_active = excluded.is_active,
  updated_at = now();
