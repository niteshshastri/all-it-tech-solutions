-- Seed categories and products (initial)

BEGIN;

-- insert categories
INSERT INTO categories (name, slug, description) VALUES
('Laptops','laptops','New laptops'),
('Refurbished Laptops','refurbished-laptops','Refurbished laptops'),
('Desktops','desktops','Desktop computers'),
('Monitors','monitors','Monitors'),
('Accessories','accessories','Accessories'),
('RAM','ram','Memory modules'),
('SSDs','ssds','Solid State Drives'),
('Chargers & Adapters','chargers-adapters','Chargers and adapters'),
('Keyboards & Mice','keyboards-mice','Input devices'),
('Laptop Accessories','laptop-accessories','Accessories for laptops'),
('Other IT Products','other-it-products','Other IT products')
ON CONFLICT (slug) DO NOTHING;

-- helper to get category id

-- Refurbished laptops
INSERT INTO products (name, slug, description, specifications, price, category_id, brand, condition, warranty, stock_quantity, stock_status, verify_required)
VALUES
('Dell Latitude 7490','dell-latitude-7490-i7-16gb-256nvme','Refurbished Dell Latitude 7490','[{"label":"CPU","value":"Core i7 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"256GB NVMe SSD"},{"label":"Display","value":"14-inch FHD"},{"label":"OS","value":"Windows 11 Pro"}]',27500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Dell','Refurbished',NULL,NULL,'unknown',true),
('Lenovo ThinkPad X390','lenovo-thinkpad-x390-i7-16gb-512nvme','Refurbished Lenovo ThinkPad X390','[{"label":"CPU","value":"i7 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB NVMe SSD"},{"label":"Display","value":"13.3-inch FHD"},{"label":"OS","value":"Windows 11 Pro"}]',28500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Lenovo','Refurbished',NULL,NULL,'unknown',true),
('Lenovo (Core i3)','lenovo-core-i3-2ndgen-8gb-320gb','Lenovo laptop (as listed)','[{"label":"CPU","value":"Intel Core i3 2nd Generation"},{"label":"RAM","value":"8GB"},{"label":"Storage","value":"320GB HDD"},{"label":"OS","value":"Windows 10"}]',7000,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Lenovo','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 840 G5/G6','hp-elitebook-840-g5-g6-i5-8gb-256','HP EliteBook 840 G5/G6','[{"label":"CPU","value":"Intel Core i5 8th Generation"},{"label":"RAM","value":"8GB"},{"label":"Storage","value":"256GB"},{"label":"Display","value":"14-inch FHD"}]',25000,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('Dell Latitude 5510','dell-latitude-5510-i5-16gb-512ssd','Dell Latitude 5510','[{"label":"CPU","value":"Intel Core i5 10th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB SSD"},{"label":"Display","value":"15.6-inch FHD"}]',35000,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Dell','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 840 G5/G6 (16GB)','hp-elitebook-840-g5-g6-i5-16gb-256ssd','HP EliteBook 840 G5/G6 (16GB)','[{"label":"CPU","value":"Intel Core i5 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"256GB SSD"},{"label":"Display","value":"14-inch FHD"}]',25000,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 840 G6 i7 16GB 512GB','hp-elitebook-840-g6-i7-16gb-512ssd','HP EliteBook 840 G6','[{"label":"CPU","value":"Intel Core i7 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB SSD"},{"label":"Display","value":"14-inch FHD"}]',29900,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 840 G8 2-in-1','hp-elitebook-840-g8-2in1-i7-16gb-1tb','HP EliteBook 840 G8 2-in-1','[{"label":"CPU","value":"Intel Core i7 11th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"1TB SSD"},{"label":"Display","value":"14-inch FHD"},{"label":"Convertible","value":"360-degree"}]',54500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('HP ProBook 455 G8','hp-probook-455-g8-i5-8gb-512ssd','HP ProBook 455 G8','[{"label":"CPU","value":"Intel Core i5 11th Generation"},{"label":"RAM","value":"8GB"},{"label":"Storage","value":"512GB SSD"},{"label":"Display","value":"15.6-inch HD"}]',37500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 830 G7 2-in-1','hp-elitebook-830-g7-2in1-i5-16gb-512ssd','HP EliteBook 830 G7 2-in-1','[{"label":"CPU","value":"Intel Core i5 10th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB SSD"},{"label":"Display","value":"13.3-inch FHD"},{"label":"Convertible","value":"2-in-1"}]',41500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('Dell Latitude 7490 (i7 512GB)','dell-latitude-7490-i7-16gb-512nvme','Dell Latitude 7490 (512GB)','[{"label":"CPU","value":"Intel Core i7 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB NVMe SSD"}]',32000,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Dell','Refurbished',NULL,NULL,'unknown',true),
('Dell Latitude 5400 i7 16GB 512GB','dell-latitude-5400-i7-16gb-512ssd','Dell Latitude 5400','[{"label":"CPU","value":"Intel Core i7 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB SSD"}]',29500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Dell','Refurbished',NULL,NULL,'unknown',true),
('HP EliteBook 840 G3','hp-elitebook-840-g3-8gb-256ssd','HP EliteBook 840 G3','[{"label":"RAM","value":"8GB"},{"label":"Storage","value":"256GB SSD"}]',18500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'HP','Refurbished',NULL,NULL,'unknown',true),
('Lenovo ThinkPad X390 (i5)','lenovo-thinkpad-x390-i5-16gb-512nvme','Lenovo ThinkPad X390 (i5)','[{"label":"CPU","value":"Intel Core i5 8th Generation"},{"label":"RAM","value":"16GB"},{"label":"Storage","value":"512GB NVMe SSD"}]',21500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Lenovo','Refurbished',NULL,NULL,'unknown',true),
('Lenovo ThinkPad T470','lenovo-thinkpad-t470-i5-8gb-256nvme','Lenovo ThinkPad T470','[{"label":"CPU","value":"Intel Core i5 7th Generation"},{"label":"RAM","value":"8GB"},{"label":"Storage","value":"256GB NVMe SSD"}]',17500,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Lenovo','Refurbished',NULL,NULL,'unknown',true),
('Dell Latitude 5570','dell-latitude-5570-i5-8gb-256ssd','Dell Latitude 5570','[{"label":"CPU","value":"Intel Core i5 7th Generation"},{"label":"RAM","value":"8GB"},{"label":"Storage","value":"256GB SSD"}]',18900,(SELECT id FROM categories WHERE slug='refurbished-laptops'),'Dell','Refurbished',NULL,NULL,'unknown',true);

-- Accessories and other products
INSERT INTO products (name, slug, description, price, category_id, brand, condition, stock_status, verify_required)
VALUES
('Wireless Keyboard Mouse KM3322W','km3322w-wireless-km','Wireless Keyboard Mouse KM3322W',1099,(SELECT id FROM categories WHERE slug='accessories'),'Generic','New','unknown',true),
('Kingstone 16GB RAM PC4','kingstone-16gb-ram','Kingstone 16GB RAM PC4 2666/3200MHz',2100,(SELECT id FROM categories WHERE slug='ram'),'Kingstone','New','unknown',true),
('HP CS10 Wireless Keyboard Mouse Combo','hp-cs10-km','HP CS10 Wireless Keyboard Mouse Combo',1250,(SELECT id FROM categories WHERE slug='keyboards-mice'),'HP','New','unknown',true),
('Zebronics Wired Keyboard Mouse 555 Combo','zebronics-555-combo','Zebronics Wired Keyboard Mouse 555 Combo',499,(SELECT id FROM categories WHERE slug='keyboards-mice'),'Zebronics','New','unknown',true),
('Original HP Adapter 65W Blue pin 4.5mm','hp-65w-blue-4-5mm','Original HP Adapter 65W Blue pin 4.5mm',900,(SELECT id FROM categories WHERE slug='chargers-adapters'),'HP','New','unknown',true),
('Original Dell 65W AC Adapter Round big pin','dell-65w-round','Original Dell 65W AC Adapter Round big pin',1200,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Dell','New','unknown',true),
('Original Dell 65W Type-C Adapter','dell-65w-typec','Original Dell 65W Type-C Adapter',1500,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Dell','New','unknown',true),
('Original Dell 65W Small Pin Charger','dell-65w-smallpin-1','Original Dell 65W Small Pin Charger',1150,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Dell','New','unknown',true),
('Original Dell 65W Small Pin Charger (alt)','dell-65w-smallpin-2','Original Dell 65W Small Pin Charger',1000,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Dell','New','unknown',true),
('Original HP 65W Type-C Charger','hp-65w-typec','Original HP 65W Type-C Charger',1500,(SELECT id FROM categories WHERE slug='chargers-adapters'),'HP','New','unknown',true),
('Original Lenovo 65W Type-C Adapter','lenovo-65w-typec','Original Lenovo 65W Type-C Adapter',1000,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Lenovo','New','unknown',true),
('Original Lenovo 65W USB Adapter','lenovo-65w-usb','Original Lenovo 65W USB Adapter',1000,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Lenovo','New','unknown',true),
('Original Lenovo 65W Small Pin Adapter','lenovo-65w-smallpin','Original Lenovo 65W Small Pin Adapter',1000,(SELECT id FROM categories WHERE slug='chargers-adapters'),'Lenovo','New','unknown',true),
('Samsung 8GB DDR4 2666 RAM','samsung-8gb-ddr4-2666','Samsung 8GB DDR4 2666 RAM',1350,(SELECT id FROM categories WHERE slug='ram'),'Samsung','New','unknown',true),
('Hynix 8GB DDR4 3200MHz Laptop RAM','hynix-8gb-ddr4-3200','Hynix 8GB DDR4 3200MHz Laptop RAM',1350,(SELECT id FROM categories WHERE slug='ram'),'Hynix','New','unknown',true),
('EVM 512GB SATA SSD','evm-512gb-sata','EVM 512GB SATA SSD',2500,(SELECT id FROM categories WHERE slug='ssds'),'EVM','New','unknown',true),
('EVM SATA 256GB SSD','evm-256gb-sata','EVM SATA 256GB SSD',1600,(SELECT id FROM categories WHERE slug='ssds'),'EVM','New','unknown',true),
('EVM NVMe 512GB SSD','evm-512gb-nvme','EVM NVMe 512GB SSD',2600,(SELECT id FROM categories WHERE slug='ssds'),'EVM','New','unknown',true),
('Samsung 512GB NVMe SSD','samsung-512gb-nvme','Samsung 512GB NVMe SSD',3300,(SELECT id FROM categories WHERE slug='ssds'),'Samsung','New','unknown',true),
('Original Dell Wireless Mouse','dell-wireless-mouse','Original Dell Wireless Mouse',650,(SELECT id FROM categories WHERE slug='keyboards-mice'),'Dell','New','unknown',true),
('Original HP Wireless Mouse','hp-wireless-mouse','Original HP Wireless Mouse',590,(SELECT id FROM categories WHERE slug='keyboards-mice'),'HP','New','unknown',true),
('Laptop Sleeve','laptop-sleeve','Laptop Sleeve',150,(SELECT id FROM categories WHERE slug='laptop-accessories'),'Generic','New','unknown',true),
('Metallic Laptop Stand','metallic-laptop-stand','Metallic Laptop Stand',450,(SELECT id FROM categories WHERE slug='laptop-accessories'),'Generic','New','unknown',true);

-- Monitors
INSERT INTO products (name, slug, description, price, category_id, brand, condition, stock_status, verify_required)
VALUES
('Dell P2222H 22-inch Monitor','dell-p2222h-22inch','Dell P2222H 22-inch Monitor',5900,(SELECT id FROM categories WHERE slug='monitors'),'Dell','New','unknown',true),
('Dell 24-inch Borderless Monitor','dell-24-borderless','Dell 24-inch Borderless Monitor - IPS',8500,(SELECT id FROM categories WHERE slug='monitors'),'Dell','New','unknown',true),
('Dell 27-inch Borderless Monitor','dell-27-borderless','Dell 27-inch Borderless Monitor - IPS',9900,(SELECT id FROM categories WHERE slug='monitors'),'Dell','New','unknown',true);

COMMIT;
