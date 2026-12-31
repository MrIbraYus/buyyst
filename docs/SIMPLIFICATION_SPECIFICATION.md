<!-- Owner specification, 2026-12-31. Supersedes earlier documents where they conflict. Sent in two pastes; the second starts again at section 56.
     Owner notes sent with it: a product can have several images; the product description is optional. -->

# BUYYST — PLATFORM SIMPLIFICATION, REFACTORING & COMPLETION MASTER PROMPT

## 1. YOUR ASSIGNMENT

Act as a senior full-stack developer, software architect, UI/UX designer and technical project manager.

You are working on the existing Buyyst e-commerce platform.

During previous development, the project introduced too many features, services, dependencies, administrative modules and architectural complexities that are unnecessary for the intended business model.

Your assignment is to simplify, refactor, improve and complete the existing application.

The objective is to build a reliable, visually attractive, mobile-first e-commerce platform that allows customers to purchase products and allows administrators to manage products, orders, preorders, customers and promotional banners efficiently.

Buyyst does not need to operate like a large international marketplace with complicated enterprise infrastructure.

It is a single-business e-commerce platform that sells readily available and preorder products.

The application must remain professional, secure, scalable and visually exceptional without unnecessary complexity.

**Do not rebuild the entire application from scratch. Preserve existing working functionality and improve what has already been implemented.**

This specification supersedes previous requirements that conflict with the simplified business model.

---

# PART 1 — PROJECT AUDIT AND CODEBASE CLEANUP

## 2. INSPECT THE EXISTING PROJECT

Before implementing changes, inspect the complete project.

Review:

- Existing source code.
- Application routes.
- Components.
- Database schema.
- Supabase migrations.
- Authentication.
- Customer dashboard.
- Admin dashboard.
- Super Admin dashboard.
- Product management.
- Cart functionality.
- Checkout.
- Paystack integration.
- Cloudinary integration.
- Notifications.
- Product sourcing functionality.
- Installed dependencies.
- Environment variables.
- Brand assets.
- UI inspiration.
- Existing documentation.
- Task registry.

Identify:

- Unnecessary features.
- Unused dependencies.
- Redundant components.
- Duplicate functionality.
- Unused routes.
- Unnecessary API endpoints.
- Abandoned features.
- Hardcoded data.
- Mock data.
- Non-functional buttons.
- Incomplete pages.
- Overcomplicated database structures.
- Unnecessary external services.
- Security vulnerabilities.
- Performance issues.

Create a concise audit report explaining what should be retained, improved, removed or deferred.

## 3. REMOVE UNNECESSARY COMPLEXITY

Remove or defer features that do not serve the current Buyyst business model.

These may include:

- Advanced supplier management systems.
- Automated supplier purchasing.
- Complex international shipment tracking.
- Multiple warehouse management.
- Advanced pricing engines.
- Complex financial accounting systems.
- Customer segmentation systems.
- Advanced recommendation algorithms.
- Newsletter management systems.
- Complex marketing campaign systems.
- Visual homepage builders.
- Enterprise-level system monitoring.
- Advanced feature flag systems.
- Unnecessary background processing services.
- Excessive analytics infrastructure.
- Duplicate administrative pages.
- Excessive project documentation.
- Unused integrations.

Do not remove working functionality simply because it appears complicated.

Before removing any code:

1. Check its dependencies.
2. Determine whether another feature uses it.
3. Verify that it is not essential to authentication, payments, security or database integrity.
4. Preserve existing customer and transaction data.
5. Remove or refactor it safely.
6. Run relevant tests.
7. Document the change.

Do not execute destructive production database migrations without explicit approval.

The final codebase must be clean, organised, maintainable and free from unnecessary complexity.

---

# PART 2 — SIMPLIFIED TECHNOLOGY STACK

## 4. CORE TECHNOLOGIES

Continue using:

| Technology | Purpose |
|---|---|
| Next.js App Router | Application framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Motion | Interface animations |
| Lucide React | Icons |
| Supabase | Database, authentication and realtime |
| Cloudinary | Product images and promotional banners |
| Paystack | Payments |
| React Hook Form | Forms |
| Zod | Validation |
| Vercel | Deployment |

Use GSAP, ScrollTrigger and Lenis selectively where they provide meaningful visual improvements.

Retain Embla Carousel or an equivalent lightweight carousel solution for promotional banners.

Resend may be retained for essential transactional emails if configured.

Use existing supporting libraries only when necessary.

Do not introduce additional paid services without a clear business requirement and approval.

Defer unnecessary services such as advanced background processing platforms, external analytics services, SMS verification providers and enterprise error-monitoring platforms unless they become necessary.

Prefer native Next.js and Supabase capabilities where practical.

Do not remove essential security or reliability mechanisms in the name of simplification.

---

# PART 3 — BUSINESS MODEL

## 5. ABOUT BUYYST

Buyyst is a modern multi-category e-commerce platform initially operating in Ghana.

The platform sells products such as:

- Clothing.
- Sneakers.
- Shoes.
- Sunglasses.
- Jewellery.
- Chains.
- Watches.
- Bags.
- Electronics.
- Mobile accessories.
- LED lights.
- Home accessories.
- Lifestyle products.
- Other consumer goods.

The catalogue must remain expandable through the Admin dashboard.

Buyyst operates as a single retailer, not a multi-vendor marketplace.

There are no independent sellers requiring separate seller dashboards.

## 6. PRODUCT AVAILABILITY

Buyyst primarily supports two purchasing models.

### Readily Available Products

Products physically available and ready for local delivery or pickup.

### Preorder Products

Products customers can purchase before they arrive or become available locally.

Also support:

- Out of Stock.
- Coming Soon.

Every product must have an availability status.

Where a product has variants, availability may differ between variants.

For example:

- Black sneakers, size 42: Readily Available.
- Black sneakers, size 43: Preorder.
- Black sneakers, size 44: Out of Stock.

Supplier availability must remain separate from Buyyst's physical inventory.

---

# PART 4 — BRANDING AND VISUAL EXPERIENCE

## 7. PRESERVE THE BUYYST BRAND

Inspect and use the supplied brand assets.

These include:

- Primary logo.
- Logo mark.
- Logo variations.
- Brand colour palette.
- UI inspiration.
- Other design references.

Do not invent a new logo or replace the existing brand identity.

Use the exact supplied brand colours.

Maintain consistent typography, spacing, icons, buttons, product cards and interface components.

## 8. DESIGN QUALITY

Simplifying the application functionality must not reduce the quality of its design.

The storefront must remain:

- Modern.
- Premium.
- Mobile-first.
- Visually attractive.
- Responsive.
- Fast.
- Easy to navigate.
- Professionally animated.
- Accessible.
- Consistent with the Buyyst brand.

Avoid generic AI-generated website layouts.

Every major homepage section should have a distinctive composition.

Use meaningful scroll animations, smooth transitions, product interactions, animated drawers and appropriate micro-interactions.

Do not overload the interface with animations.

Respect reduced-motion preferences.

## 9. LIGHT AND DARK THEMES

Maintain complete support for:

- Light theme.
- Dark theme.
- System theme.

Theme preferences must persist.

Both themes must work across:

- Storefront.
- Authentication pages.
- Customer dashboard.
- Admin dashboard.
- Super Admin dashboard.

Use appropriate logo variations.

Do not simply invert colours.

## 10. MOBILE-FIRST EXPERIENCE

The mobile experience is the primary design priority.

Include:

- Compact mobile header.
- Search bar.
- Swipeable promotional banners.
- Responsive product grids.
- Bottom navigation.
- Touch-friendly buttons.
- Mobile-friendly forms.
- Animated bottom sheets.
- Cart drawer.
- Sticky purchase actions.
- Appropriate safe-area spacing.

The application should feel like a professional mobile shopping application rather than a desktop website squeezed into a phone.

Maintain existing PWA functionality if it is already implemented correctly.

---

# PART 5 — CUSTOMER STOREFRONT

## 11. CUSTOMER SHOPPING FLOW

The customer journey must be simple.

1. Customer visits Buyyst.
2. Customer browses products.
3. Customer searches or explores categories.
4. Customer views product information.
5. Customer selects available variants.
6. Customer adds products to cart.
7. Customer proceeds to checkout.
8. Customer registers or signs in.
9. Customer provides required contact and location information.
10. Customer makes payment through Paystack.
11. Customer receives order confirmation.
12. Customer tracks purchased products through their dashboard.
13. Customer receives availability updates.
14. Buyyst contacts the customer.
15. Delivery or pickup is arranged.
16. Order is completed.

Do not introduce unnecessary steps.

## 12. GUEST ACCESS

Customers must be able to perform the following actions without registering:

- Browse the homepage.
- View products.
- Browse categories.
- Search products.
- Filter products.
- View prices.
- View product availability.
- View expected preorder dates.
- Add products to cart.
- Change cart quantities.
- Remove products from cart.
- Save products locally to their wishlist.

Registration must only become compulsory when the customer attempts to purchase.

Do not force visitors to create accounts before browsing.

## 13. HOMEPAGE — `/`

Maintain a professionally designed homepage containing relevant sections such as:

- Promotional banner carousel.
- Product categories.
- Trending products.
- New arrivals.
- Readily available products.
- Preorder products.
- Discounted products.
- Featured collections.
- Recently viewed products.
- Product discovery grid.
- Footer.

Use actual published product data.

Do not display fake products, reviews, discounts or countdowns.

Sections without available content should have appropriate behaviour rather than showing unnecessary placeholders.

---

# PART 6 — PROMOTIONAL BANNER SYSTEM

## 14. HOMEPAGE BANNER REQUIREMENTS

Do not create a traditional oversized hero section.

The primary homepage visual must be a compact promotional image carousel.

The business owner will personally design promotional banner artwork using graphic design software.

These banners may showcase:

- New products.
- Discounts.
- Holiday celebrations.
- Christmas.
- Eid.
- Easter.
- New Year.
- Ghana Independence Day.
- Flash sales.
- Special offers.
- Product collections.
- Seasonal campaigns.
- Announcements.

All promotional typography, product compositions, decorative elements and calls to action may already be included in the uploaded artwork.

Do not unnecessarily recreate these designs using HTML text overlays.

Display the uploaded images as designed.

Do not distort, stretch or crop important content.

## 15. BANNER CAROUSEL FUNCTIONALITY

Support:

- Automatic rotation.
- Five-second default display duration.
- Configurable display duration.
- Smooth transitions.
- Swipe gestures.
- Pagination indicators.
- Manual navigation.
- Pause and resume.
- Responsive images.
- Optional mobile and desktop artwork.
- Clickable banners.
- Reduced-motion support.

Only active banners should appear on the storefront.

Changes made by administrators must reflect on the homepage.

## 16. ADMIN BANNER MANAGEMENT

Both Admin and Super Admin must be able to manage promotional banners.

Route:

`/admin/banners`

Provide a complete banner management page.

Allow administrators to:

- View all banners.
- Upload new banners.
- Upload optional mobile and desktop versions.
- Preview artwork.
- Edit banner information.
- Replace banner images.
- Add destination links.
- Link banners to products or categories.
- Change banner order.
- Enable banners.
- Disable banners.
- Delete banners.
- Configure display duration.
- Optionally configure start and end dates.

Use Cloudinary for banner image storage.

Use Supabase for banner information.

Include appropriate validation, upload progress, confirmation dialogs and error handling.

Do not build a complicated banner design editor or homepage CMS.

The administrator uploads finished graphic designs.

---

# PART 7 — PRODUCT DISCOVERY AND SHOPPING

## 17. PRODUCT CATALOGUE

Routes:

- `/shop`
- `/categories`
- `/category/[slug]`
- `/search`

Support:

- Product grids.
- Category browsing.
- Search.
- Price filtering.
- Availability filtering.
- Relevant variant filtering.
- Sorting.
- Pagination or progressive loading.
- Loading states.
- Empty states.
- Error states.

Use efficient database queries.

Do not load the entire catalogue into the browser.

## 18. PRODUCT DETAILS — `/product/[slug]`

Display:

- Product name.
- Main product image.
- Additional images.
- Image gallery.
- Product description.
- Selling price.
- Discounted price where applicable.
- Available variants.
- Size.
- Colour.
- Quantity selector.
- Availability badge.
- Expected availability date for preorders.
- Estimated waiting period.
- Relevant product specifications.
- Related products.

Include:

- Add to Cart.
- Buy Now.
- Wishlist.
- Share.

Use a sticky purchase bar on mobile.

Clearly distinguish readily available products from preorder products.

Out-of-stock products must not be purchasable.

## 19. CART — `/cart`

Support:

- Guest cart.
- Registered customer cart.
- Persistent cart contents.
- Product images.
- Product names.
- Selected variants.
- Quantities.
- Product prices.
- Availability labels.
- Estimated preorder dates.
- Remove product.
- Update quantity.
- Order subtotal.
- Relevant delivery charges.
- Proceed to Checkout.

Customers must be able to add both readily available and preorder products to the same cart.

Clearly indicate that preorder products may become available later.

Do not lose cart contents when the customer registers or signs in.

Revalidate prices, stock and availability on the server before payment.

## 20. WISHLIST — `/wishlist`

Provide a simple wishlist.

Guests may save products locally.

Registered customers may save products to their account.

Support:

- Add product.
- Remove product.
- Move product to cart.
- View current price.
- View current availability.

Merge guest wishlist data after authentication where appropriate.

---

# PART 8 — REGISTRATION AND CHECKOUT

## 21. MANDATORY REGISTRATION BEFORE PAYMENT

Guest checkout must be disabled.

When a guest selects Buy Now or Proceed to Checkout:

1. Preserve their shopping cart.
2. Redirect them to login or registration.
3. Complete authentication.
4. Restore their shopping cart.
5. Return them to checkout.
6. Request any missing required customer information.
7. Allow payment.

Do not make registration unnecessarily complicated.

Use Supabase Auth.

Support existing working authentication methods.

Include:

- Registration.
- Login.
- Logout.
- Password recovery.
- Email verification where configured.

## 22. REQUIRED CUSTOMER INFORMATION

Before completing a purchase, customers must provide:

- Full name.
- Email address.
- Active primary phone number.
- Region.
- City or town.
- Area or neighbourhood.
- Preferred delivery or pickup method.
- Delivery address or selected pickup location.

Optional information:

- Alternative phone number.
- WhatsApp number.
- GhanaPost GPS address.
- Nearby landmark.
- Additional delivery instructions.

The primary phone number is important because Buyyst staff will contact customers when their products are available.

Validate Ghanaian phone numbers appropriately.

Do not require a separate paid SMS verification service unless approved.

Do not claim a phone number has been verified unless actual verification has occurred.

Allow customers to update their contact information through their dashboard.

Require confirmation of contact and fulfilment details during checkout.

## 23. DELIVERY AND PICKUP

Support two fulfilment methods.

### Delivery

The customer provides their location and delivery information.

Buyyst staff contact the customer to arrange delivery when the purchased product is available.

### Pickup

The customer selects an available pickup location or provides a preferred pickup area where supported by the business.

Administrators manage approved pickup locations.

Do not introduce complicated delivery company integrations.

Delivery fees and pickup rules must be configurable.

Do not invent fees.

Display applicable charges before payment.

## 24. PAYMENT — PAYSTACK

Use Paystack as the payment provider.

Default transaction currency:

Ghana Cedis — GHS.

Support available Ghanaian payment methods, including Mobile Money and cards.

Implement:

- Secure server-side payment initialisation.
- Unique transaction references.
- Payment amount validation.
- Server-side transaction verification.
- Webhook signature verification.
- Duplicate payment event protection.
- Payment success handling.
- Pending payment handling.
- Failed payment handling.
- Order confirmation.

Never trust client-side payment success messages.

Never store raw card details or Mobile Money PINs.

Only mark an order as paid after successful verification.

Use test mode during development.

Do not activate live payments without approval.

## 25. CURRENCY

Ghana Cedis must remain the default currency.

Examples:

- GH₵50.00
- GH₵150.00
- GH₵1,250.00

Retain a simple currency display selector if already implemented.

Converted display prices must be based on configured exchange rates.

Do not build an unnecessarily complicated foreign exchange management system.

Actual payment currency must be supported by the payment provider.

Preserve the original price and currency of completed purchases.

---

# PART 9 — CUSTOMER DASHBOARD

## 26. CUSTOMER ACCOUNT — `/account`

Create or complete a simple, professional customer dashboard.

The dashboard must be mobile-friendly and easy to understand.

Include:

- Welcome message.
- Recent orders.
- Active preorders.
- Products ready for delivery or pickup.
- Recent notifications.
- Quick access to personal information.
- Quick access to contact numbers.
- Quick access to locations.

Do not display unnecessary charts or complicated analytics.

## 27. CUSTOMER DASHBOARD NAVIGATION

Include:

- Overview.
- My Orders.
- My Preorders.
- Wishlist.
- Personal Details.
- Contact Numbers.
- Locations.
- Notifications.
- Settings.
- Logout.

Related sections may share a page where that provides a simpler experience.

## 28. MY ORDERS — `/account/orders`

Display all purchased products.

Each order should include:

- Order reference.
- Product image.
- Product name.
- Selected variant.
- Quantity.
- Amount paid.
- Purchase date.
- Payment status.
- Availability status.
- Fulfilment status.
- Delivery or pickup preference.

Allow customers to view individual order details.

Provide simple filters:

- All Orders.
- Pending.
- Preorders.
- Available.
- Ready for Delivery.
- Ready for Pickup.
- Completed.
- Cancelled.

Use pagination where necessary.

Customers must only see their own purchases.

## 29. MY PREORDERS — `/account/preorders`

Every purchased preorder product must automatically appear in this section after payment verification.

Display:

- Product image.
- Product name.
- Selected variant.
- Quantity.
- Amount paid.
- Order reference.
- Purchase date.
- Expected availability date.
- Estimated days remaining.
- Current status.
- Latest administrative update.
- Delivery or pickup preference.

Use a simple, visually attractive countdown.

Example:

Product: Urban Street Sneakers

Payment: Confirmed

Expected availability: 25 January 2027

Estimated waiting period: 14 days remaining

Status: Waiting for product arrival

The countdown must calculate from the current expected availability date.

If the administrator changes the expected date, the customer dashboard must update accordingly.

If the date passes without confirmed arrival, display Awaiting Update or Delayed.

Never display negative countdown values.

Never automatically mark a product as available simply because its estimated date has passed.

## 30. PREORDER AVAILABILITY UPDATE

When an administrator confirms that a customer's purchased product is available:

- Update the customer's preorder status.
- Update the customer's order details.
- Remove the waiting countdown where appropriate.
- Display Product Now Available.
- Create an in-app notification.
- Play a notification sound where enabled and supported.
- Send push notification where already configured.
- Send an essential transactional email where configured.

Display a message such as:

Your product has arrived and is now available. Our team will contact you to arrange delivery or pickup.

Use Supabase Realtime so open customer pages receive relevant updates.

Persist notifications so customers who are offline can view them later.

Do not require customers to repeatedly contact Buyyst to ask whether their products have arrived.

Only mark purchased products available when sufficient physical stock has been allocated to those purchases.

## 31. PERSONAL DETAILS

Allow customers to manage:

- Full name.
- Email.
- Profile image where supported.

Apply appropriate verification to sensitive account changes.

## 32. CONTACT NUMBERS

Allow customers to:

- Add a primary active phone number.
- Change their primary number.
- Add alternative phone numbers.
- Add a WhatsApp number.
- Remove optional numbers.

The primary phone number must be clearly identified.

Preserve the contact details associated with existing orders.

Allow authorised staff to update an order's contact information when necessary, with appropriate history.

## 33. LOCATIONS

Allow customers to:

- Add delivery locations.
- Edit saved locations.
- Delete eligible saved locations.
- Select a default location.
- Save relevant landmarks.
- Save GhanaPost GPS addresses.
- Select preferred pickup locations.

Historical order information must remain intact when saved addresses are changed or removed.

## 34. CUSTOMER NOTIFICATIONS

Create a simple notification centre.

Notify customers about:

- Successful payments.
- New orders.
- Preorder confirmations.
- Expected arrival date changes.
- Product availability.
- Delivery readiness.
- Pickup readiness.
- Completed orders.
- Relevant cancellation or refund updates.

Support:

- Read and unread states.
- Mark all as read.
- Notification history.
- Links to relevant orders.

## 35. CUSTOMER SETTINGS

Include:

- Light theme.
- Dark theme.
- System theme.
- Currency preference.
- Sound notification preference.
- Relevant push notification preferences.
- Password management.
- Account management.
- Logout.

Do not introduce unnecessary settings.

---

# PART 10 — COMPLETE ADMIN DASHBOARD

## 36. ADMIN DESIGN REQUIREMENTS

Complete the existing Admin dashboard.

Do not create a generic dashboard template.

The Admin dashboard must be a professional, fully functional business management application.

Use:

- Clean sidebar navigation.
- Clear page titles.
- Breadcrumbs.
- Professional data tables.
- Useful statistics.
- Responsive forms.
- Consistent action menus.
- Appropriate loading states.
- Clear empty states.
- Error handling.
- Success feedback.
- Light and dark themes.

Every page must have real functionality.

Do not leave non-functional buttons or unfinished placeholder pages.

## 37. ADMIN NAVIGATION

Keep the sidebar focused on essential operations.

### Overview

- Dashboard.

### Products

- All Products.
- Add Product.
- Categories.

### Sales

- All Orders.
- Preorders.

### Customers

- All Customers.

### Store Management

- Promotional Banners.
- Pickup Locations.

### Communication

- Notifications.

### Account

- Settings.
- Profile.
- Logout.

An optional Product Sourcing section may be retained if approved and supported.

Do not create separate pages for features that can be managed efficiently within existing pages.

## 38. ADMIN OVERVIEW — `/admin`

Display useful real statistics:

- Total products.
- Published products.
- Readily available products.
- Preorder products.
- Out-of-stock products.
- Total orders.
- Paid orders.
- Pending orders.
- Completed orders.
- Total sales.
- Total customers.
- Preorders awaiting arrival.
- Products ready for fulfilment.

Include:

- Recent orders.
- Upcoming preorder availability dates.
- Recent customer purchases.
- Important notifications.
- Quick product creation action.

Use actual Supabase data.

Do not fabricate statistics.

A simple sales chart may be included if useful.

Do not build complicated analytics dashboards.

---

# PART 11 — COMPLETE PRODUCT MANAGEMENT

## 39. ALL PRODUCTS — `/admin/products`

Create a fully functional product management page.

Administrators must be able to view every product stored in Buyyst.

Display:

- Product image.
- Product name.
- SKU where applicable.
- Category.
- Selling price.
- Discounted price.
- Availability.
- Stock quantity.
- Expected arrival date.
- Publication status.
- Date created.
- Last updated.
- Actions.

Include:

- Search.
- Category filters.
- Availability filters.
- Publication status filters.
- Sorting.
- Server-side pagination.
- Page-size selection.
- Record counts.
- Row selection.
- Useful bulk actions.

Support page sizes such as:

- 10.
- 25.
- 50.
- 100.

Display information such as:

Showing 1–25 of 250 products.

Do not fetch the entire product database into the browser.

### Product actions

Administrators must be able to:

- View product.
- Add product.
- Edit product.
- Duplicate product where useful.
- Publish product.
- Unpublish product.
- Change price.
- Change availability.
- Change expected arrival date.
- Update stock.
- Archive product.
- Restore archived product.
- Delete eligible product.

Use confirmation dialogs for destructive actions.

Products referenced by historical orders should be archived or soft-deleted instead of destructively removing purchase history.

## 40. ADD PRODUCT — `/admin/products/new`

Create a complete, easy-to-use product creation page.

Include the following sections.

### Product information

- Product name.
- Short description.
- Full description.
- Category.
- Subcategory where applicable.
- SKU where applicable.

### Product images

- Main product image.
- Multiple gallery images.
- Drag-and-drop uploads.
- Image previews.
- Image reordering.
- Image replacement.
- Image removal.
- Upload progress.

Use Cloudinary.

### Pricing

- Selling price in Ghana Cedis.
- Original or compare-at price where applicable.
- Discounted price where applicable.
- Optional supplier cost for internal reference.

Do not introduce a complicated pricing engine.

### Product variants

Support relevant variants such as:

- Size.
- Colour.
- Style.
- Material.

Allow variant-specific prices, stock quantities and availability where necessary.

Do not require variants for products that do not need them.

### Availability

Allow the administrator to select:

- Readily Available.
- Preorder.
- Out of Stock.
- Coming Soon.

If Readily Available is selected:

- Enter available stock quantity.
- Enter relevant fulfilment information.

If Preorder is selected:

- Enter expected availability date.
- Optionally enter an expected date range.
- Enter preorder quantity limit where applicable.
- Enter a short customer-facing message.

Automatically calculate the estimated waiting period from the expected availability date.

### Publication

Include:

- Save Draft.
- Preview.
- Publish.
- Cancel.

Validate all required fields.

Warn about unsaved changes.

## 41. EDIT PRODUCT

Create or complete the existing product editing page.

Load actual product information from Supabase.

Allow administrators to update all relevant product information, including:

- Name.
- Description.
- Images.
- Category.
- Price.
- Discount.
- Variants.
- Stock.
- Availability.
- Expected arrival date.
- Publication status.

Changes must reflect on the storefront.

Do not alter historical purchase prices when product prices change.

Record important administrative changes.

## 42. DELETE PRODUCT

Implement safe product deletion.

When deleting a product:

1. Show a confirmation dialog.
2. Check whether the product is referenced by existing orders.
3. Archive or soft-delete products with historical purchases.
4. Remove the product from the public storefront.
5. Preserve historical order information.
6. Record the administrative action.
7. Display success or failure feedback.

Do not delete Cloudinary assets that are still referenced by existing products or historical records.

## 43. CATEGORIES — `/admin/categories`

Provide complete category management.

Allow administrators to:

- View categories.
- Create categories.
- Edit categories.
- Upload category images.
- Create subcategories where needed.
- Change category order.
- Enable categories.
- Disable categories.
- Delete or archive eligible categories.

Prevent invalid category relationships.

Do not remove products accidentally when deleting categories.

---

# PART 12 — ADMIN ORDER MANAGEMENT

## 44. ALL ORDERS — `/admin/orders`

Create a complete order management page.

Administrators must be able to see everyone who has purchased products from Buyyst.

Display:

- Order reference.
- Customer name.
- Active phone number.
- Product or product count.
- Amount paid.
- Payment status.
- Order date.
- Availability type.
- Expected availability where applicable.
- Delivery or pickup method.
- Current order status.
- Actions.

Support:

- Search by customer name.
- Search by phone number.
- Search by order reference.
- Search by product.
- Date filters.
- Payment status filters.
- Order status filters.
- Availability filters.
- Pagination.
- Sorting.

## 45. ORDER DETAILS — `/admin/orders/[id]`

Display complete purchase information.

### Customer information

- Full name.
- Email.
- Primary phone number.
- Alternative phone numbers.
- WhatsApp number where provided.
- Region.
- City or town.
- Area.
- Delivery address.
- Landmark.
- GhanaPost GPS where provided.
- Pickup location.
- Additional instructions.

### Purchase information

- Product images.
- Product names.
- Variants.
- Quantities.
- Original purchase prices.
- Discounts.
- Delivery charges.
- Total amount.
- Payment reference.
- Payment status.
- Purchase date.
- Availability.
- Expected availability date.

### Administrative actions

Allow authorised administrators to:

- View payment confirmation.
- Contact customer.
- Call customer.
- Open WhatsApp where appropriate.
- Add internal notes.
- Update order status.
- Change expected availability date.
- Mark purchased products available.
- Mark customer contacted.
- Mark ready for delivery.
- Mark ready for pickup.
- Mark delivered.
- Mark collected.
- Complete order.
- Handle eligible cancellations and refunds.

Use a simple administrative history.

Do not allow administrators to manually fabricate successful payments.

Payment confirmation must come from verified payment information.

## 46. SIMPLIFIED ORDER STATUS WORKFLOW

Keep order tracking straightforward.

Payment status:

- Pending.
- Paid.
- Failed.
- Refunded where applicable.

Fulfilment status:

- Processing.
- Waiting for Product Arrival.
- Product Available.
- Customer Contacted.
- Ready for Delivery.
- Ready for Pickup.
- Completed.
- Cancelled.

Keep payment status separate from fulfilment status.

Readily available purchases can proceed directly to fulfilment after payment confirmation.

Preorder purchases remain in Waiting for Product Arrival until their stock becomes available.

Support different fulfilment statuses for different items in a mixed order.

Do not implement complicated international shipping timelines unless specifically requested later.

---

# PART 13 — ADMIN PREORDER MANAGEMENT

## 47. PREORDERS — `/admin/preorders`

Create a dedicated preorder management page.

Display:

- Product image.
- Product name.
- Customer name.
- Active phone number.
- Order reference.
- Quantity purchased.
- Amount paid.
- Purchase date.
- Expected availability date.
- Estimated days remaining.
- Current status.
- Delivery or pickup preference.
- Actions.

Support:

- Search.
- Filters.
- Pagination.
- Sorting.
- View preorder details.
- Update expected availability date.
- Update status.
- Mark purchased product available.
- Contact customer.
- Mark ready for delivery.
- Mark ready for pickup.
- Complete fulfilment.

## 48. MANAGING PRODUCT ARRIVALS

When preorder products arrive, the administrator should be able to open the product or relevant preorder management page and record the received quantity.

The system must identify outstanding paid purchases for that product and variant.

Allow the administrator to allocate the received stock to those purchases.

For example:

A product has 20 paid preorders.

Only 12 units arrive.

The system must allow 12 purchased units to become available while the remaining 8 continue waiting.

Do not mark all 20 purchases available.

After allocating available stock:

- Update the relevant customer accounts.
- Update order statuses.
- Remove the countdown for available purchases.
- Send availability notifications.
- Display the affected customers in the relevant order or preorder list.
- Allow administrators to contact customers.

The allocation process should be simple and integrated into existing product and preorder management pages.

Do not build an unnecessarily complicated warehouse management system.

## 49. EXPECTED ARRIVAL DATE CHANGES

Allow administrators to update preorder dates.

When an expected date changes:

- Update the relevant customer dashboard.
- Recalculate days remaining.
- Record the previous date.
- Record the new date.
- Record the administrator responsible.
- Allow a short explanatory message.
- Notify affected customers.

Do not silently change important preorder information.

---

# PART 14 — ADMIN CUSTOMER MANAGEMENT

## 50. CUSTOMERS — `/admin/customers`

Create a simple customer management page.

Display:

- Customer name.
- Email.
- Primary phone number.
- Registration date.
- Total orders.
- Outstanding preorders.
- Completed orders.
- Relevant account status.

Support:

- Search.
- Pagination.
- Sorting.
- View customer details.

## 51. CUSTOMER DETAILS

Display:

- Personal information.
- Primary contact number.
- Alternative numbers.
- Saved locations.
- Pickup preferences.
- Purchase history.
- Preorder history.
- Relevant order statuses.

Allow authorised staff to contact customers.

Do not expose passwords, private authentication tokens or payment credentials.

---

# PART 15 — PICKUP LOCATION MANAGEMENT

## 52. PICKUP LOCATIONS — `/admin/pickup-locations`

Create a simple pickup location management page.

Allow Admin and Super Admin to:

- Add pickup locations.
- Edit pickup locations.
- Disable pickup locations.
- Delete or archive eligible pickup locations.

Each location may contain:

- Location name.
- Region.
- City or town.
- Address.
- Landmark.
- Contact number.
- Opening hours.
- Pickup instructions.
- Active status.

Only active locations should be available for new customer selections.

Preserve historical pickup information associated with existing orders.

---

# PART 16 — COMPLETE SUPER ADMIN DASHBOARD

## 53. SUPER ADMIN PURPOSE

The Super Admin is the highest authorised administrative role.

The Super Admin must have access to all regular Admin capabilities, plus platform-level management.

Do not duplicate the entire Admin codebase.

Reuse the same product, order, customer and banner management components with appropriate permissions.

The Super Admin dashboard must be fully functional.

## 54. SUPER ADMIN NAVIGATION

Include:

### Overview

- Dashboard.

### Store Management

- All Products.
- Add Product.
- Categories.
- All Orders.
- Preorders.
- Customers.
- Promotional Banners.
- Pickup Locations.

### User Management

- All Users.
- Online Users.
- Staff.
- Roles and Permissions.

### Monitoring

- Activity Logs.

### Settings

- Platform Settings.
- Profile.
- Logout.

Keep navigation clean and practical.

Do not create unnecessary enterprise management modules.

## 55. SUPER ADMIN OVERVIEW — `/super-admin`

Display real platform statistics:

- Total registered users.
- Online users.
- Online guests where available.
- Total administrators.
- Total products.
- Total orders.
- Total sales.
- Paid orders.
- Pending preorders.
- Completed orders.
- Recent administrative activity.

Include useful shortcuts to user management, product management, orders and activity logs.

Do not fabricate statistics.

56. ALL USERS — `/super-admin/users`
Allow the Super Admin to view all registered users.
Display:

* Full name.
* Email.
* Phone number where provided.
* Role.
* Account status.
* Registration date.
* Last activity where available.
* Actions.

Support:

* Search.
* Pagination.
* Sorting.
* Role filtering.
* Account status filtering.
* View user details.
* Assign roles.
* Change roles.
* Suspend accounts.
* Reactivate accounts.

Do not expose private authentication information.
57. ONLINE USERS — `/super-admin/live-users`
Provide simple real-time user monitoring.
Use Supabase Realtime Presence or an appropriate lightweight heartbeat mechanism.
Display:

* Online registered users.
* Online guest sessions.
* Online administrators.
* Last activity.
* General activity category where appropriate.

Clearly distinguish unique registered users from anonymous browser sessions.
Handle multiple tabs, expired sessions and disconnected users appropriately.
Do not implement invasive surveillance.
Do not collect passwords, private form contents or unnecessary personal information.
Do not introduce an external monitoring service solely for this feature.
58. STAFF MANAGEMENT
Allow the Super Admin to:

* View administrative accounts.
* Invite or create authorised staff accounts.
* Assign administrative roles.
* Change roles.
* Remove administrative access.
* Suspend staff.
* Reactivate staff.

Do not use shared administrative credentials.
Protect the last active Super Admin account from accidental removal or demotion.
59. ROLES AND PERMISSIONS
Keep the role system simple.
Default roles:

1. Customer.
2. Admin.
3. Super Admin.

Guests are unauthenticated visitors, not registered administrative roles.
Additional staff roles may be introduced only if genuinely required.
Customer
Can:

* Browse products.
* Manage their own account.
* Manage their cart.
* Purchase products.
* View their own orders.
* View their own preorders.
* Receive notifications.

Admin
Can:

* View products.
* Add products.
* Edit products.
* Delete or archive products.
* Manage categories.
* View customer purchases.
* Manage orders.
* Manage preorders.
* Update availability dates.
* Contact customers.
* Manage promotional banners.
* Manage pickup locations.
* View relevant notifications.

Super Admin
Can perform all Admin operations.
Additionally, the Super Admin can:

* View all users.
* Assign roles.
* Manage administrative accounts.
* Manage permissions.
* View online users.
* View activity logs.
* Suspend or reactivate accounts.
* Manage platform settings.

Enforce permissions on the server and through Supabase Row Level Security.
Do not rely solely on hiding navigation items or buttons.
PART 17 — ACTIVITY LOGS
60. ACTIVITY LOGS — `/super-admin/audit-logs`
Create a complete but simple administrative activity log.
The Super Admin must be able to see what happened, when it happened and who performed the action.
Record important actions such as:

* Product created.
* Product edited.
* Product deleted.
* Product archived.
* Product published.
* Product price changed.
* Product availability changed.
* Preorder date changed.
* Stock quantity changed.
* Order status updated.
* Product marked available.
* Banner uploaded.
* Banner edited.
* Banner deleted.
* Pickup location changed.
* User role changed.
* Administrative access granted.
* Account suspended.
* Account reactivated.
* Important settings changed.

Each log should contain:

* Administrator name.
* Administrator ID.
* Role.
* Action.
* Affected resource.
* Resource ID.
* Timestamp.
* Previous value where relevant.
* Updated value where relevant.
* Operation result.

Example:
Administrator: Ibrahim
Action: Updated product price
Product: Urban Street Sneakers
Previous price: GH₵150.00
New price: GH₵180.00
Date and time: Recorded automatically
Support:

* Search.
* Administrator filter.
* Action filter.
* Date filter.
* Pagination.
* View log details.

Protect logs from unauthorised modification.
Do not store passwords, secret keys or sensitive payment credentials in activity logs.
PART 18 — OPTIONAL PRODUCT SOURCING
61. ALIEXPRESS PRODUCT FETCHING
Product sourcing is an optional supporting feature, not a requirement for completing the core Buyyst platform.
If an existing AliExpress sourcing module is already implemented, inspect it and preserve useful working functionality.
Do not allow this module to introduce unnecessary services or architectural complexity.
If the business owner approves continued implementation, provide a simple dedicated page:
`/admin/product-sourcing`
Allow Admin and Super Admin to:

* Search supported AliExpress products.
* Paste an AliExpress product URL.
* Fetch available product information.
* Fetch authorised product images.
* Fetch available supplier prices.
* Fetch descriptions.
* Fetch variants where available.
* View fetched products.
* Select products for import.
* Review imported products.
* Change product names.
* Edit descriptions.
* Remove unwanted images.
* Assign categories.
* Maintain the converted supplier price.
* Enter a custom selling price.
* Select readily available or preorder.
* Set expected availability dates.
* Approve and publish products.
* Reject unwanted products.

Fetched products must remain unpublished until approved.
Use a simple pending approval queue.
Store imported product information in Supabase and authorised images in Cloudinary.
Prevent duplicate imports.
Use official or otherwise authorised product data access.
Do not invent API endpoints or fabricate fetched products.
Do not bypass supplier authentication or anti-bot protections.
If authorised supplier access is unavailable, document the blocker and leave the integration disabled.
Manual product creation must remain fully functional regardless of supplier integration availability.
Do not build complicated supplier monitoring, automated purchasing or advanced pricing systems unless specifically requested later.
PART 19 — NOTIFICATIONS AND SOUND
62. ADMIN NOTIFICATIONS
Notify administrators about important business events:

* New paid orders.
* New preorders.
* Upcoming expected availability dates.
* Delayed preorders.
* Products requiring fulfilment.
* Relevant low-stock warnings.
* Important customer or order updates.

Use a simple notification centre.
Provide read and unread states.
Use Supabase Realtime where appropriate.
63. SOUND NOTIFICATIONS
Retain sound notification functionality.
Use subtle, professional sounds for relevant events such as:

* New order.
* New notification.
* Successful payment.
* Product availability update.
* Important administrative action.

Include:

* Enable or disable sound.
* Volume control where useful.
* Sound preview.
* Persisted preferences.

Respect browser autoplay restrictions.
Do not play unexpected sounds on initial page load.
Do not introduce a separate paid service for sound notifications.
PART 20 — DATA TABLES AND ADMINISTRATIVE USABILITY
64. REUSABLE DATA TABLES
Create or improve reusable data table components.
Use them for:

* Products.
* Orders.
* Preorders.
* Customers.
* Users.
* Staff.
* Activity logs.
* Imported products where applicable.

Every relevant table must include:

* Server-side pagination.
* Search.
* Sorting.
* Relevant filters.
* Record counts.
* Page-size selection.
* Loading states.
* Empty states.
* Error states.
* Row actions.
* Responsive behaviour.

Support bulk actions only where they provide genuine operational value.
Preserve search and filter state when returning from a record's details page.
Avoid overcomplicated table interfaces.
65. FORM REQUIREMENTS
All administrative and customer forms must include:

* Clear labels.
* Appropriate input types.
* Required field indicators.
* Validation.
* Helpful error messages.
* Loading feedback.
* Success feedback.
* Disabled submission during processing.
* Appropriate confirmation for destructive actions.

Use React Hook Form and Zod.
Validate important operations on the server.
PART 21 — SIMPLIFIED DATABASE ARCHITECTURE
66. DATABASE REVIEW
Inspect the existing Supabase schema.
Retain tables that support the simplified business model.
Consolidate unnecessary duplicate entities where safe.
The logical database should support the following core entities.
Users

* Profiles.
* Roles or role assignments.
* Customer contact numbers.
* Customer addresses.
* User preferences.

Products

* Products.
* Product images.
* Product variants.
* Categories.
* Product inventory.

Shopping

* Carts.
* Cart items.
* Wishlist items.

Commerce

* Orders.
* Order items.
* Payments.
* Refund records where applicable.

Preorders and fulfilment

* Preorder information associated with purchased items.
* Availability dates.
* Stock allocations.
* Order status history.
* Pickup locations.

Store content

* Promotional banners.

Communication

* Notifications.

Administration

* Activity logs.
* Platform settings.

Optional sourcing

* Supplier references.
* Imported product staging records.

These are logical entities, not instructions to create a separate table for every listed item.
Use the existing schema wherever practical.
Avoid unnecessary database tables and abstraction layers.
Maintain appropriate:

* Relationships.
* Foreign keys.
* Indexes.
* Constraints.
* Transactions.
* Row Level Security.
* Version-controlled migrations.

Preserve historical order information.
Prevent negative inventory and duplicate payment processing.
Do not remove existing production data without approval.
PART 22 — SECURITY AND RELIABILITY
67. ESSENTIAL SECURITY
Even though the platform is being simplified, essential security must remain.
Implement or preserve:

* Supabase Row Level Security.
* Secure authentication.
* Server-side role enforcement.
* Input validation.
* Secure file uploads.
* Payment verification.
* Webhook signature verification.
* Idempotent payment processing.
* Transactional stock operations.
* Protected administrative routes.
* Appropriate rate limiting.
* Secure environment variables.
* Safe error handling.

Never expose:

* Supabase service-role keys.
* Paystack secret keys.
* Cloudinary secrets.
* Supplier credentials.
* Customer passwords.
* Private authentication tokens.
* Raw payment credentials.

Customers must only access their own protected information.
Administrators must only perform authorised operations.
Do not trust prices, payment statuses, roles or stock quantities submitted directly by the client.
68. PERFORMANCE
Keep the application lightweight.
Implement:

* Optimised product images.
* Responsive images.
* Lazy loading.
* Efficient database queries.
* Server-side pagination.
* Appropriate caching.
* Cache invalidation after administrative updates.
* Limited realtime subscriptions.
* Efficient animation loading.
* Appropriate database indexes.

Remove unused JavaScript and dependencies.
Do not introduce large libraries for simple functionality.
Prioritise mobile performance.
PART 23 — TASK MANAGEMENT AND CONTINUATION
69. UPDATE THE EXISTING DEVELOPMENT PLAN
Inspect the existing task registry and development documentation.
The previous master specification contains features that are no longer required.
Update the task registry to reflect this simplified specification.
Classify previous tasks as:

* Retained.
* Completed.
* Requires improvement.
* Replaced.
* Deferred.
* Removed.
* Blocked.

Do not continue implementing outdated requirements simply because they appear in the previous roadmap.
This revised specification takes priority.
70. SIMPLIFY PROJECT DOCUMENTATION
Maintain a practical set of documentation files.
Recommended:

* `CLAUDE.md`
* `README.md`
* `docs/MASTER_SPECIFICATION.md`
* `docs/TASKS.md`
* `docs/PROGRESS.md`
* `docs/ARCHITECTURE.md`
* `docs/DECISIONS.md`

Preserve existing useful documentation.
Consolidate redundant documentation only after verifying that important information will not be lost.
Do not spend unnecessary development time maintaining multiple files that repeat the same information.
71. BREAK DEVELOPMENT INTO TASKS
Create a persistent task registry.
Every requirement in this specification must be represented by one or more tasks.
Each task must contain:

* Unique task ID.
* Description.
* Dependencies.
* Acceptance criteria.
* Current status.
* Testing requirements.
* Completion evidence.

Task statuses:

* Not Started.
* Ready.
* In Progress.
* Blocked.
* Testing.
* Completed.
* Deferred.
* Removed.

Do not treat an entire dashboard as one task.
Break features into small, independently verifiable tasks.
72. DEVELOPMENT PHASES
Phase 1 — Audit and Simplification

* Inspect existing code.
* Identify unnecessary features.
* Identify unused dependencies.
* Identify unfinished functionality.
* Update specification.
* Update task registry.
* Safely remove unnecessary code.
* Verify existing functionality.

Phase 2 — Core Foundation

* Verify Supabase integration.
* Verify authentication.
* Verify roles and permissions.
* Verify database schema.
* Verify brand assets.
* Verify themes.
* Verify Cloudinary.
* Verify existing Paystack configuration.

Phase 3 — Storefront

* Complete homepage.
* Complete banner carousel.
* Complete categories.
* Complete product catalogue.
* Complete product details.
* Complete search.
* Complete cart.
* Complete wishlist.
* Verify mobile responsiveness.

Phase 4 — Customer Purchasing

* Complete registration.
* Complete login.
* Preserve guest cart.
* Collect contact information.
* Collect location information.
* Complete checkout.
* Verify Paystack payments.
* Create orders correctly.

Phase 5 — Customer Dashboard

* Account overview.
* My Orders.
* My Preorders.
* Personal details.
* Contact numbers.
* Locations.
* Notifications.
* Settings.

Phase 6 — Admin Completion

* Admin layout.
* Admin overview.
* All Products.
* Add Product.
* Edit Product.
* Delete Product.
* Categories.
* Orders.
* Order details.
* Preorders.
* Customers.
* Banners.
* Pickup locations.
* Pagination.
* Search and filters.

Phase 7 — Preorder and Fulfilment

* Expected availability dates.
* Customer countdowns.
* Stock allocation.
* Product arrival updates.
* Availability notifications.
* Customer contact.
* Delivery and pickup statuses.
* Order completion.

Phase 8 — Super Admin Completion

* Super Admin overview.
* Shared Admin capabilities.
* All Users.
* Online Users.
* Staff management.
* Role assignment.
* Permissions.
* Activity logs.
* Platform settings.

Phase 9 — Optional Product Sourcing

* Inspect existing sourcing functionality.
* Confirm business approval.
* Verify authorised supplier access.
* Implement or complete fetching.
* Implement review and approval.
* Integrate with product creation.

Do not allow this optional phase to delay core platform completion.
Phase 10 — Final Testing and Cleanup

* Remove remaining unused code.
* Verify all routes.
* Verify all buttons.
* Verify permissions.
* Verify payment handling.
* Verify database operations.
* Verify mobile layouts.
* Verify dark and light themes.
* Verify notifications.
* Verify production build.

73. AUTOMATIC TASK CONTINUATION
After completing each task:

1. Verify the implementation.
2. Run relevant tests.
3. Fix discovered issues.
4. Update the task registry.
5. Record completion evidence.
6. Identify the next Ready task.
7. Continue automatically.

Do not stop after every task to ask whether you should continue.
If a task is blocked:

* Mark it Blocked.
* Explain the exact blocker.
* Identify what is required.
* Continue with another independent task.

Do not allow missing optional integration credentials to stop the entire project.
Ask for approval only when a genuine business decision, destructive operation, production deployment or security-sensitive action requires it.
74. CONTINUATION BETWEEN SESSIONS
Before ending a development session, update `docs/PROGRESS.md`.
Record:

* Completed tasks.
* Current task.
* Remaining tasks.
* Blocked tasks.
* Important changes.
* Tests executed.
* Test results.
* Known issues.
* Exact next task.

When a new Claude Code session begins:

1. Read `CLAUDE.md`.
2. Read the current specification.
3. Read the task registry.
4. Read the latest progress report.
5. Inspect the actual codebase.
6. Verify the previous implementation.
7. Continue from the next incomplete task.

Never restart the project unnecessarily.
Never rely exclusively on conversation history.
PART 24 — REQUIRED END-TO-END TESTING
75. CUSTOMER PURCHASE TEST
Verify the complete customer journey:

1. Guest opens Buyyst.
2. Guest browses products.
3. Guest adds products to cart.
4. Guest proceeds to checkout.
5. Registration is required.
6. Guest registers.
7. Cart contents are preserved.
8. Customer enters active phone number.
9. Customer provides location information.
10. Customer selects delivery or pickup.
11. Customer completes Paystack test payment.
12. Payment is verified.
13. Order appears in the customer dashboard.
14. Order appears in the Admin dashboard.
15. Administrator can view customer contact details.

76. PREORDER TEST
Verify:

1. Admin creates a preorder product.
2. Admin sets an expected availability date.
3. Product appears on the storefront.
4. Customer purchases the product.
5. Payment is verified.
6. Product appears in My Preorders.
7. Countdown displays correctly.
8. Admin changes the expected availability date.
9. Customer countdown updates.
10. Admin records received stock.
11. Stock is allocated to the purchased product.
12. Customer sees Product Now Available.
13. Customer receives a notification.
14. Admin contacts the customer.
15. Delivery or pickup is arranged.
16. Order is marked completed.

Also test partial arrivals and mixed orders.
77. PRODUCT MANAGEMENT TEST
Verify that both Admin and Super Admin can:

* View all products.
* Search products.
* Filter products.
* Navigate pagination.
* Add products.
* Upload images.
* Edit products.
* Change prices.
* Change availability.
* Change preorder dates.
* Publish products.
* Unpublish products.
* Archive or delete eligible products.

Verify that storefront changes reflect correctly.
78. BANNER MANAGEMENT TEST
Verify that both Admin and Super Admin can:

* Upload banner images.
* Preview banners.
* Edit banner settings.
* Change banner order.
* Replace banner images.
* Enable banners.
* Disable banners.
* Delete banners.

Verify that active banners appear on the homepage carousel.
Verify that disabled or deleted banners no longer appear.
79. SUPER ADMIN TEST
Verify that the Super Admin can:

* View all users.
* Search users.
* Navigate pagination.
* View online users.
* Create or invite staff.
* Assign roles.
* Change roles.
* Suspend accounts.
* View administrative logs.
* Identify who performed each recorded action.

Verify that regular Admins cannot perform restricted Super Admin operations.
80. FINAL VERIFICATION
Run:

* TypeScript checks.
* Linting.
* Relevant automated tests.
* Database permission tests.
* Payment verification tests.
* Mobile layout tests.
* Desktop layout tests.
* Light theme tests.
* Dark theme tests.
* Production build.

Do not claim tests passed if they were not executed.
Document genuine blockers.
Do not mark incomplete functionality as completed.
PART 25 — NON-NEGOTIABLE REQUIREMENTS

1. Simplify the existing application.
2. Preserve existing working functionality.
3. Remove genuinely unnecessary code and services.
4. Do not rebuild Buyyst unnecessarily.
5. Use the supplied brand identity.
6. Maintain a premium mobile-first design.
7. Preserve light and dark themes.
8. Maintain purposeful animations.
9. Allow browsing without registration.
10. Allow adding products to cart without registration.
11. Require registration before payment.
12. Require an active customer phone number.
13. Allow alternative contact numbers.
14. Collect relevant delivery or pickup information.
15. Use Paystack securely.
16. Use Ghana Cedis as the default currency.
17. Support readily available products.
18. Support preorder products.
19. Allow administrators to set expected availability dates.
20. Display preorder countdowns in customer accounts.
21. Notify customers when purchased products become available.
22. Support partial stock arrivals correctly.
23. Complete the customer dashboard.
24. Complete the Admin dashboard.
25. Complete the Super Admin dashboard.
26. Implement complete product CRUD.
27. Implement working search, filters and pagination.
28. Allow administrators to view customer purchases and contact information.
29. Allow administrators to manage order statuses.
30. Allow Admin and Super Admin to upload promotional banners.
31. Allow Admin and Super Admin to edit, reorder and remove banners.
32. Use uploaded promotional artwork in the homepage carousel.
33. Allow Super Admin to view all users.
34. Allow Super Admin to assign roles.
35. Allow Super Admin to manage administrative accounts.
36. Allow Super Admin to view online users.
37. Record important administrative actions.
38. Show who performed each recorded action.
39. Preserve historical order information.
40. Enforce permissions on the server.
41. Maintain essential payment and database security.
42. Do not fabricate products, payments, reviews or analytics.
43. Do not leave non-functional buttons.
44. Do not create unnecessary administrative modules.
45. Maintain a persistent task registry.
46. Automatically continue to the next Ready task.
47. Test every completed feature.
48. Keep the codebase clean and maintainable.
49. Keep optional integrations isolated.
50. Do not declare the platform complete until core functionality has been verified.

FINAL EXECUTION COMMAND
Begin by auditing the existing Buyyst application.
Compare the current implementation against this simplified specification.
Identify unnecessary features, services, routes, components and dependencies.
Create a safe cleanup and refactoring plan.
Update the existing project documentation and task registry.
Remove or defer unnecessary functionality without damaging existing working features or customer data.
Complete the storefront, customer dashboard, Admin dashboard and Super Admin dashboard.
Implement all required product management, order management, preorder management, banner management, customer management, role assignment and activity logging functionality.
Verify that customers can browse products, add them to cart, register, provide their contact information, make payment and track purchased products.
Verify that administrators can manage the entire business through the dashboard without editing source code.
Continue automatically through the task registry.
Do not stop after creating a plan.
Do not stop after improving the appearance of the dashboards.
Do not introduce unnecessary external services.
Do not overengineer simple business operations.
The final platform must be visually exceptional, functionally complete, secure, fast and easy to manage.
PROJECT: BUYYST
MISSION: SIMPLIFY, REFACTOR AND COMPLETE THE EXISTING E-COMMERCE PLATFORM.
BUILD WHAT THE BUSINESS ACTUALLY NEEDS.
KEEP THE EXPERIENCE PREMIUM AND THE OPERATIONS SIMPLE.
LESS COMPLEXITY. BETTER FUNCTIONALITY. NO UNFINISHED FEATURES.
