# Maintenance log

Newest first.

## 2027-01-01
- Backups set up; first release backup passed a restore test; tag `stable-2027-01-01` on the last pushed version.
- Cleanup: removed temporary scripts and logs outside the project and the TypeScript build cache.
- Checked: no unused source modules or dependencies.
- Kept on purpose: brand assets, banner originals and zips, category icons, product spreadsheet and pictures in `outputs/`, the two preview pictures (origin not established), and banner files in `public/` (the database points at them).

## 2027-01-01 (motion work)
Removed temporary edit scripts and stopped the temporary test server. No dependencies added.

## 2027-01-01 (unused files)
With the owner's approval, deleted Buyyst-preview.png, Buyyst-Icons-Preview.png and scripts/icons.mjs (nothing used them). Earlier committed copies remain in Git history.

## 2027-01-01 (product batch 02)
Added 264 products (1,191 pictures), 5 categories and 5 banners from the owner's `cold/batch 2` files, published as the spreadsheet states. Supplier listing and retailer codes were not imported. Temporary import scripts removed.
