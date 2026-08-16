-- Migrations: 001_init.sql

BEGIN;

-- roles table
CREATE TABLE IF NOT EXISTS roles (
  id serial PRIMARY KEY,
  name text UNIQUE NOT NULL
);

-- profiles table (references supabase auth uid)
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY,
  email text,
  full_name text,
  phone text,
  role_id integer REFERENCES roles(id),
  created_at timestamptz DEFAULT now()
);

-- categories
CREATE TABLE IF NOT EXISTS categories (
  id serial PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- products
CREATE TABLE IF NOT EXISTS products (
  id serial PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  specifications jsonb,
  price numeric NOT NULL,
  currency text DEFAULT 'INR',
  category_id integer REFERENCES categories(id),
  brand text,
  condition text,
  warranty text,
  stock_quantity integer,
  stock_status text DEFAULT 'unknown', -- unknown, in_stock, out_of_stock
  verify_required boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- product_images
CREATE TABLE IF NOT EXISTS product_images (
  id serial PRIMARY KEY,
  product_id integer REFERENCES products(id) ON DELETE CASCADE,
  storage_path text,
  "order" integer DEFAULT 0,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- orders
CREATE TABLE IF NOT EXISTS orders (
  id serial PRIMARY KEY,
  order_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES profiles(id),
  customer_name text,
  customer_phone text,
  customer_email text,
  shipping_address jsonb,
  subtotal numeric NOT NULL,
  shipping numeric DEFAULT 0,
  total numeric NOT NULL,
  currency text DEFAULT 'INR',
  payment_status text DEFAULT 'payment_pending',
  order_status text DEFAULT 'processing',
  created_at timestamptz DEFAULT now()
);

-- order_items
CREATE TABLE IF NOT EXISTS order_items (
  id serial PRIMARY KEY,
  order_id integer REFERENCES orders(id) ON DELETE CASCADE,
  product_id integer,
  product_name text,
  product_sku text,
  unit_price numeric NOT NULL,
  quantity integer NOT NULL,
  line_total numeric NOT NULL
);

-- payment_records
CREATE TABLE IF NOT EXISTS payment_records (
  id serial PRIMARY KEY,
  order_id integer REFERENCES orders(id) ON DELETE CASCADE,
  method text,
  upi_id text,
  upi_txn_ref text,
  amount numeric,
  status text DEFAULT 'pending_verification',
  created_at timestamptz DEFAULT now()
);

-- business_settings
CREATE TABLE IF NOT EXISTS business_settings (
  id serial PRIMARY KEY,
  key text UNIQUE NOT NULL,
  value jsonb
);

-- admin audit
CREATE TABLE IF NOT EXISTS admin_notes (
  id serial PRIMARY KEY,
  admin_id uuid REFERENCES profiles(id),
  order_id integer REFERENCES orders(id),
  note text,
  created_at timestamptz DEFAULT now()
);

COMMIT;

-- RLS and policies will be added via SQL script or pg function by the operator
