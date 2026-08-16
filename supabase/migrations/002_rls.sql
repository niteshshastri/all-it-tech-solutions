BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

ALTER TABLE categories ADD COLUMN IF NOT EXISTS archived_at timestamptz;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_bestseller boolean NOT NULL DEFAULT false;
ALTER TABLE products ADD COLUMN IF NOT EXISTS archived_at timestamptz;

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_records ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS profiles_owner_select ON profiles;
DROP POLICY IF EXISTS profiles_owner_update ON profiles;
CREATE POLICY profiles_owner_select ON profiles
  FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY profiles_owner_update ON profiles
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS orders_customer_select ON orders;
DROP POLICY IF EXISTS orders_customer_insert ON orders;
DROP POLICY IF EXISTS orders_admin_all ON orders;
CREATE POLICY orders_customer_select ON orders
  FOR SELECT
  USING (auth.uid() = customer_id);

CREATE POLICY orders_customer_insert ON orders
  FOR INSERT
  WITH CHECK (auth.uid() = customer_id);

CREATE POLICY orders_admin_all ON orders
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

DROP POLICY IF EXISTS order_items_customer_select ON order_items;
DROP POLICY IF EXISTS order_items_customer_insert ON order_items;
DROP POLICY IF EXISTS order_items_admin_all ON order_items;
CREATE POLICY order_items_customer_select ON order_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.customer_id = auth.uid()
    )
  );

CREATE POLICY order_items_customer_insert ON order_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = order_items.order_id AND o.customer_id = auth.uid()
    )
  );

CREATE POLICY order_items_admin_all ON order_items
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

DROP POLICY IF EXISTS products_public_select ON products;
DROP POLICY IF EXISTS products_admin_write ON products;
CREATE POLICY products_public_select ON products
  FOR SELECT
  USING (true);

CREATE POLICY products_admin_write ON products
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

DROP POLICY IF EXISTS product_images_public_select ON product_images;
DROP POLICY IF EXISTS product_images_admin_write ON product_images;
CREATE POLICY product_images_public_select ON product_images
  FOR SELECT
  USING (true);

CREATE POLICY product_images_admin_write ON product_images
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

DROP POLICY IF EXISTS payment_records_customer_select ON payment_records;
DROP POLICY IF EXISTS payment_records_customer_insert ON payment_records;
DROP POLICY IF EXISTS payment_records_admin_all ON payment_records;
CREATE POLICY payment_records_customer_select ON payment_records
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = payment_records.order_id AND o.customer_id = auth.uid()
    )
  );

CREATE POLICY payment_records_customer_insert ON payment_records
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = payment_records.order_id AND o.customer_id = auth.uid()
    )
  );

CREATE POLICY payment_records_admin_all ON payment_records
  FOR ALL
  USING (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM profiles p
      JOIN roles r ON r.id = p.role_id
      WHERE p.id = auth.uid() AND r.name = 'admin'
    )
  );

CREATE OR REPLACE FUNCTION decrement_product_stock(
  p_product_id integer,
  p_quantity integer
)
RETURNS TABLE (
  product_id integer,
  remaining_stock integer,
  unit_price numeric,
  product_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_stock integer;
  v_price numeric;
  v_name text;
BEGIN
  IF p_quantity IS NULL OR p_quantity <= 0 THEN
    RAISE EXCEPTION 'Quantity must be greater than 0';
  END IF;

  SELECT stock_quantity, price, name
  INTO v_stock, v_price, v_name
  FROM products
  WHERE id = p_product_id
    AND is_active = true
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product % not found or inactive', p_product_id;
  END IF;

  IF v_stock IS NULL OR v_stock < p_quantity THEN
    RAISE EXCEPTION 'Insufficient stock for product %', p_product_id;
  END IF;

  UPDATE products
  SET stock_quantity = stock_quantity - p_quantity,
      stock_status = CASE
        WHEN stock_quantity - p_quantity > 0 THEN 'in_stock'
        ELSE 'out_of_stock'
      END,
      updated_at = now()
  WHERE id = p_product_id
  RETURNING stock_quantity INTO v_stock;

  RETURN QUERY SELECT p_product_id, v_stock, v_price, v_name;
END;
$$;

CREATE OR REPLACE FUNCTION create_order_with_stock(
  p_customer_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_shipping_address jsonb,
  p_items jsonb,
  p_currency text DEFAULT 'INR'
)
RETURNS TABLE (
  order_id integer,
  order_number text,
  total numeric
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_item jsonb;
  v_product_id integer;
  v_quantity integer;
  v_product record;
  v_order_id integer;
  v_order_number text;
  v_subtotal numeric := 0;
BEGIN
  IF p_customer_id IS NULL THEN
    RAISE EXCEPTION 'Customer is required';
  END IF;

  IF p_items IS NULL OR jsonb_typeof(p_items) <> 'array' OR jsonb_array_length(p_items) = 0 THEN
    RAISE EXCEPTION 'Cart items are required';
  END IF;

  FOR v_item IN SELECT jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::integer;
    v_quantity := (v_item->>'quantity')::integer;

    IF v_product_id IS NULL OR v_quantity IS NULL OR v_quantity <= 0 THEN
      RAISE EXCEPTION 'Invalid cart item';
    END IF;

    SELECT *
    INTO v_product
    FROM decrement_product_stock(v_product_id, v_quantity);

    v_subtotal := v_subtotal + (v_product.unit_price * v_quantity);
  END LOOP;

  v_order_number := 'ORD-' || to_char(now(), 'YYYYMMDDHH24MISS') || '-' || floor(random() * 10000)::int;

  INSERT INTO orders (
    order_number,
    customer_id,
    customer_name,
    customer_phone,
    customer_email,
    shipping_address,
    subtotal,
    shipping,
    total,
    currency,
    payment_status,
    order_status
  )
  VALUES (
    v_order_number,
    p_customer_id,
    nullif(trim(p_customer_name), ''),
    nullif(trim(p_customer_phone), ''),
    nullif(trim(p_customer_email), ''),
    coalesce(p_shipping_address, '{}'::jsonb),
    v_subtotal,
    0,
    v_subtotal,
    coalesce(nullif(trim(p_currency), ''), 'INR'),
    'payment_pending',
    'processing'
  )
  RETURNING id INTO v_order_id;

  FOR v_item IN SELECT jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::integer;
    v_quantity := (v_item->>'quantity')::integer;

    SELECT id, name, price
    INTO v_product
    FROM products
    WHERE id = v_product_id;

    INSERT INTO order_items (
      order_id,
      product_id,
      product_name,
      product_sku,
      unit_price,
      quantity,
      line_total
    )
    VALUES (
      v_order_id,
      v_product_id,
      v_product.name,
      null,
      v_product.price,
      v_quantity,
      v_product.price * v_quantity
    );
  END LOOP;

  RETURN QUERY SELECT v_order_id, v_order_number, v_subtotal;
END;
$$;

CREATE OR REPLACE FUNCTION sync_profile_role_by_email(
  p_email text,
  p_role_name text,
  p_full_name text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_role_id integer;
BEGIN
  SELECT id INTO v_role_id FROM roles WHERE name = p_role_name;

  IF v_role_id IS NULL THEN
    RAISE EXCEPTION 'Role % does not exist', p_role_name;
  END IF;

  SELECT id INTO v_user_id
  FROM auth.users
  WHERE lower(email) = lower(p_email)
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'No auth user found for %', p_email;
  END IF;

  DELETE FROM profiles WHERE lower(email) = lower(p_email) AND id <> v_user_id;

  INSERT INTO profiles (id, email, full_name, role_id)
  VALUES (v_user_id, lower(p_email), p_full_name, v_role_id)
  ON CONFLICT (id)
  DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, profiles.full_name),
    role_id = EXCLUDED.role_id;

  RETURN v_user_id;
END;
$$;

COMMIT;
