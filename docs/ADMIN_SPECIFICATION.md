# BUYYST — COMPLETE ADMINISTRATION SYSTEM & PRODUCT SOURCING ENGINE

## 1. YOUR ASSIGNMENT

Act as a senior full-stack engineer, software architect, UI/UX designer, database engineer, cybersecurity engineer and e-commerce operations specialist.

You are working on the existing Buyyst e-commerce application.

The Admin and Super Admin dashboards are currently incomplete and require significant development, functional improvements, visual refinement and complete backend integration.

Your assignment is to audit, improve and complete both dashboards and introduce a powerful supplier product discovery, fetching, importing, review and approval system, starting with AliExpress.

Do not rebuild the entire Buyyst application.

Work within the existing architecture, technology stack, brand identity, database structure and development roadmap.

Preserve existing working functionality.

The final administrative system must allow the business owner and authorised staff to operate the entire Buyyst business without editing source code.

Do not create a generic dashboard template.

Build a complete, professional e-commerce management application.

---

# PART 1 — EXISTING PROJECT AUDIT

## 2. INSPECT THE CURRENT IMPLEMENTATION

Before making changes, inspect:

- The entire existing codebase.
- Admin routes.
- Super Admin routes.
- Existing dashboard components.
- Supabase database schema.
- Database migrations.
- Authentication.
- Role-based access control.
- Existing API routes.
- Server actions.
- Product management functionality.
- Product variants.
- Inventory management.
- Preorder management.
- Order management.
- Customer management.
- Payment integration.
- Cloudinary integration.
- Notification system.
- Brand assets.
- UI inspiration.
- Existing project documentation.
- Existing task registry.
- Current implementation progress.

Identify:

- Missing pages.
- Incomplete pages.
- Broken navigation.
- Non-functional buttons.
- Placeholder components.
- Hardcoded statistics.
- Fake data.
- Missing database integrations.
- Missing CRUD operations.
- Missing pagination.
- Missing search functionality.
- Missing filtering.
- Missing permissions.
- Missing validation.
- Missing error handling.
- Missing loading states.
- Missing responsive layouts.
- Security vulnerabilities.
- Duplicate functionality.
- Poorly structured components.
- Inconsistent design.

Create an administrative audit report.

Classify every existing feature as:

- Fully functional.
- Partially implemented.
- Frontend only.
- Backend only.
- Not implemented.
- Broken.
- Requires improvement.
- Blocked by external dependencies.

Do not assume a page is complete simply because it exists.

Verify its actual behaviour.

---

## 3. PRESERVE THE EXISTING TECHNOLOGY STACK

Continue using the existing Buyyst stack:

| Technology | Purpose |
|---|---|
| Next.js App Router | Application framework |
| TypeScript | Type safety |
| Tailwind CSS | Custom styling |
| shadcn/ui | Accessible UI components |
| Motion | Interface animations |
| GSAP + ScrollTrigger | Advanced animations |
| Lenis | Appropriate smooth scrolling |
| Lucide React | Iconography |
| Supabase | Database, authentication and realtime |
| Cloudinary | Product images and media |
| Paystack | Payments |
| React Hook Form | Form management |
| Zod | Validation |
| Resend | Transactional emails |
| Vercel | Deployment |

Use existing supporting libraries where appropriate.

TanStack Table may be used for advanced administrative tables.

TanStack Query may be used for appropriate server-state management.

Recharts may be used for dashboard analytics.

Do not unnecessarily replace existing libraries or introduce conflicting dependencies.

---

# PART 2 — ADMINISTRATIVE DESIGN SYSTEM

## 4. PROFESSIONAL DASHBOARD DESIGN

The Admin and Super Admin interfaces must feel like complete enterprise-grade management applications.

Research appropriate administrative design patterns from:

- Shopify Admin.
- Stripe Dashboard.
- Shopify Polaris.
- Linear.
- Vercel Dashboard.
- Amazon Seller Central.
- Modern inventory management applications.
- Modern e-commerce administration systems.

Use these as inspiration, not templates to copy.

The administrative interface must use the supplied Buyyst brand identity.

Requirements:

- Clean and professional.
- Modern typography.
- Strong visual hierarchy.
- Consistent spacing.
- Appropriate information density.
- Responsive layouts.
- Intuitive navigation.
- Accessible components.
- Meaningful micro-interactions.
- Professional charts.
- Advanced data tables.
- Well-designed forms.
- Clear operational status indicators.
- Consistent action buttons.
- Complete light and dark themes.

Avoid:

- Generic AI-generated dashboards.
- Excessive empty space.
- Oversized statistics cards.
- Repetitive card layouts.
- Unnecessary gradients.
- Excessive glassmorphism.
- Random decorative elements.
- Fake graphs.
- Static statistics.
- Placeholder pages.
- Non-functional controls.

Prioritise productivity and operational efficiency.

---

## 5. ADMIN DASHBOARD LAYOUT

Create a reusable administrative application shell.

### Sidebar

Include:

- Buyyst logo.
- Dashboard navigation.
- Grouped navigation sections.
- Collapsible menu groups.
- Active page indicators.
- Notification counters where relevant.
- Expand and collapse functionality.
- Mobile navigation drawer.
- Tooltips when collapsed.
- Staff profile.
- Logout.

Persist sidebar preferences.

### Top navigation

Include:

- Breadcrumbs.
- Global administrative search.
- Quick-create button.
- Notification centre.
- Theme switcher.
- Profile menu.
- Appropriate system status indicators.
- Current user role.

### Main content

Every page should have:

- Page title.
- Helpful page description.
- Relevant primary actions.
- Contextual secondary actions.
- Appropriate filters.
- Actual content.
- Loading states.
- Empty states.
- Error states.
- Permission-denied states.

### Mobile and tablet

The dashboards must remain functional on smaller devices.

Support:

- Responsive sidebar drawers.
- Touch-friendly controls.
- Scrollable tables where necessary.
- Alternative card layouts for complex records.
- Mobile-friendly forms.
- Responsive charts.
- Appropriate sticky action bars.

Do not allow uncontrolled horizontal page overflow.

---

# PART 3 — COMPLETE ADMIN NAVIGATION

## 6. ADMIN SIDEBAR STRUCTURE

Organise the Admin sidebar into logical groups.

### Overview

- Dashboard
- Activity

### Catalogue

- All Products
- Add Product
- Categories
- Collections
- Brands
- Product Attributes
- Product Reviews

### Product Sourcing

- Discover Products
- Import Products
- Pending Approval
- Approved Products
- Rejected Products
- Import History
- Supplier Updates

### Sales

- All Orders
- Pending Orders
- Preorders
- Returns
- Refund Requests
- Transactions

### Inventory and Fulfilment

- Inventory
- Stock Movements
- Supplier Shipments
- Product Arrivals
- Fulfilment Queue
- Deliveries
- Pickup Locations

### Customers

- All Customers
- Customer Groups
- Customer Support

### Marketing

- Promotions
- Coupons
- Flash Sales
- Campaigns
- Promotional Banners
- Homepage Manager
- Newsletter Subscribers

### Content

- Media Library
- Pages
- Announcements

### Reports

- Sales Reports
- Product Reports
- Inventory Reports
- Preorder Reports
- Campaign Reports

### Settings

- Store Settings
- Shipping Settings
- Notification Settings
- Profile Settings

Only display navigation items the current staff member has permission to access.

Do not create menu items that lead to unfinished or empty pages.

Register implementation tasks for every page.

---

# PART 4 — GLOBAL DATA TABLE SYSTEM

## 7. ADVANCED REUSABLE DATA TABLES

Create a reusable administrative data table system.

Use it across products, orders, customers, inventory, preorders, imported products, transactions, staff, audit logs and other appropriate modules.

Every relevant table must support:

- Server-side pagination.
- Search.
- Sorting.
- Column filtering.
- Multiple filters.
- Date range filtering.
- Row selection.
- Select all visible records.
- Bulk actions.
- Column visibility controls.
- Configurable page sizes.
- Loading skeletons.
- Empty states.
- Error states.
- Refresh functionality.
- Row action menus.
- Responsive layouts.
- Record count.
- Accessible keyboard interaction.

Support page sizes:

- 10 records.
- 25 records.
- 50 records.
- 100 records.

Display pagination information such as:

Showing 26–50 of 1,248 products.

Include:

- Previous page.
- Next page.
- First page.
- Last page.
- Page numbers.
- Current page indicator.

For very large datasets, use an appropriate cursor-based pagination strategy where it provides better performance.

Do not fetch thousands of records into the browser and paginate them locally.

Synchronise filters, search and sorting with URL query parameters where appropriate.

Preserve table state when administrators return from a detail page.

Support CSV export for authorised datasets.

Bulk operations must explicitly distinguish selected visible records from all records matching a filter.

---

# PART 5 — ADMIN DASHBOARD OVERVIEW

## 8. DASHBOARD — `/admin`

Build a fully functional operational dashboard.

Display real metrics:

- Total revenue.
- Net sales.
- Total orders.
- Pending orders.
- Paid orders.
- Completed orders.
- Cancelled orders.
- Total products.
- Published products.
- Draft products.
- Readily available products.
- Preorder products.
- Out-of-stock products.
- Low-stock products.
- Total customers.
- New customers.
- Pending product approvals.
- Pending supplier imports.
- Delayed preorders.
- Products ready for delivery.
- Products ready for pickup.
- Pending support tickets.

Include:

- Revenue chart.
- Order volume chart.
- Product performance.
- Bestselling products.
- Recent orders.
- Recent customers.
- Recent administrative activity.
- Upcoming preorder arrivals.
- Low-stock alerts.
- Failed payment alerts.
- Import activity.
- Operational tasks requiring attention.

Date filters:

- Today.
- Yesterday.
- Last seven days.
- Last thirty days.
- This month.
- Last month.
- This year.
- Custom range.

Statistics must be calculated from actual database records.

Clearly define each metric.

Do not display fabricated growth percentages or chart data.

Every actionable dashboard card should navigate to its corresponding management page with relevant filters applied.

---

# PART 6 — COMPLETE PRODUCT MANAGEMENT

## 9. ALL PRODUCTS — `/admin/products`

Build a complete product management page.

The administrator must be able to view every product stored in the Buyyst catalogue.

Provide table and optional grid views.

### Product table columns

Include:

- Selection checkbox.
- Product thumbnail.
- Product name.
- Product ID.
- SKU.
- Category.
- Brand.
- Supplier.
- Supplier cost.
- Selling price.
- Promotional price.
- Availability type.
- Inventory quantity.
- Preorder quantity.
- Expected arrival date.
- Publication status.
- Total sales.
- Date created.
- Last updated.
- Actions.

Restrict supplier costs and financial columns to authorised staff.

### Product filters

Include:

- Search by product name.
- Search by SKU.
- Search by product ID.
- Category.
- Subcategory.
- Brand.
- Supplier.
- Availability.
- Publication status.
- Stock level.
- Price range.
- Date created.
- Expected arrival date.
- Imported products.
- Manually created products.

### Product actions

Every product must support:

- View product.
- Preview storefront appearance.
- Edit product.
- Duplicate product.
- Publish product.
- Unpublish product.
- Change availability.
- Update price.
- Update stock.
- Manage variants.
- Archive product.
- Restore archived product.
- Delete eligible product.

### Bulk actions

Support:

- Bulk publish.
- Bulk unpublish.
- Bulk archive.
- Bulk delete where safe.
- Bulk category assignment.
- Bulk price update.
- Bulk promotional price update.
- Bulk availability update.
- Bulk arrival date update.
- Bulk collection assignment.
- Bulk export.

Require confirmation for destructive operations.

Use soft deletion or archiving for products referenced by historical orders.

Preserve order history.

---

## 10. ADD PRODUCT — `/admin/products/new`

Create a comprehensive product creation form.

Do not create a basic form containing only a name, image and price.

Organise the form into clearly defined sections.

### A. Basic information

- Product name.
- Automatically generated editable slug.
- Short description.
- Full description.
- Brand.
- Product type.
- SKU.
- Tags.
- Product condition where applicable.

### B. Categorisation

- Main category.
- Subcategory.
- Additional categories.
- Collections.
- Featured product status.
- Trending product eligibility.

### C. Product media

Support:

- Multiple image uploads.
- Drag-and-drop uploads.
- Main product image selection.
- Gallery images.
- Image reordering.
- Image replacement.
- Image removal.
- Alternative text.
- Image previews.
- Upload progress.
- Optional product videos.

Use Cloudinary.

Support authorised media imports from supplier URLs.

Validate files and prevent unsafe uploads.

### D. Pricing

Include:

- Supplier cost.
- Supplier currency.
- Exchange rate.
- Converted supplier cost in GHS.
- International shipping cost.
- Customs and duties.
- Local handling cost.
- Other expenses.
- Estimated landed cost.
- Selling price.
- Compare-at price.
- Promotional price.
- Profit estimate.
- Profit margin.
- Pricing rules.

Display prices in Ghana Cedis by default.

Calculate financial values accurately.

### E. Product variants

Support:

- Colour.
- Size.
- Material.
- Style.
- Capacity.
- Other custom attributes.

Allow administrators to generate variant combinations.

Each variant may have:

- Unique SKU.
- Images.
- Supplier price.
- Selling price.
- Stock quantity.
- Availability type.
- Expected arrival date.
- Supplier reference.

Allow bulk editing of variants.

### F. Availability and fulfilment

Every product must have an availability configuration.

Options:

1. Readily Available.
2. Preorder.
3. Out of Stock.
4. Coming Soon.

For readily available products:

- Available quantity.
- Reserved quantity.
- Low-stock threshold.
- Estimated delivery period.
- Pickup availability.
- Stock location.

For preorder products:

- Expected arrival date.
- Expected arrival date range.
- Estimated waiting period.
- Preorder quantity limit.
- Unlimited preorder option where appropriate.
- Supplier processing period.
- Estimated local delivery period.
- Customer-facing preorder message.
- Preorder terms.
- Notification settings.

Support different availability settings for individual variants.

Supplier stock availability must remain separate from Buyyst's local stock availability.

An AliExpress product being in stock does not mean the product is physically available in Ghana.

### G. Product specifications

Allow custom specification fields.

Examples:

- Material.
- Dimensions.
- Weight.
- Power requirements.
- Compatibility.
- Package contents.
- Country of origin.
- Care instructions.

### H. Shipping

Include:

- Product weight.
- Package dimensions.
- Shipping class.
- Delivery eligibility.
- Pickup eligibility.
- Applicable shipping rules.

### I. SEO

Include:

- SEO title.
- Meta description.
- Product slug.
- Social sharing image.
- Search visibility.

### J. Publication

Support:

- Save Draft.
- Preview.
- Publish.
- Schedule Publication.
- Cancel.

Warn about unsaved changes.

Validate all required fields before publishing.

---

## 11. EDIT PRODUCT — `/admin/products/[id]/edit`

Provide the complete product creation functionality in edit mode.

Load existing product information from the database.

Support editing:

- Product information.
- Images.
- Categories.
- Variants.
- Prices.
- Inventory.
- Availability.
- Preorder dates.
- Specifications.
- Shipping.
- SEO.
- Publication status.

Maintain appropriate change history.

Product changes must reflect on the storefront.

Invalidate relevant caches after updates.

Never change historical order prices or purchased product snapshots.

When availability changes, evaluate outstanding preorders through the inventory allocation workflow.

---

## 12. PRODUCT DETAILS — `/admin/products/[id]`

Create a dedicated administrative product detail page.

Include:

- Product overview.
- Images.
- Current pricing.
- Supplier information.
- Availability.
- Variants.
- Inventory.
- Sales performance.
- Customer reviews.
- Outstanding preorders.
- Import source.
- Supplier price history.
- Product change history.
- Administrative activity.

Provide quick actions for editing, stock updates, availability changes and publication.

---

# PART 7 — PRODUCT SOURCING CENTRE

## 13. BUYYST SOURCE — SUPPLIER PRODUCT FETCHING ENGINE

Create a complete product sourcing system called:

**Buyyst Source**

Primary route:

`/admin/product-sourcing`

This must be a full administrative module, not a small dialog or basic URL import form.

The objective is to allow administrators to discover products from AliExpress, fetch their available information, review them, configure Buyyst pricing and availability, approve them and publish them to the storefront.

AliExpress is the first supplier integration.

The architecture must support additional suppliers later:

- Pinduoduo.
- 1688.
- Taobao.
- Alibaba.
- Other authorised suppliers.

---

## 14. RESEARCH AND IMPLEMENT REAL SUPPLIER INTEGRATION

Research the current official AliExpress developer platform, approved product APIs, affiliate APIs, authorised product feeds and legitimate third-party product data providers.

Determine:

- Available product search capabilities.
- Product detail endpoints.
- Product image availability.
- Product variant availability.
- Product pricing availability.
- Shipping information availability.
- Authentication requirements.
- API approval requirements.
- Rate limits.
- Usage restrictions.
- API costs.
- Product media reuse permissions.
- Geographic restrictions.

Do not assume that unrestricted catalogue access is available.

Do not invent API endpoints.

Do not fabricate product results.

Do not implement CAPTCHA bypasses, authentication bypasses or anti-bot evasion.

Do not build the feature around unreliable scraping that violates supplier restrictions.

If the official integration cannot provide all required fields, evaluate authorised alternatives.

Document the selected provider and its limitations.

If credentials are required, create the necessary integration settings and environment variable documentation.

Mark the live integration task BLOCKED until valid credentials and access are available.

Continue developing independent administrative functionality.

---

## 15. SUPPLIER ADAPTER ARCHITECTURE

Create a modular supplier adapter system.

Each supplier adapter should support applicable operations such as:

- Search products.
- Fetch product details.
- Fetch variants.
- Fetch images.
- Fetch current prices.
- Fetch availability.
- Fetch shipping estimates.
- Synchronise product information.
- Validate connection.

Each adapter must declare its supported capabilities.

Do not expose unsupported features as functional controls.

Create a normalised internal product format so that different supplier data structures can be imported into Buyyst consistently.

Keep supplier credentials on the server.

Implement rate limiting, timeouts, retry policies, request logging and appropriate caching.

---

## 16. PRODUCT SOURCING OVERVIEW — `/admin/product-sourcing`

Create a dedicated sourcing dashboard.

Display:

- Connected suppliers.
- Total fetched products.
- Pending approvals.
- Approved products.
- Published imported products.
- Rejected products.
- Failed imports.
- Active import jobs.
- Supplier price changes.
- Supplier availability changes.
- Recent sourcing activity.

Provide quick actions:

- Discover Products.
- Fetch by URL.
- Bulk Import.
- Review Pending Products.
- Supplier Settings.

---

## 17. DISCOVER PRODUCTS — `/admin/product-sourcing/discover`

Build a full product discovery interface.

Allow administrators to:

- Select supplier.
- Search by keyword.
- Browse supported supplier categories.
- Paste a product URL.
- Paste multiple product URLs.
- Search by supplier product ID.
- Fetch supported trending products.
- Filter results.
- Select products.
- Import selected products.

### Search controls

Include:

- Supplier selector.
- Search input.
- Category selector.
- Minimum supplier price.
- Maximum supplier price.
- Minimum rating where available.
- Shipping destination where supported.
- Sorting.
- Results per page.
- Fetch Products button.

### Search examples

- Men's sneakers.
- Women's handbags.
- LED strip lights.
- Sunglasses.
- Stainless steel chains.
- Gaming accessories.

### Product result cards

Display:

- Main product image.
- Product name.
- Original supplier price.
- Original currency.
- Converted GHS price.
- Supplier name.
- Supplier rating where available.
- Product rating where available.
- Available variants.
- Shipping estimate where available.
- Source product link.
- Selection checkbox.
- Import status.
- View Details.
- Import Product.

Support grid and table views.

Implement supplier-supported pagination.

Display the actual number of returned results.

Do not invent total catalogue counts when the provider does not return them.

### Import actions

Support:

- Import one product.
- Import selected products.
- Import current page.
- Bulk import through supported methods.

Show import progress.

Allow cancellation of pending jobs where technically possible.

Do not automatically publish fetched products.

---

## 18. FETCH COMPLETE PRODUCT INFORMATION

When fetching a product, retrieve all information available through the authorised integration.

This may include:

- Supplier product ID.
- Product title.
- Short description.
- Full description.
- Main product image.
- Gallery images.
- Product videos.
- Original price.
- Discounted price.
- Price range.
- Supplier currency.
- Variant prices.
- Product colours.
- Product sizes.
- Product variants.
- Product attributes.
- Product specifications.
- Supplier name.
- Supplier identifier.
- Supplier product URL.
- Supplier stock availability.
- Product ratings.
- Review count.
- Supplier ratings.
- Shipping cost.
- Estimated shipping period.
- Product weight.
- Package dimensions.
- Country of origin.
- Last fetched date.

Retrieve only information supported by the provider and permitted for reuse.

Do not invent missing fields.

Store unavailable information as null or explicitly unavailable.

Do not copy supplier reviews into Buyyst's own customer review system.

Supplier ratings and reviews must remain clearly distinguished from genuine Buyyst customer reviews.

---

## 19. IMPORTED PRODUCT STORAGE

All imported products must initially be stored in a private staging area.

Do not immediately create publicly visible storefront products.

Use Supabase for imported product records.

Store:

- Normalised product information.
- Permitted source metadata.
- Supplier references.
- Import timestamps.
- Import job references.
- Review status.
- Administrative changes.
- Approved publication information.

Transfer authorised product images to Cloudinary.

Implement:

- Image download or approved remote ingestion.
- Image optimisation.
- Image validation.
- Duplicate image detection.
- Image upload progress.
- Retry handling.
- Main image selection.
- Gallery management.

Do not expose unapproved product information through public database queries or storefront APIs.

---

## 20. DUPLICATE PRODUCT DETECTION

Prevent duplicate imports.

Check:

- Supplier ID.
- Supplier product ID.
- Normalised source URL.
- Existing imported product records.
- Existing Buyyst product mappings.
- Variant identifiers.

If a product has already been imported:

- Display Already Imported.
- Link to the existing record.
- Allow refreshing supplier information.
- Prevent accidental duplicate creation.

Allow intentional duplication only through a clearly controlled administrative workflow.

---

# PART 8 — PRODUCT APPROVAL SYSTEM

## 21. PENDING APPROVAL — `/admin/product-sourcing/pending`

Create a complete imported product approval queue.

Every fetched and imported product awaiting review must appear here.

Include:

- Product thumbnail.
- Product name.
- Supplier.
- Supplier price.
- Converted GHS price.
- Suggested selling price.
- Variant count.
- Image count.
- Import date.
- Import status.
- Review status.
- Missing required fields.
- Actions.

Support:

- Search.
- Filtering.
- Sorting.
- Pagination.
- Row selection.
- Bulk actions.
- Grid view.
- Table view.

Review statuses:

- Fetching.
- Importing.
- Pending Review.
- Needs Information.
- Approved.
- Published.
- Rejected.
- Failed.
- Archived.

Keep import processing status separate from publication status where appropriate.

---

## 22. COMPLETE PRODUCT REVIEW PAGE

Route:

`/admin/product-sourcing/review/[id]`

Create a dedicated full-page product review and approval interface.

This is one of the most important pages in the sourcing module.

Do not implement the entire review process inside a small modal.

### Recommended layout

On desktop, use a well-organised multi-column layout.

Main content:

- Product images.
- Product information.
- Descriptions.
- Variants.
- Specifications.
- Categorisation.
- Pricing.
- Availability.

Secondary panel:

- Supplier information.
- Import status.
- Pricing summary.
- Validation checklist.
- Customer-facing preview.
- Approval actions.

On mobile, reorganise these sections into an accessible single-column workflow.

### A. Supplier information

Display:

- Supplier name.
- Supplier product ID.
- Original product URL.
- Original price.
- Original currency.
- Last fetched date.
- Available supplier stock information.
- Shipping estimate.
- Refresh Supplier Data button.

### B. Product images

Display all imported images.

Allow the administrator to:

- Select the main image.
- Reorder images.
- Remove unwanted images.
- Upload additional images.
- Replace images.
- Edit alternative text.
- Preview images.
- Exclude inappropriate supplier graphics.

### C. Product information

Allow editing:

- Product name.
- Slug.
- Short description.
- Full description.
- Brand.
- Category.
- Subcategory.
- Collections.
- Tags.
- Specifications.

Allow the administrator to clean up long supplier titles and irrelevant promotional content.

### D. Product pricing

Display original supplier price and currency.

Convert the supplier price to GHS using the configured exchange rate.

Allow the administrator to choose:

**Maintain Supplier Price**

Use the converted supplier price as the initial Buyyst selling price.

**Custom Selling Price**

Manually enter a different Buyyst selling price.

**Percentage Markup**

Apply a percentage increase to the configured cost basis.

**Fixed Markup**

Add a fixed amount in GHS.

**Pricing Rule**

Apply an existing supplier, category or global pricing rule.

**Target Profit Margin**

Calculate the required selling price from the estimated landed cost and target margin.

Display:

- Original supplier price.
- Exchange rate.
- Converted supplier cost.
- Shipping cost.
- Customs estimate.
- Other costs.
- Estimated landed cost.
- Buyyst selling price.
- Estimated gross profit.
- Estimated gross margin.

Allow administrators to maintain the supplier price even if the estimated margin is low, subject to appropriate permissions and warnings.

Do not silently confuse supplier cost with retail price.

### E. Availability configuration

Allow administrators to choose:

- Readily Available.
- Preorder.
- Out of Stock.
- Coming Soon.

If Preorder is selected, require:

- Expected availability date or approved date range.
- Estimated waiting period.
- Preorder limit where applicable.
- Customer-facing availability message.
- Applicable preorder terms.

Automatically calculate the estimated days remaining from the configured date.

If Readily Available is selected, require confirmed local inventory quantity.

Do not assume that supplier availability equals local inventory.

### F. Variants

Display all imported variants.

Allow administrators to:

- Enable or disable variants.
- Edit variant names.
- Edit colours.
- Edit sizes.
- Set variant prices.
- Set variant availability.
- Set variant stock.
- Set variant arrival dates.
- Change variant images.
- Generate Buyyst SKUs.

### G. Storefront preview

Display a live preview of how the product will appear on Buyyst.

Include:

- Product image.
- Product title.
- Selling price in GHS.
- Availability badge.
- Expected arrival date.
- Promotional price.
- Available variants.
- Product card preview.
- Product details preview.

Changes to review fields should update the preview.

### H. Approval checklist

Before publication, validate:

- Product name.
- Valid category.
- At least one authorised product image.
- Valid selling price.
- Valid availability type.
- Required inventory quantity.
- Required preorder date.
- Valid variant configuration.
- Required product description.
- Appropriate supplier reference.
- Media reuse permissions where applicable.

Prevent publication when required information is missing.

### I. Review actions

Include:

- Save Changes.
- Save as Draft.
- Request More Information.
- Reject Product.
- Approve Product.
- Approve and Publish.
- Schedule Publication.
- Return to Pending Queue.

Approval and publication must be separate supported actions.

Record the administrator responsible for approval.

---

## 23. BULK PRODUCT APPROVAL

Allow administrators to select multiple imported products.

Support:

- Bulk category assignment.
- Bulk collection assignment.
- Bulk percentage markup.
- Bulk fixed markup.
- Maintain converted supplier prices.
- Bulk pricing rule application.
- Bulk preorder configuration.
- Bulk expected arrival date.
- Bulk availability update.
- Bulk approval.
- Bulk publication.
- Bulk rejection.
- Bulk archive.

Before applying changes, show a preview.

Display:

- Number of selected products.
- Existing values.
- Proposed values.
- Estimated price changes.
- Products with missing required information.
- Products eligible for approval.
- Products requiring individual review.

Do not publish invalid products through bulk operations.

Provide a result summary showing successes, failures and reasons.

---

## 24. APPROVED AND REJECTED PRODUCTS

Routes:

- `/admin/product-sourcing/approved`
- `/admin/product-sourcing/rejected`

Approved products page:

- View approved products.
- View published products.
- Publish approved drafts.
- Edit product information.
- View approval history.
- Open the corresponding Buyyst product.
- Refresh supplier information.

Rejected products page:

- View rejected products.
- View rejection reason.
- View rejected date.
- View responsible administrator.
- Restore to pending review.
- Archive or delete eligible staging records.

Maintain appropriate audit history.

---

## 25. IMPORT HISTORY — `/admin/product-sourcing/history`

Display all sourcing and import jobs.

Include:

- Import job ID.
- Supplier.
- Import method.
- Search keyword or source URL.
- Requested product count.
- Successfully fetched count.
- Successfully imported count.
- Duplicate count.
- Failed count.
- Status.
- Started date.
- Completed date.
- Initiating administrator.
- Error details.

Support:

- Pagination.
- Search.
- Filters.
- Retry failed items.
- View imported products.
- Download authorised reports.

Use persistent background jobs for large imports.

Do not depend on a single long-running browser request.

---

# PART 9 — SUPPLIER MONITORING

## 26. SUPPLIER UPDATES — `/admin/product-sourcing/updates`

Create a supplier synchronisation and change monitoring system where supported.

Monitor:

- Supplier price changes.
- Supplier discounts.
- Supplier availability changes.
- Removed products.
- New variants.
- Removed variants.
- Product image changes.
- Shipping estimate changes.

Display:

- Previous supplier value.
- New supplier value.
- Date detected.
- Affected Buyyst product.
- Potential impact.
- Review status.

Allow administrators to:

- Accept supplier metadata updates.
- Ignore updates.
- Update Buyyst selling price.
- Maintain existing selling price.
- Update product availability.
- Disable unavailable variants.
- Review affected preorders.
- Refresh supplier information.

Do not automatically override approved Buyyst selling prices.

Do not change existing paid orders.

Do not automatically mark locally stocked products unavailable because the supplier is out of stock.

Supplier availability and local inventory must remain separate.

---

## 27. SUPPLIER SETTINGS

Routes:

- `/admin/product-sourcing/settings`
- `/super-admin/suppliers`

Allow authorised administrators to manage supplier configuration.

Include:

- Supplier name.
- Integration type.
- Connection status.
- Supported capabilities.
- Default supplier currency.
- Default pricing rule.
- Default fulfilment type.
- Default preorder configuration.
- Default import category.
- Synchronisation preferences.
- Rate limit information.
- Last successful connection.
- Last synchronisation.
- Test Connection action.

Restrict API credentials and sensitive configuration to Super Admins or specifically authorised staff.

Mask credentials.

Never expose secret values to the browser.

Document required environment variables.

---

# PART 10 — INVENTORY AND PREORDER MANAGEMENT

## 28. INVENTORY — `/admin/inventory`

Build a complete inventory management system.

Display:

- Product.
- Variant.
- SKU.
- Physical stock.
- Reserved stock.
- Allocated stock.
- Available stock.
- Preorder demand.
- Incoming stock.
- Low-stock threshold.
- Availability status.
- Last stock update.

Support:

- Search.
- Filters.
- Pagination.
- Stock adjustments.
- Bulk stock updates.
- Inventory receipts.
- Stock movement history.
- Low-stock alerts.
- Stock reconciliation.
- Inventory exports.

Record every stock adjustment with reason, timestamp and responsible administrator.

Prevent negative inventory and overselling through transactional database operations.

---

## 29. PREORDERS — `/admin/preorders`

Create a complete preorder management dashboard.

Display:

- Order reference.
- Customer name.
- Active phone number.
- Product.
- Variant.
- Quantity.
- Amount paid.
- Payment status.
- Supplier.
- Expected arrival.
- Days remaining.
- Current progress.
- Delivery or pickup method.
- Contact status.
- Fulfilment status.

Support:

- Search.
- Pagination.
- Date filters.
- Supplier filters.
- Product filters.
- Customer filters.
- Status filters.
- Bulk arrival date changes.
- Bulk progress updates.
- Bulk customer notifications.

Preorder stages:

1. Payment Confirmed.
2. Preorder Received.
3. Supplier Order Placed.
4. Supplier Processing.
5. Product Dispatched.
6. International Transit.
7. Arrived in Ghana.
8. Quality Inspection.
9. Product Available.
10. Ready for Delivery or Pickup.
11. Out for Delivery or Awaiting Collection.
12. Delivered or Collected.

Support delayed, cancelled and refunded states.

Do not fabricate shipment progress.

---

## 30. PREORDER DETAILS — `/admin/preorders/[id]`

Display:

- Complete customer information.
- Active phone number.
- Alternative contact number.
- Order details.
- Product information.
- Payment confirmation.
- Original estimated arrival.
- Current estimated arrival.
- Arrival date history.
- Progress timeline.
- Supplier shipment information.
- Inventory allocation.
- Customer-facing messages.
- Internal notes.
- Contact attempts.
- Delivery or pickup details.

Allow authorised staff to update relevant information.

Notify customers when meaningful updates occur.

Update the customer's `/account/preorders` page through the database and Supabase Realtime.

---

## 31. PRODUCT ARRIVALS — `/admin/arrivals`

Create a dedicated incoming stock and product arrival management page.

Allow administrators to:

- Register arriving products.
- Record received quantities.
- Select product variants.
- Record supplier shipment references.
- Record damaged or rejected items.
- Identify outstanding paid preorders.
- Allocate received stock.
- Handle partial arrivals.
- Release remaining stock for new purchases.

When stock is allocated to a paid preorder:

- Update the purchased item's availability.
- Update the customer order page.
- Update the customer preorder page.
- Remove the waiting countdown where appropriate.
- Display Product Available.
- Create a notification.
- Send push notification where enabled.
- Send email where configured.
- Add the order to the fulfilment queue.

Do not mark all outstanding preorders available unless sufficient inventory has been allocated.

---

## 32. FULFILMENT QUEUE — `/admin/fulfilment`

Create a complete operational fulfilment page.

Display customers whose purchased products are ready.

Include:

- Customer name.
- Active phone number.
- Alternative phone number.
- Order reference.
- Purchased products.
- Quantity.
- Payment confirmation.
- Region.
- City or town.
- Area.
- Delivery address.
- GhanaPost GPS where provided.
- Landmark.
- Pickup location.
- Delivery instructions.
- Contact status.
- Delivery status.

Actions:

- Call Customer.
- Contact via WhatsApp.
- Mark Contacted.
- Record Contact Attempt.
- Schedule Delivery.
- Confirm Pickup.
- Assign Delivery Staff where configured.
- Mark Out for Delivery.
- Mark Delivered.
- Mark Collected.

Record contact outcomes and administrative activity.

Support filtering, pagination and bulk operational actions.

---

# PART 11 — ORDER AND PAYMENT MANAGEMENT

## 33. ALL ORDERS — `/admin/orders`

Create a complete order management page.

Display:

- Order reference.
- Customer.
- Phone number.
- Order date.
- Product count.
- Order amount.
- Currency.
- Payment status.
- Order status.
- Availability type.
- Fulfilment status.
- Delivery method.
- Actions.

Support:

- Search.
- Pagination.
- Sorting.
- Date filters.
- Payment filters.
- Fulfilment filters.
- Customer filters.
- Product filters.
- Order exports.
- Appropriate bulk actions.

Support mixed orders containing readily available and preorder items.

Track fulfilment at order-item or fulfilment-group level.

---

## 34. ORDER DETAILS — `/admin/orders/[id]`

Display:

- Order overview.
- Customer information.
- Purchased products.
- Variant information.
- Original purchase prices.
- Payment reference.
- Payment verification.
- Discounts.
- Delivery charges.
- Order total.
- Delivery address.
- Pickup location.
- Fulfilment groups.
- Preorder progress.
- Order history.
- Internal notes.
- Customer messages.
- Contact history.
- Refund history.

Allow authorised staff to:

- Update fulfilment status.
- Add internal notes.
- Add customer updates.
- Arrange delivery.
- Print order details.
- Generate receipts.
- Process eligible cancellations.
- Initiate authorised refund workflows.

Do not allow administrators to fabricate successful payments.

Verify payment status with Paystack.

---

## 35. TRANSACTIONS — `/admin/transactions`

Display:

- Transaction reference.
- Order reference.
- Customer.
- Amount.
- Currency.
- Payment method.
- Provider.
- Payment status.
- Verification status.
- Transaction date.
- Refund status.

Support:

- Search.
- Pagination.
- Filters.
- Transaction details.
- Secure payment verification.
- Reconciliation.
- Export.

Restrict sensitive financial information according to permissions.

---

## 36. RETURNS AND REFUNDS

Routes:

- `/admin/returns`
- `/admin/refunds`

Support:

- Customer return requests.
- Cancellation requests.
- Refund requests.
- Return reasons.
- Supporting evidence.
- Administrative review.
- Approval or rejection.
- Refund amount.
- Partial refunds.
- Full refunds.
- Refund status.
- Provider refund references.
- Customer notifications.

Only authorised users may initiate refunds.

Require appropriate confirmation.

Maintain complete audit records.

---

# PART 12 — CUSTOMER MANAGEMENT

## 37. ALL CUSTOMERS — `/admin/customers`

Display:

- Customer name.
- Email.
- Active phone number.
- Account status.
- Registration date.
- Total orders.
- Completed orders.
- Outstanding preorders.
- Total spending where authorised.
- Last activity.
- Actions.

Support:

- Search.
- Pagination.
- Sorting.
- Date filters.
- Customer status filters.
- Customer groups.
- Authorised exports.

---

## 38. CUSTOMER DETAILS — `/admin/customers/[id]`

Display:

- Customer profile.
- Contact information.
- Saved delivery addresses.
- Pickup preferences.
- Order history.
- Preorder history.
- Payment history where authorised.
- Support history.
- Refund history.
- Contact history.
- Account status.

Provide relevant customer service actions.

Never expose customer passwords, private authentication tokens or payment credentials.

---

## 39. CUSTOMER PURCHASE REQUIREMENTS

Preserve Buyyst's existing business rules.

Guests may:

- Browse products.
- Search.
- View categories.
- Add products to cart.

Guests cannot complete purchases.

Customers must register or sign in before checkout.

Before purchasing, require:

- Full name.
- Active primary phone number.
- Email.
- Relevant location.
- Delivery address or selected pickup location.

Preserve cart contents during authentication.

Customer contact details must be available to authorised fulfilment staff after payment.

Do not enable guest checkout.

---

# PART 13 — CATALOGUE ORGANISATION

## 40. CATEGORIES — `/admin/categories`

Support:

- View all categories.
- Create category.
- Edit category.
- Delete eligible category.
- Archive category.
- Restore category.
- Create subcategories.
- Upload category artwork.
- Reorder categories.
- Configure visibility.
- Assign products.
- Configure SEO.

Include search, filters and pagination where appropriate.

Prevent invalid parent-child relationships.

---

## 41. COLLECTIONS — `/admin/collections`

Support:

- Create collection.
- Edit collection.
- Delete or archive collection.
- Upload collection artwork.
- Assign products.
- Reorder products.
- Configure collection visibility.
- Schedule publication.
- Configure SEO.

---

## 42. BRANDS — `/admin/brands`

Support:

- Create brands.
- Edit brands.
- Upload brand logos.
- Assign products.
- Search brands.
- Archive brands.
- Manage visibility.

---

## 43. PRODUCT ATTRIBUTES — `/admin/attributes`

Allow administrators to define reusable attributes.

Examples:

- Colour.
- Size.
- Material.
- Capacity.
- Style.

Support attribute values, ordering and variant generation.

---

## 44. PRODUCT REVIEWS — `/admin/reviews`

Display genuine Buyyst customer reviews.

Support:

- Review search.
- Pagination.
- Rating filters.
- Verified purchase filters.
- Approve.
- Hide.
- Moderate.
- Investigate reports.
- View associated product.
- View associated customer where authorised.

Never fabricate reviews.

---

# PART 14 — MARKETING AND CONTENT MANAGEMENT

## 45. PROMOTIONAL BANNERS — `/admin/banners`

Create a complete banner management system.

Support:

- View all banners.
- Upload banner.
- Edit banner.
- Duplicate banner.
- Delete or archive banner.
- Separate mobile and desktop artwork.
- Banner title.
- Alternative text.
- Destination URL.
- Product destination.
- Category destination.
- Collection destination.
- Campaign destination.
- Placement.
- Start date.
- End date.
- Display duration.
- Ordering.
- Visibility.
- Preview.
- Scheduling.
- Impressions.
- Clicks.
- Click-through rate.

The storefront must continue using a compact promotional banner carousel rather than a traditional oversized hero section.

---

## 46. HOMEPAGE MANAGER — `/admin/homepage`

Create a visual homepage management interface.

Allow administrators to:

- View all homepage sections.
- Add supported section types.
- Reorder sections using drag and drop.
- Enable sections.
- Disable sections.
- Edit headings.
- Edit descriptions.
- Change supported layouts.
- Change background colours.
- Assign products.
- Assign categories.
- Assign collections.
- Assign promotional banners.
- Configure publication schedules.
- Preview mobile layout.
- Preview desktop layout.
- Save drafts.
- Publish changes.
- Restore previous versions where supported.

Use a controlled registry of professionally designed components.

Do not allow arbitrary unsafe code execution.

---

## 47. PROMOTIONS AND COUPONS

Routes:

- `/admin/promotions`
- `/admin/coupons`
- `/admin/flash-sales`
- `/admin/campaigns`

Support:

- Create.
- Edit.
- Archive.
- Activate.
- Deactivate.
- Schedule.
- Duplicate.

Promotion types:

- Percentage discount.
- Fixed discount.
- Product discount.
- Category discount.
- Collection discount.
- Free delivery.
- Flash sale.
- Campaign offer.

Configure:

- Eligibility.
- Usage limits.
- Minimum order amount.
- Maximum discount.
- Applicable products.
- Start date.
- End date.

Validate all discounts server-side.

---

## 48. MEDIA LIBRARY — `/admin/media`

Build a complete Cloudinary media management interface.

Support:

- Image uploads.
- Approved video uploads.
- Multiple uploads.
- Drag and drop.
- Upload progress.
- Search.
- Filters.
- Pagination.
- Media preview.
- Image dimensions.
- File size.
- Upload date.
- Media organisation.
- Copy media reference.
- Replace media.
- Delete unused media.

Prevent deletion of assets referenced by active products, banners or other records.

---

## 49. CONTENT PAGES — `/admin/pages`

Allow authorised staff to manage approved content pages.

Include:

- About.
- Contact.
- FAQ.
- Shipping.
- Returns.
- Privacy.
- Terms.
- Other approved pages.

Support drafts, previews, publication and revision history.

Do not invent business policies or legal information.

---

# PART 15 — SHIPPING AND PICKUP MANAGEMENT

## 50. SHIPPING SETTINGS — `/admin/shipping`

Support:

- Ghanaian regions.
- Delivery zones.
- Delivery methods.
- Delivery fees.
- Free delivery thresholds.
- Estimated delivery periods.
- Shipping partners.
- Delivery restrictions.

Allow administrators to create, edit, disable and archive delivery configurations.

---

## 51. PICKUP LOCATIONS — `/admin/pickup-locations`

Allow administrators to manage:

- Location name.
- Region.
- City.
- Address.
- Landmark.
- Contact number.
- Opening hours.
- Pickup instructions.
- Pickup fees.
- Availability.
- Active status.

Only active pickup locations should appear during checkout.

---

## 52. DELIVERIES — `/admin/deliveries`

Display:

- Scheduled deliveries.
- Customer contact information.
- Delivery address.
- Order reference.
- Assigned staff where configured.
- Delivery status.
- Scheduled date.
- Contact status.
- Delivery notes.

Support delivery updates and completion confirmation.

---

# PART 16 — COMPLETE SUPER ADMIN DASHBOARD

## 53. SUPER ADMIN ARCHITECTURE

The Super Admin dashboard must be a complete platform management application.

It must not be a copy of the regular Admin dashboard with additional statistics.

Super Admins must have access to all authorised operational modules plus platform-level controls.

Use shared feature components where appropriate to avoid maintaining two conflicting implementations.

Enforce access through server-side permissions and Supabase RLS.

---

## 54. SUPER ADMIN NAVIGATION

### Platform Overview

- Overview
- Live Users
- Activity Monitor

### Store Operations

- Products
- Product Sourcing
- Categories
- Orders
- Preorders
- Inventory
- Fulfilment
- Customers

### Financial Management

- Finance
- Transactions
- Refunds
- Pricing Rules
- Exchange Rates

### Administration

- All Users
- Staff
- Roles
- Permissions
- Account Requests

### Suppliers

- Suppliers
- Supplier Integrations
- Import Jobs
- Supplier Updates

### Marketing

- Campaigns
- Promotions
- Banners
- Homepage Management

### Analytics

- Sales Analytics
- Customer Analytics
- Product Analytics
- Traffic Analytics
- Conversion Analytics

### Platform Management

- Platform Settings
- Brand Settings
- Payment Settings
- Notification Settings
- Feature Flags
- Maintenance Mode

### Security and Monitoring

- Audit Logs
- Security Events
- System Health
- Webhook Events
- Background Jobs
- Error Logs

Implement every supported page as a functional management experience.

---

## 55. SUPER ADMIN OVERVIEW — `/super-admin`

Display genuine platform-wide metrics:

- Total registered users.
- Online users.
- Online guest sessions.
- Online registered customers.
- Active staff.
- New registrations.
- Daily active users.
- Monthly active users.
- Total products.
- Published products.
- Imported products.
- Pending approvals.
- Total orders.
- Paid orders.
- Outstanding preorders.
- Total revenue.
- Net sales.
- Estimated gross profit.
- Pending refunds.
- Failed payments.
- Active carts.
- Supplier integration status.
- System health.
- Recent security events.

Include meaningful charts, operational alerts and actionable summaries.

---

## 56. LIVE USERS — `/super-admin/live-users`

Implement real-time presence monitoring.

Use Supabase Realtime Presence and appropriate session heartbeats.

Display:

- Total online sessions.
- Online registered customers.
- Online guests.
- Active administrators.
- Session start time.
- Last activity.
- General page or activity category.
- Device category.
- Session duration.
- Appropriate general location where lawfully available.

Handle:

- Multiple browser tabs.
- Duplicate sessions.
- Disconnected users.
- Expired sessions.
- Inactivity timeouts.

Clearly distinguish unique registered users from browser sessions.

Do not collect unnecessary personal information.

Do not implement invasive surveillance, keystroke recording or private form capture.

---

## 57. ALL USERS — `/super-admin/users`

Display all registered users with appropriate access controls.

Support:

- Search.
- Pagination.
- Sorting.
- Role filters.
- Account status filters.
- Registration date filters.
- View profile.
- View authorised order history.
- Suspend account.
- Reactivate account.
- Revoke sessions where supported.
- Manage deletion requests.
- Authorised exports.

Preserve required transaction history when processing account deletion.

---

## 58. STAFF MANAGEMENT — `/super-admin/staff`

Support:

- View staff.
- Invite staff.
- Create administrative accounts.
- Assign roles.
- Edit permissions.
- Suspend staff.
- Reactivate staff.
- Revoke administrative access.
- View administrative activity.
- Revoke sessions where supported.

Do not use shared administrator credentials.

Protect the last active Super Admin account.

---

## 59. ROLES AND PERMISSIONS — `/super-admin/roles`

Implement granular role-based access control.

Default roles may include:

- Super Admin.
- Admin.
- Product Manager.
- Sourcing Manager.
- Order Manager.
- Inventory Manager.
- Fulfilment Staff.
- Marketing Manager.
- Finance Manager.
- Customer Support.
- Read-only Analyst.

Permissions must be action-specific.

Examples:

- View products.
- Create products.
- Edit products.
- Delete products.
- Publish products.
- Fetch supplier products.
- Import supplier products.
- Approve imported products.
- View supplier costs.
- Manage prices.
- Manage inventory.
- Manage preorders.
- Manage orders.
- Contact customers.
- Process refunds.
- Manage staff.
- Manage roles.
- View analytics.
- Manage settings.

Create a permission matrix interface.

Allow authorised Super Admins to create custom roles.

Enforce permissions at the API, server action and database levels.

Hiding a button is not sufficient security.

---

# PART 17 — FINANCIAL AND ANALYTICS SYSTEM

## 60. FINANCE — `/super-admin/finance`

Display:

- Gross sales.
- Net sales.
- Product costs.
- Supplier costs.
- Estimated import costs.
- Shipping revenue.
- Shipping expenses.
- Payment processing fees.
- Discounts.
- Refunds.
- Estimated gross profit.
- Pending settlements.
- Reconciled transactions.

Support date filters and authorised exports.

Clearly distinguish actual recorded financial amounts from estimates.

---

## 61. PRICING RULES — `/super-admin/pricing`

Support:

- Global pricing rules.
- Supplier pricing rules.
- Category pricing rules.
- Product pricing rules.
- Variant pricing overrides.
- Percentage markup.
- Fixed markup.
- Target margin.
- Minimum selling price.
- Price rounding.

Provide preview calculations before applying bulk changes.

Record pricing history.

Do not change historical paid orders.

---

## 62. EXCHANGE RATES — `/super-admin/exchange-rates`

Default currency: Ghana Cedis.

Support configurable currencies:

- GHS.
- USD.
- GBP.
- EUR.
- NGN.
- CNY.

Allow authorised users to:

- View exchange rates.
- Update exchange rates.
- Configure an approved exchange-rate provider.
- Enable currencies.
- Disable currencies.
- Configure rounding.
- View rate history.

Display the source and timestamp of exchange rates.

Distinguish supplier currency, customer display currency and payment currency.

Do not assume every display currency is supported for payment settlement.

---

## 63. ANALYTICS — `/super-admin/analytics`

Create meaningful analytics pages.

Track:

- Page views.
- Product views.
- Search queries.
- Category visits.
- Cart additions.
- Cart removals.
- Wishlist additions.
- Checkout starts.
- Completed purchases.
- Banner impressions.
- Banner clicks.
- Promotion usage.
- Preorder performance.

Display:

- Revenue trends.
- Conversion rate.
- Average order value.
- Bestselling products.
- Top categories.
- Customer retention.
- Cart abandonment.
- Checkout completion.
- Campaign performance.
- Device distribution.
- Preorder completion.
- Average fulfilment duration.

Use actual events and database records.

Respect privacy preferences.

---

# PART 18 — PLATFORM SETTINGS

## 64. PLATFORM SETTINGS — `/super-admin/settings`

Organise settings into sections.

### General

- Business name.
- Business contact information.
- Business address.
- Business timezone.
- Default language.
- Default currency.

### Branding

- Primary logo.
- Alternative logos.
- Logo mark.
- Favicon.
- Brand colours.
- Theme preferences.

### Commerce

- Registration requirements.
- Product availability options.
- Preorder settings.
- Inventory settings.
- Checkout settings.
- Order settings.

Guest checkout must remain disabled under the current Buyyst business rules.

### Payment

- Payment provider configuration.
- Test or live environment.
- Supported payment methods.
- Connection status.
- Webhook status.

Never display secret keys.

### Shipping

- Delivery configuration.
- Pickup configuration.
- Fulfilment settings.

### Communication

- Email settings.
- Notification settings.
- Sound settings.
- Push notification settings.

### SEO

- Default metadata.
- Social sharing.
- Search engine visibility.

### System

- Maintenance mode.
- Feature flags.
- Operational settings.

Validate settings and record significant changes.

---

## 65. FEATURE FLAGS — `/super-admin/features`

Implement database-backed feature flags.

Allow authorised Super Admins to manage:

- Product sourcing.
- Supplier synchronisation.
- Preorders.
- Wishlist.
- Product reviews.
- Flash sales.
- Promotions.
- Push notifications.
- Sound notifications.
- Multiple currencies.
- PWA.
- Maintenance mode.

Enforce relevant feature flags server-side.

Do not allow feature flags to silently bypass essential security or payment verification.

---

# PART 19 — NOTIFICATIONS AND SOUND

## 66. ADMIN NOTIFICATION CENTRE

Create a functional notification centre.

Notify authorised staff about:

- New orders.
- Successful payments.
- Failed payments.
- New preorders.
- Upcoming arrivals.
- Delayed preorders.
- Low inventory.
- Out-of-stock products.
- Products ready for fulfilment.
- New support tickets.
- Refund requests.
- Import completion.
- Import failure.
- Pending product approvals.
- Supplier price changes.
- Supplier availability changes.
- Security events.
- System failures.

Support:

- Read and unread states.
- Mark all as read.
- Notification history.
- Notification filters.
- Relevant destination links.
- Notification preferences.

Use Supabase Realtime where appropriate.

---

## 67. SOUND NOTIFICATIONS

Implement subtle professional sounds for important administrative events.

Examples:

- New order.
- Successful payment.
- Import completed.
- New notification.
- Important warning.
- Successful administrative operation.

Include:

- Global sound toggle.
- Individual event preferences.
- Volume control.
- Sound preview.
- Persisted settings.
- Duplicate suppression.
- Rate limiting.

Respect browser autoplay restrictions.

Do not play sounds unexpectedly before user interaction.

---

## 68. CUSTOMER AVAILABILITY NOTIFICATIONS

When an administrator updates a purchased preorder:

- Update the customer account.
- Update the preorder timeline.
- Update estimated days remaining.
- Create an in-app notification.
- Send push notification where enabled.
- Send transactional email where configured.

When the purchased product becomes available, display a clear customer-facing message.

Example:

Your preorder has arrived and is now available. Our team will contact you to arrange delivery or pickup.

Only send availability notifications after the customer's purchased stock has been properly allocated.

---

# PART 20 — SECURITY AND SYSTEM MONITORING

## 69. AUDIT LOGS — `/super-admin/audit-logs`

Record important administrative actions.

Include:

- Administrator.
- Role.
- Action.
- Resource type.
- Resource ID.
- Timestamp.
- Previous values where appropriate.
- Updated values where appropriate.
- Operation result.

Track:

- Product creation.
- Product editing.
- Product deletion.
- Product approval.
- Product publication.
- Price changes.
- Inventory adjustments.
- Preorder updates.
- Refund actions.
- Role changes.
- Settings changes.
- Supplier configuration changes.

Support search, filters, pagination and authorised export.

Protect audit logs against unauthorised modification.

Do not log passwords or secret credentials.

---

## 70. SYSTEM HEALTH — `/super-admin/system`

Monitor:

- Supabase connectivity.
- Database health.
- Cloudinary connectivity.
- Paystack integration.
- Resend integration.
- Supplier integrations.
- Background jobs.
- Webhook processing.
- Application errors.

Display actual health information.

Include:

- Last successful check.
- Current status.
- Recent failures.
- Relevant error messages.
- Retry actions where safe.

Never display fake operational status indicators.

---

## 71. BACKGROUND JOBS — `/super-admin/jobs`

Display:

- Product import jobs.
- Supplier synchronisation jobs.
- Image processing jobs.
- Notification jobs.
- Email jobs.
- Other relevant background tasks.

Support:

- Job status.
- Progress.
- Started date.
- Completed date.
- Retry count.
- Error details.
- Retry failed jobs.
- Cancel eligible jobs.

Use appropriate persistent job processing.

Ensure retries are idempotent.

---

## 72. SECURITY REQUIREMENTS

Implement:

- Supabase RLS.
- Server-side authorisation.
- Granular permissions.
- Input validation.
- Rate limiting.
- Secure authentication.
- Administrative MFA where supported.
- Secure file uploads.
- Webhook signature verification.
- Idempotent payment processing.
- Transactional inventory operations.
- Audit logging.
- Safe error handling.

Never expose:

- Supabase service-role keys.
- Paystack secret keys.
- Cloudinary secrets.
- Resend API keys.
- Supplier API credentials.
- Customer passwords.
- Raw payment credentials.

Protect supplier URL fetching against server-side request forgery.

Restrict requests to approved supplier and media hosts.

Validate URLs, redirects, response types and file sizes.

Sanitise imported supplier descriptions before displaying them.

Never execute scripts embedded in imported product content.

---

# PART 21 — DATABASE ARCHITECTURE

## 73. REVIEW AND EXTEND THE EXISTING DATABASE

Inspect existing tables before creating new ones.

Avoid duplicate entities and conflicting migrations.

Ensure the database supports:

### Catalogue

- products
- product_variants
- product_images
- product_attributes
- categories
- product_categories
- collections
- collection_products
- brands

### Supplier sourcing

- suppliers
- supplier_products
- supplier_product_variants
- supplier_imports
- import_jobs
- import_job_items
- imported_products
- imported_product_images
- imported_product_variants
- product_approval_history
- supplier_price_history
- supplier_sync_history
- supplier_change_events

### Inventory and fulfilment

- inventory
- inventory_movements
- inventory_reservations
- inventory_receipts
- inventory_allocations
- preorder_allocations
- preorder_status_history
- preorder_date_history
- supplier_shipments
- supplier_shipment_items
- fulfilment_groups
- fulfilment_items
- pickup_locations
- delivery_schedules
- customer_contact_logs

### Commerce

- orders
- order_items
- payments
- payment_events
- refunds
- shipments
- order_status_history

### Marketing

- banners
- homepage_sections
- campaigns
- promotions
- coupons
- coupon_redemptions

### Administration

- profiles
- roles
- permissions
- role_permissions
- user_roles
- audit_logs
- feature_flags
- platform_settings
- analytics_events
- notifications
- notification_preferences
- system_events
- webhook_events

These are suggested logical entities.

Adapt them to the existing schema.

Use proper relationships, indexes, constraints and transactions.

Maintain version-controlled migrations.

Preserve existing data.

Do not run destructive production migrations without explicit approval.

---

# PART 22 — FUNCTIONAL QUALITY REQUIREMENTS

## 74. EVERY PAGE MUST ACTUALLY WORK

Every implemented administrative page must have:

- Real database integration.
- Working navigation.
- Working buttons.
- Appropriate CRUD operations.
- Search.
- Filters.
- Sorting.
- Pagination where relevant.
- Form validation.
- Permission enforcement.
- Loading states.
- Empty states.
- Error states.
- Success feedback.
- Confirmation dialogs.
- Responsive design.
- Light theme.
- Dark theme.

CRUD means:

- Create.
- Read.
- Update.
- Delete or archive where appropriate.

Do not create decorative buttons that do nothing.

Do not use fake statistics to make a dashboard appear complete.

Do not leave critical functionality as TODO.

Do not replace real database operations with local mock arrays.

Development fixtures are permitted only when clearly separated from production data and used for testing.

---

## 75. PERFORMANCE

Optimise administrative performance.

Implement:

- Server-side pagination.
- Efficient database queries.
- Appropriate indexes.
- Debounced search.
- Lazy-loaded heavy components.
- Optimised thumbnails.
- Efficient charts.
- Appropriate caching.
- Cache invalidation.
- Background processing.
- Batched operations.
- Limited realtime subscriptions.

Do not load the entire catalogue, all orders or all users into the browser.

Ensure the dashboards can support large datasets.

---

# PART 23 — TASK MANAGEMENT AND CONTINUOUS DEVELOPMENT

## 76. UPDATE THE EXISTING TASK SYSTEM

Read the existing:

- CLAUDE.md
- MASTER_SPECIFICATION.md
- TASK_MASTER.md
- TASK_BACKLOG.md
- TASK_PROGRESS.md
- IMPLEMENTATION_STATUS.md
- SESSION_LOG.md
- KNOWN_ISSUES.md
- DECISIONS.md

Do not discard the existing task registry.

Add this complete administrative specification to the project documentation.

Map every requirement in this prompt to an implementation task.

Create a requirement-to-task traceability matrix.

Every page, feature, operation and important acceptance criterion must be represented.

---

## 77. CREATE A DEDICATED ADMIN COMPLETION MILESTONE

Create a new development milestone called:

**BUYYST COMMAND — Complete Administration & Supplier Sourcing**

Integrate it into the existing roadmap without breaking existing version history.

Divide the milestone into the following task groups.

### ADM-001 — Existing dashboard audit

- Inspect all routes.
- Inspect all components.
- Identify unfinished features.
- Identify broken functionality.
- Review permissions.
- Review database integrations.
- Produce audit report.

### ADM-002 — Administrative design system

- Improve dashboard layout.
- Improve sidebar.
- Improve top navigation.
- Implement responsive behaviour.
- Verify themes.
- Create reusable administrative components.

### ADM-003 — Data table infrastructure

- Pagination.
- Search.
- Sorting.
- Filters.
- Bulk selection.
- Bulk actions.
- Export.
- Loading and error states.

### ADM-004 — Product management

- All products.
- Add product.
- Edit product.
- Product details.
- Product deletion.
- Product archiving.
- Product variants.
- Product media.
- Product availability.
- Product pricing.

### ADM-005 — Catalogue organisation

- Categories.
- Collections.
- Brands.
- Attributes.
- Reviews.

### SRC-001 — Supplier research

- Research AliExpress integration options.
- Verify available APIs.
- Identify credentials.
- Document limitations.
- Select authorised integration.

### SRC-002 — Supplier architecture

- Supplier adapters.
- Database migrations.
- Secure configuration.
- Rate limiting.
- Normalised product format.

### SRC-003 — Product discovery

- Supplier selection.
- Keyword search.
- URL fetching.
- Multiple URL fetching.
- Search filters.
- Pagination.
- Product result cards.

### SRC-004 — Product import engine

- Fetch product details.
- Fetch images.
- Fetch variants.
- Fetch prices.
- Store staging records.
- Cloudinary integration.
- Duplicate detection.
- Background jobs.

### SRC-005 — Approval centre

- Pending approval queue.
- Review page.
- Image editing.
- Product information editing.
- Pricing configuration.
- Availability configuration.
- Preorder dates.
- Storefront preview.
- Approval.
- Publication.
- Rejection.

### SRC-006 — Bulk sourcing operations

- Bulk import.
- Bulk pricing.
- Bulk category assignment.
- Bulk arrival dates.
- Bulk approval.
- Bulk publication.
- Error reporting.

### SRC-007 — Supplier monitoring

- Price changes.
- Availability changes.
- Variant changes.
- Synchronisation.
- Administrative alerts.
- Import history.

### INV-001 — Inventory management

- Inventory tables.
- Stock adjustments.
- Reservations.
- Receipts.
- Stock movement history.
- Low-stock alerts.

### PRE-001 — Preorder management

- Preorder list.
- Preorder details.
- Arrival dates.
- Progress tracking.
- Bulk updates.
- Customer notifications.

### FUL-001 — Fulfilment management

- Product arrivals.
- Inventory allocation.
- Customer contact.
- Delivery queue.
- Pickup management.
- Completion tracking.

### ORD-001 — Order management

- Order list.
- Order details.
- Status management.
- Mixed orders.
- Receipts.
- Cancellation workflows.

### PAY-001 — Payment management

- Transactions.
- Verification.
- Reconciliation.
- Refunds.
- Financial permissions.

### CUS-001 — Customer management

- Customer list.
- Customer profiles.
- Order history.
- Contact information.
- Customer support.

### MKT-001 — Marketing management

- Banners.
- Homepage manager.
- Promotions.
- Coupons.
- Flash sales.
- Campaigns.
- Content pages.
- Media library.

### SUP-001 — Super Admin overview

- Platform metrics.
- Platform navigation.
- Operational summaries.
- Shared administrative functionality.

### SUP-002 — User and staff management

- All users.
- Staff.
- Roles.
- Permissions.
- Account suspension.
- Session management.

### SUP-003 — Live monitoring

- Realtime presence.
- Online users.
- Guest sessions.
- Activity summaries.
- Session handling.

### SUP-004 — Financial management

- Finance.
- Pricing rules.
- Exchange rates.
- Transaction reporting.

### SUP-005 — Platform management

- Settings.
- Branding.
- Payment configuration.
- Feature flags.
- Maintenance mode.

### SUP-006 — Security and system monitoring

- Audit logs.
- System health.
- Background jobs.
- Webhook monitoring.
- Error logs.

### NOT-001 — Notifications

- Admin notifications.
- Super Admin notifications.
- Customer notifications.
- Sound preferences.
- Realtime updates.

### QA-001 — Complete administrative testing

- CRUD tests.
- Permission tests.
- Pagination tests.
- Search tests.
- Supplier import tests.
- Approval tests.
- Inventory tests.
- Preorder tests.
- Payment tests.
- Responsive testing.
- Theme testing.
- Production build.

These are task groups, not individual oversized tasks.

Break each group into smaller independently verifiable subtasks.

---

## 78. TASK ACCEPTANCE CRITERIA

Every task must include:

- Unique task ID.
- Description.
- Scope.
- Dependencies.
- Priority.
- Required implementation.
- Acceptance criteria.
- Testing requirements.
- Current status.
- Completion evidence.

Example:

Task ID: ADM-004-001

Title: Complete All Products Page

Acceptance criteria:

- Products load from Supabase.
- Product images display correctly.
- Server-side pagination works.
- Search works.
- Filters work.
- Sorting works.
- Row selection works.
- Bulk actions work.
- Edit action opens the correct product.
- Delete action respects historical orders.
- Permissions are enforced.
- Loading states work.
- Empty states work.
- Error states work.
- Mobile layout works.
- Light theme works.
- Dark theme works.
- Relevant tests pass.

Only mark the task complete when all applicable criteria are satisfied.

---

## 79. AUTOMATIC TASK CONTINUATION

After completing a task:

1. Verify implementation.
2. Run relevant tests.
3. Fix discovered issues.
4. Update task status.
5. Update implementation documentation.
6. Record completion evidence.
7. Identify the next READY task.
8. Continue automatically.

Do not stop after every task to ask whether you should continue.

If a task is blocked:

1. Mark it BLOCKED.
2. Record the exact blocker.
3. Identify the missing requirement.
4. Continue with another independent READY task.
5. Return when the blocker is resolved.

Do not allow missing AliExpress credentials to prevent completion of the remaining administrative pages.

Do not claim the live supplier integration works until actual authorised requests have been successfully verified.

---

## 80. SESSION CONTINUATION

Before ending a development session, update:

- TASK_PROGRESS.md
- SESSION_LOG.md
- IMPLEMENTATION_STATUS.md
- KNOWN_ISSUES.md

Record:

- Completed tasks.
- Incomplete tasks.
- Blocked tasks.
- Files modified.
- Database migrations.
- Tests executed.
- Test results.
- Outstanding issues.
- Exact next task.

When a new session begins:

1. Read CLAUDE.md.
2. Read the current task registry.
3. Read the latest session log.
4. Inspect the actual codebase.
5. Verify the last completed task.
6. Continue from the next incomplete task.

Do not restart the project.

Do not unnecessarily overwrite working code.

---

# PART 24 — TESTING AND FINAL ACCEPTANCE

## 81. REQUIRED END-TO-END TESTS

Test the following complete workflows.

### Manual product management

1. Admin signs in.
2. Opens All Products.
3. Creates a product.
4. Uploads images.
5. Configures variants.
6. Sets price.
7. Sets availability.
8. Publishes product.
9. Product appears on storefront.
10. Admin edits product.
11. Storefront reflects changes.
12. Admin archives product.
13. Product is no longer publicly purchasable.

### AliExpress sourcing

1. Admin opens Product Sourcing.
2. Selects AliExpress.
3. Searches or enters a product URL.
4. Real supplier results are returned.
5. Admin selects products.
6. Product information is imported.
7. Authorised images are stored in Cloudinary.
8. Imported products appear in Pending Approval.
9. Admin opens a review page.
10. Admin changes or maintains the converted supplier price.
11. Admin selects Preorder.
12. Admin sets the expected arrival date.
13. Admin assigns a category.
14. Admin reviews storefront preview.
15. Admin approves and publishes.
16. Product appears on Buyyst.

Run this live integration test only when authorised supplier access is available.

### Preorder fulfilment

1. Customer browses the imported product.
2. Customer adds it to cart.
3. Customer registers or signs in.
4. Customer provides active contact information.
5. Customer selects delivery or pickup.
6. Customer completes test payment.
7. Product appears in the customer's preorder dashboard.
8. Admin updates arrival date.
9. Customer sees the updated countdown.
10. Admin records product arrival.
11. Admin allocates stock.
12. Customer receives availability notification.
13. Admin contacts customer.
14. Admin arranges delivery or pickup.
15. Admin completes fulfilment.
16. Customer sees completed order status.

### Administrative permissions

1. Super Admin creates staff account.
2. Assigns limited permissions.
3. Staff signs in.
4. Staff sees only permitted modules.
5. Staff attempts an unauthorised operation.
6. Server rejects the operation.
7. Relevant security event is recorded.

### Pagination and performance

Test administrative lists with sufficiently large development datasets.

Verify:

- Correct page counts.
- Correct record counts.
- Search across the complete dataset.
- Filters across the complete dataset.
- Stable sorting.
- Correct bulk selection.
- Correct empty states.
- Efficient queries.

### Final verification

Run:

- TypeScript checks.
- Linting.
- Unit tests.
- Integration tests.
- End-to-end tests.
- Production build.
- Permission tests.
- Responsive tests.
- Light and dark theme tests.

Report all failed or unexecuted tests.

---

# PART 25 — NON-NEGOTIABLE REQUIREMENTS

1. Complete the existing Admin dashboard.
2. Complete the existing Super Admin dashboard.
3. Do not rebuild the entire Buyyst application unnecessarily.
4. Do not create generic dashboard templates.
5. Every administrative page must have real functionality.
6. Every relevant list must support pagination.
7. Every relevant list must support search and filters.
8. Implement complete product CRUD.
9. Implement product variants and inventory.
10. Implement the full Product Sourcing Centre.
11. Support authorised AliExpress product fetching.
12. Fetch available product images, prices, descriptions and variants.
13. Store imported products in a private staging area.
14. Require administrative approval before publication.
15. Allow administrators to maintain or change imported prices.
16. Support percentage and fixed price markups.
17. Allow administrators to configure preorder dates.
18. Allow administrators to specify readily available products.
19. Support bulk imports and approvals.
20. Prevent duplicate products.
21. Support supplier change monitoring where available.
22. Preserve supplier costs separately from retail prices.
23. Use Ghana Cedis as the default currency.
24. Preserve mandatory registration before purchasing.
25. Require active customer contact information.
26. Support delivery and pickup.
27. Implement complete preorder management.
28. Implement actual inventory allocation.
29. Notify customers when their purchased products become available.
30. Implement complete order management.
31. Implement customer management.
32. Implement staff management.
33. Implement granular permissions.
34. Implement real-time user monitoring.
35. Implement financial management.
36. Implement light and dark themes.
37. Implement sound notifications.
38. Implement real analytics.
39. Implement audit logs.
40. Protect sensitive information.
41. Do not fabricate supplier results.
42. Do not fabricate successful payments.
43. Do not fabricate analytics.
44. Do not expose secret credentials.
45. Maintain the persistent task registry.
46. Automatically continue to the next READY task.
47. Test every completed feature.
48. Preserve existing working functionality.
49. Document genuine blockers.
50. Do not declare the dashboards complete until all applicable acceptance criteria have been verified.

---

# FINAL EXECUTION COMMAND

Begin by auditing the existing Buyyst Admin and Super Admin dashboards.

Identify every unfinished page, missing feature, broken action and incomplete integration.

Update the existing project documentation and persistent task-management system.

Create the complete administrative development backlog.

Implement the tasks in dependency order.

Prioritise:

1. Administrative architecture and permissions.
2. Complete product management.
3. Reusable tables and pagination.
4. AliExpress product sourcing architecture.
5. Product fetching and importing.
6. Product review and approval.
7. Inventory and preorder management.
8. Order and customer management.
9. Complete Super Admin functionality.
10. Notifications, analytics and monitoring.
11. Security, performance and testing.

Continue automatically after each completed task.

Do not stop after producing a plan.

Do not stop after creating a beautiful dashboard layout.

Do not stop after implementing the product sourcing interface without its actual backend.

Do not mark incomplete functionality as finished.

If external credentials are required, document the blocker and continue with independent tasks.

The final result must be a complete, professionally designed, fully integrated e-commerce administration system capable of managing Buyyst's daily business operations.

**PROJECT: BUYYST**

**MODULE: BUYYST COMMAND + BUYYST SOURCE**

**MISSION: COMPLETE THE ADMINISTRATION SYSTEM AND BUILD A POWERFUL PRODUCT SOURCING, IMPORT, APPROVAL AND PUBLICATION ENGINE.**

**NO GENERIC DASHBOARDS. NO FAKE DATA. NO NON-FUNCTIONAL BUTTONS. NO UNFINISHED SHORTCUTS.**
