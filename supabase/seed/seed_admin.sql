BEGIN;

INSERT INTO roles (name)
VALUES ('admin')
ON CONFLICT (name) DO NOTHING;

-- Placeholder profile entry before invite acceptance.
INSERT INTO profiles (id, email, full_name, role_id)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'shastriniteshns7@gmail.com',
  'Admin Placeholder',
  (SELECT id FROM roles WHERE name = 'admin')
)
ON CONFLICT (id)
DO UPDATE SET
  email = EXCLUDED.email,
  full_name = EXCLUDED.full_name,
  role_id = EXCLUDED.role_id;

COMMIT;
