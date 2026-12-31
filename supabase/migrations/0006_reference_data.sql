-- Structural reference data only. No products, prices or delivery fees.
insert into public.permissions (key, description) values
  ('admin.access','Open the admin dashboard'),('superadmin.access','Open the super admin dashboard'),
  ('catalogue.manage','Products, categories and collections'),('inventory.manage','Stock and allocations'),
  ('orders.manage','Orders'),('fulfilment.manage','Fulfilment and preorders'),('shipping.manage','Zones and pickup points'),
  ('customers.view','Customer records'),('marketing.manage','Banners, homepage, promotions'),('support.manage','Support and reviews'),
  ('suppliers.manage','Suppliers, imports and costs'),('pricing.manage','Pricing rules and rates'),
  ('finance.view','Payments and finance'),('refunds.manage','Approve refunds'),('analytics.view','Analytics'),
  ('roles.manage','Staff and roles'),('settings.manage','Settings and feature flags'),('audit.view','Audit logs'),('system.view','System health');
insert into public.roles (key, name, is_system) values ('super_admin','Super Admin',true), ('admin','Admin',true);
insert into public.role_permissions select r.id, p.key from public.roles r cross join public.permissions p where r.key = 'super_admin';
insert into public.role_permissions select r.id, p.key from public.roles r cross join public.permissions p
  where r.key = 'admin' and p.key in ('admin.access','catalogue.manage','inventory.manage','orders.manage','fulfilment.manage',
    'shipping.manage','customers.view','marketing.manage','support.manage');
insert into public.currencies (code, name, is_enabled) values ('GHS','Ghana Cedi',true),('USD','US Dollar',false),('GBP','Pound Sterling',false),('EUR','Euro',false),('NGN','Naira',false),('CNY','Yuan Renminbi',false);
insert into public.feature_flags (key, enabled, description) values
  ('registration',true,'Allow new accounts'),('wishlist',false,'Wishlist'),('guest_cart',false,'Guest cart'),('flash_sales',false,'Flash sales'),
  ('reviews',false,'Product reviews'),('push',false,'Push notifications'),('sound',false,'Sound'),('supplier_imports',false,'Imports'),
  ('preorders',false,'Preorder purchases'),('multi_currency',false,'Display currencies'),('pwa',false,'PWA install'),('promotions',false,'Promotions'),('maintenance',false,'Maintenance mode');
insert into public.homepage_sections (type, heading, sort_order, status) values
  ('banners',null,10,'published'),('categories','Shop by category',20,'published'),('bento','Explore',30,'published'),
  ('new-arrivals','New arrivals',40,'published'),('collections','Collections',50,'published'),('discover','Discover more',60,'published'),('newsletter',null,70,'published');
