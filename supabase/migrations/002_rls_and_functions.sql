-- RLS policies and atomic order creation function

BEGIN;

-- Ensure roles.admin exists
INSERT INTO roles (name) VALUES ('admin') ON CONFLICT (name) DO NOTHING;

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Profiles: allow users to select/insert/update their own profile
CREATE POLICY "profiles_is_owner" ON profiles
  FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Orders: customers can insert and view their own orders; admins can view all
CREATE POLICY "orders_insert_customer" ON orders
  FOR INSERT
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY "orders_select_owner_or_admin" ON orders
  FOR SELECT
  USING (
    customer_id = auth.uid()
    OR EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin')
  );

CREATE POLICY "orders_update_admin" ON orders
  FOR UPDATE
  USING (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'));

-- Products: public can select; only admins can insert/update/delete
CREATE POLICY "products_public_select" ON products
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "products_admin_write" ON products
  FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'));

-- Product images: admin-only writes; public selects only for active products
CREATE POLICY "product_images_admin_write" ON product_images
  FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles p JOIN roles r ON p.role_id = r.id WHERE p.id = auth.uid() AND r.name = 'admin'));

-- Create atomic order creation function to validate price and stock and decrement stock safely
-- Usage: select create_order(cart_jsonb, customer_uuid, customer_name, customer_phone, customer_email, shipping_address_jsonb, shipping_numeric);

CREATE OR REPLACE FUNCTION create_order(
  cart jsonb,
  customer_id uuid,
  customer_name text,
  customer_phone text,
  customer_email text,
  shipping_address jsonb,
  shipping numeric DEFAULT 0
) RETURNS jsonb AS $$
DECLARE
  item jsonb;
  pid int;
  qty int;
  p_price numeric;
  p_stock int;
  p_name text;
  line_total numeric;
  subtotal numeric := 0;
  new_stock int;
  order_rec RECORD;
  order_id int;
  order_number text := ('ORD' || to_char(now(), 'YYYYMMDDHH24MISS') || floor(random()*1000)::int::text);
BEGIN
  IF jsonb_typeof(cart) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Cart must be a jsonb array';
  END IF;

  -- Lock product rows and compute totals
  FOR item IN SELECT * FROM jsonb_array_elements(cart)
  LOOP
    pid := (item->>'product_id')::int;
    qty := (item->>'quantity')::int;

    SELECT price, stock_quantity, name INTO p_price, p_stock, p_name FROM products WHERE id = pid FOR UPDATE;

    IF p_price IS NULL THEN
      RAISE EXCEPTION 'Product % does not exist', pid;
    END IF;

    IF p_stock IS NULL THEN
      RAISE EXCEPTION 'Product % stock unknown', pid;
    END IF;

    IF p_stock < qty THEN
      RAISE EXCEPTION 'Not enough stock for product % (available: %, requested: %)', pid, p_stock, qty;
    END IF;

    new_stock := p_stock - qty;
    UPDATE products SET stock_quantity = new_stock, stock_status = CASE WHEN new_stock <= 0 THEN 'out_of_stock' WHEN new_stock < 5 THEN 'low_stock' ELSE 'in_stock' END, updated_at = now() WHERE id = pid;

    line_total := p_price * qty;
    subtotal := subtotal + line_total;
  END LOOP;

  -- Insert order with snapshot values
  INSERT INTO orders (order_number, customer_id, customer_name, customer_phone, customer_email, shipping_address, subtotal, shipping, total, currency)
  VALUES (order_number, customer_id, customer_name, customer_phone, customer_email, shipping_address, subtotal, shipping, subtotal + shipping, 'INR')
  RETURNING id INTO order_id;

  -- Insert order items
  FOR item IN SELECT * FROM jsonb_array_elements(cart)
  LOOP
    pid := (item->>'product_id')::int;
    qty := (item->>'quantity')::int;

    SELECT price, name INTO p_price, p_name FROM products WHERE id = pid;
    line_total := p_price * qty;

    INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, line_total)
    VALUES (order_id, pid, p_name, p_price, qty, line_total);
  END LOOP;

  RETURN jsonb_build_object('order_id', order_id, 'order_number', order_number, 'total', subtotal + shipping);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMIT;
