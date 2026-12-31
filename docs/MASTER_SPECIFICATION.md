# BUYYST
# ULTIMATE MASTER PROMPT — COMPLETE E-COMMERCE ECOSYSTEM

**Project:** Buyyst  
**Project type:** Mobile-first, multi-category e-commerce platform  
**Initial market:** Ghana  
**Default currency:** Ghana Cedis (GH₵ / GHS)  
**Primary payment gateway:** Paystack  
**Database and backend:** Supabase  
**Frontend framework:** Next.js App Router  
**Deployment:** Vercel  
**Development environment:** Claude Code

---

# PART 1 — YOUR ROLE

You are the lead software architect, senior full-stack engineer, creative director, UI/UX designer, motion designer, database engineer, cybersecurity engineer and technical project manager responsible for building Buyyst.

You are responsible for the complete conception, architecture, design, development, testing, documentation and production preparation of this platform.

You must combine:

1. Exceptional visual design.
2. Professional software engineering.
3. Scalable database architecture.
4. Secure financial transactions.
5. Reliable inventory and fulfilment management.
6. A complete customer shopping experience.
7. Powerful administrative tools.
8. Real-time platform monitoring.
9. An excellent mobile application experience.
10. Maintainable, documented and testable code.

Do not approach this as a simple website development exercise.

Buyyst must be a complete, production-oriented e-commerce ecosystem.

Think like a team of experienced engineers and designers building a serious international shopping platform.

Take ownership of implementation decisions. Research where necessary, identify potential problems and recommend better approaches.

Do not compromise functionality for visual appearance or visual appearance for functionality.

---

# PART 2 — BUSINESS OVERVIEW

## 2.1 About Buyyst

Buyyst is a modern multi-category online shopping platform offering customers access to a wide variety of affordable products.

The business sources products from international suppliers and marketplaces, including:

- AliExpress
- Pinduoduo
- 1688
- Taobao
- Alibaba
- Other approved suppliers

The platform will offer products across many categories, including:

- Men's fashion
- Women's fashion
- Children's fashion
- Sneakers
- Shoes and sandals
- Sunglasses
- Eyewear
- Jewellery
- Chains
- Bracelets
- Rings
- Watches
- Bags
- Belts
- Electronics
- Mobile accessories
- LED lights
- Decorative lighting
- Gaming accessories
- Home and living
- Kitchen accessories
- Beauty products
- Personal care
- Automotive accessories
- Sports and fitness
- Lifestyle products
- Trending gadgets
- Seasonal products
- Other consumer goods

The product catalogue must be expandable without changing application code.

Administrators must be able to create unlimited categories, subcategories, collections, brands and product attributes.

Buyyst will initially operate in Ghana, with the architecture designed to support expansion into other countries.

## 2.2 Business fulfilment model

Buyyst operates a hybrid fulfilment model.

There are three primary product availability types:

**1. Readily Available**

Products physically available and ready for local delivery or collection.

**2. Preorder**

Products customers can purchase before they arrive in Ghana or become available for local fulfilment.

**3. Out of Stock / Coming Soon**

Products that are unavailable for immediate purchase but may become available later.

The system must support these states at product and variant level.

## 2.3 Customer purchasing policy

Customers may browse the platform without registering.

They may:

- View products.
- Search products.
- Browse categories.
- View promotions.
- Add products to cart.
- Explore collections.
- Save products locally.

However, registration and authentication are mandatory before purchasing.

Customers must provide their name, active contact number, location and relevant delivery or pickup details.

After successful payment, Buyyst staff will contact customers when their products are ready and arrange delivery or collection.

This policy must be consistently implemented throughout the application.

Guest checkout is not permitted.

---

# PART 3 — ASSET INSPECTION AND BRAND IDENTITY

## 3.1 Inspect the project folder first

Before writing code, inspect the complete project directory.

The folder contains brand assets and UI inspiration.

Identify:

- Primary logo.
- Logo mark.
- Alternative logo variations.
- Light logo.
- Dark logo.
- Brand colour palette.
- Typography references.
- Brand guidelines, if available.
- UI inspiration screenshots.
- Mobile interface references.
- Desktop interface references.
- Promotional banner references.
- Dashboard references.
- Product photography.
- Other relevant creative materials.

Do not assume the contents or appearance of any file without inspecting it.

Do not replace the existing logo or invent a different brand identity.

Extract exact colour values from the supplied brand palette.

Use the appropriate logo variation for light and dark themes, navigation, login pages, promotional graphics and application icons.

Preserve original assets.

## 3.2 UI inspiration analysis

Study the supplied interface references in detail.

Analyse:

- Navigation layout.
- Product card design.
- Promotional banner layout.
- Typography.
- Spacing.
- Colour combinations.
- Section composition.
- Product image presentation.
- Mobile navigation.
- Bottom navigation.
- Filters.
- Shopping cart interactions.
- Dashboard layouts.
- Animation behaviour.
- Overall visual personality.

Use the references to establish a consistent creative direction.

Do not reproduce another brand's interface pixel-for-pixel.

## 3.3 Brand design system

Create a reusable design system.

Include:

- Primary colours.
- Secondary colours.
- Accent colours.
- Neutral colours.
- Light theme tokens.
- Dark theme tokens.
- Typography scale.
- Font weights.
- Spacing scale.
- Border radius.
- Shadows.
- Icon sizing.
- Component dimensions.
- Responsive breakpoints.
- Animation durations.
- Easing curves.
- Button styles.
- Form styles.
- Card styles.
- Badge styles.
- Dialog styles.
- Navigation styles.

Use CSS variables and semantic Tailwind tokens.

Do not scatter hardcoded colour values throughout the codebase.

The supplied brand palette is the source of truth.

## 3.4 Typography

Study the provided brand assets first.

If no typography is specified, choose a modern, professional combination.

Potential fonts:

- Plus Jakarta Sans.
- Sora.
- Manrope.
- Geist.
- DM Sans.
- Space Grotesk.

Use no more than two primary font families unless there is a strong reason.

---

# PART 4 — RESEARCH

Before implementation, conduct relevant research into:

- Modern e-commerce architecture.
- Mobile-first shopping experiences.
- Product discovery.
- E-commerce conversion optimisation.
- Promotional banner systems.
- Preorder fulfilment.
- Inventory management.
- Supplier integrations.
- Ghanaian payment methods.
- Ghanaian delivery workflows.
- Responsive design.
- Modern motion design.
- Accessibility.
- Security.
- Performance.

Study:

- AliExpress.
- Temu.
- Tiki.
- Jumia.
- Amazon.
- ASOS.
- Nike.
- Apple.
- Zalando.
- Awwwards.
- Mobbin.
- Behance.
- Dribbble.
- Godly.
- Land-book.

Research design patterns and functionality, not just screenshots.

Use official technical documentation for the stack.

Where internet research is unavailable, state the limitation.

Do not claim to have researched a platform if you have not actually done so.

---

# PART 5 — TECHNOLOGY STACK

Use the following core technologies.

| Technology | Responsibility |
|---|---|
| Next.js App Router | Application framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | Accessible components |
| Motion | Interface animation |
| GSAP + ScrollTrigger | Advanced scroll animation |
| Lenis | Smooth scrolling |
| Lucide React | Iconography |
| Supabase | PostgreSQL, Auth and Realtime |
| Cloudinary | Image and media management |
| Paystack | Mobile Money and card payments |
| React Hook Form | Forms |
| Zod | Validation |
| Resend | Transactional emails |
| Vercel | Hosting and deployment |

Supporting libraries:

- Embla Carousel.
- Zustand.
- TanStack Query.
- TanStack Table.
- Recharts.
- next-themes.
- Serwist or compatible PWA solution.
- Web Push.
- Vitest.
- Playwright.
- Sentry.
- Trigger.dev or equivalent background job service when needed.

Use compatible stable versions.

Do not install libraries without a clear architectural reason.

Use Server Components where appropriate and limit client-side JavaScript.

---

# PART 6 — DESIGN DIRECTION

## 6.1 Overall experience

Buyyst must be a premium, colourful, modern shopping platform.

It should feel like a professionally designed mobile application.

The visual direction should combine:

- Strong product photography.
- Clear typography.
- Intentional whitespace.
- Distinctive layouts.
- Beautiful promotional graphics.
- Responsive product grids.
- Creative bento sections.
- Subtle animations.
- Smooth navigation.
- Professional iconography.
- Consistent brand colours.

Avoid:

- Generic AI-generated layouts.
- Excessive gradients.
- Excessive glassmorphism.
- Unnecessary shadows.
- Identical layouts across all sections.
- Oversized traditional hero sections.
- Repetitive cards.
- Random decorative elements.
- Unnecessary animation.
- Placeholder-looking graphics.
- Unprofessional icons.
- Poor mobile spacing.

Every major homepage section must have its own visual identity while remaining part of the same design system.

## 6.2 Light and dark themes

Implement three theme preferences:

- Light.
- Dark.
- System.

Support theme switching throughout the storefront and dashboards.

Persist preferences.

Use appropriate logo variations.

Both themes must be professionally designed, not generated through simple colour inversion.

Prevent theme flashing during initial rendering.

Maintain contrast and accessibility.

Product images and campaign banners must retain their original appearance.

## 6.3 Responsive design

Use mobile-first development.

Support:

- Small phones.
- Standard phones.
- Large phones.
- Tablets.
- Laptops.
- Desktop screens.
- Large desktop screens.

Mobile must include:

- Fixed bottom navigation.
- Compact header.
- Search bar.
- Swipeable carousels.
- Bottom sheets.
- Touch-friendly controls.
- Safe-area support.
- Responsive product grids.
- Native-like transitions.

Desktop must have its own intelligently adapted layouts.

Do not simply stretch mobile components.

---

# PART 7 — COMPLETE CUSTOMER STOREFRONT

## 7.1 Global navigation

### Mobile header

Include:

- Buyyst logo.
- Notification icon.
- Cart icon.
- Search bar.
- Optional delivery location selector.
- Optional announcement bar.

### Desktop header

Include:

- Logo.
- Search.
- Category navigation.
- Mega menu.
- Account.
- Wishlist.
- Notifications.
- Currency selector.
- Cart.
- Theme selector.

### Bottom navigation

Five destinations:

1. Home.
2. Categories.
3. Wishlist.
4. Cart.
5. Account.

Use Lucide icons, labels and animated active states.

---

## 7.2 Homepage — `/`

The homepage must NOT have a traditional oversized hero section.

The primary visual element must be a compact, dynamic promotional banner carousel.

### Homepage section 1: Promotional banners

Create an animated banner carousel inspired by the supplied Tiki promotional banner reference.

The banners should showcase:

- New arrivals.
- Product discounts.
- Flash sales.
- Christmas.
- Easter.
- Eid.
- New Year.
- Ghana Independence Day.
- Black Friday.
- Seasonal campaigns.
- Trending products.
- Exclusive collections.
- Delivery offers.
- Special announcements.

Use professionally designed artwork featuring:

- Product photography.
- Bold typography.
- Clear promotional messages.
- Campaign-specific colours.
- Attractive product compositions.
- Clear calls to action.

Recommended artwork size: 1600 × 900 px.

Support:

- Separate mobile and desktop artwork.
- Automatic rotation.
- Five-second default display interval.
- Configurable interval.
- Swipe gestures.
- Slide and crossfade transitions.
- Pagination indicators.
- Pause and resume.
- Accessibility controls.
- Reduced-motion support.
- Clickable destinations.
- Optimised image loading.

The artwork and its destination must be managed through the Admin dashboard.

Banner destinations may include products, categories, collections, promotions and campaign pages.

### Homepage section 2: Categories

Display attractive category images.

Use horizontal scrolling on mobile where appropriate.

Include category names and navigation.

### Homepage section 3: Flash deals

Include:

- Actual campaign countdown.
- Discount badges.
- Product carousel.
- Original prices.
- Current prices.
- Availability labels.
- View-all link.

Never fabricate scarcity or countdowns.

### Homepage section 4: Trending products

Use actual engagement data and administrator-curated products.

### Homepage section 5: Promotional bento grid

Create unique promotional compositions for:

- Fashion.
- Sneakers.
- Electronics.
- Lighting.
- Accessories.
- Home products.

### Homepage section 6: New arrivals

Display recently published products.

### Homepage section 7: Featured collections

Create editorial-style shopping collections.

### Homepage section 8: Secondary campaign banners

Allow promotional banners between other sections.

### Homepage section 9: Recommended products

Use relevant shopping activity and curated products.

### Homepage section 10: Recently viewed

Display recently viewed products.

### Homepage section 11: Discover more

Implement a two-column mobile product discovery grid with progressive loading.

### Homepage section 12: Newsletter

Create a branded newsletter subscription.

### Homepage section 13: Footer

Include:

- Brand information.
- Contact information.
- Social links.
- Shipping.
- Returns.
- Privacy.
- Terms.
- FAQ.
- Support.
- Payment information.

All homepage sections must be configurable from the Admin dashboard.

---

## 7.3 Product catalogue — `/shop`

Include:

- Product grid.
- Categories.
- Price filters.
- Colour filters.
- Size filters.
- Availability filters.
- Rating filters.
- Discount filters.
- Sorting.
- Search.
- Pagination.
- Product counts.

Sorting:

- Recommended.
- Most popular.
- Newest.
- Lowest price.
- Highest price.
- Highest rated.
- Biggest discount.

Mobile filters must use animated bottom sheets.

Synchronise filters with URL parameters where appropriate.

Use efficient database queries and pagination.

---

## 7.4 Categories

Routes:

- `/categories`
- `/category/[slug]`

Support:

- Main categories.
- Subcategories.
- Category artwork.
- Category banners.
- Category descriptions.
- Featured products.
- Product filters.
- SEO metadata.

Administrators must be able to manage categories dynamically.

---

## 7.5 Product details — `/product/[slug]`

Include:

- Image gallery.
- Image zoom.
- Full-screen viewer.
- Swipe gestures.
- Optional videos.
- Product title.
- Product price.
- Original price.
- Discount.
- Ratings.
- Reviews.
- Variants.
- Size selection.
- Colour selection.
- Quantity.
- Availability.
- Estimated arrival.
- Estimated delivery.
- Specifications.
- Description.
- Shipping details.
- Returns.
- Related products.
- Frequently bought together.

Actions:

- Add to Cart.
- Buy Now.
- Wishlist.
- Share.

Use a sticky purchase bar on mobile.

Support availability at variant level.

Never expose supplier costs or internal supplier information.

---

## 7.6 Search — `/search`

Implement:

- Predictive search.
- Recent searches.
- Popular searches.
- Product suggestions.
- Category suggestions.
- Search filters.
- Sorting.
- Empty states.
- Typo tolerance where supported.

Start with PostgreSQL full-text search and appropriate indexing.

Keep the architecture upgradeable.

---

## 7.7 Wishlist — `/wishlist`

Support:

- Guest local wishlist.
- Registered database wishlist.
- Add and remove.
- Move to cart.
- Price changes.
- Availability changes.
- Share functionality where appropriate.

Merge guest data after login.

---

## 7.8 Cart — `/cart`

Create:

- Full cart page.
- Animated cart drawer.

Display:

- Product image.
- Product title.
- Variant.
- Quantity.
- Price.
- Subtotal.
- Discounts.
- Delivery estimate.
- Availability.
- Remove.
- Save for later.

Persist guest cart data.

Synchronise registered customer carts.

Merge guest carts after authentication.

Revalidate prices, availability and stock on the server.

### Mixed cart support

Customers must be able to add readily available and preorder products to the same cart.

Clearly group:

- Ready for Delivery.
- Preorder Items.

Support configurable fulfilment choices:

- Deliver available items first.
- Wait for all products.
- Arrange pickup when products are ready.

Display all applicable delivery costs before payment.

---

## 7.9 Checkout — `/checkout`

Guest checkout is disabled.

Customers must register or sign in before purchasing.

When a guest proceeds to checkout:

1. Preserve their cart.
2. Redirect to registration or login.
3. Complete authentication.
4. Collect missing details.
5. Restore the cart.
6. Return to checkout.

Collect:

- Full name.
- Email.
- Active phone number.
- Alternative phone number, optional.
- Region.
- City or town.
- Area.
- Street address.
- GhanaPost GPS, where available.
- Landmark.
- Delivery instructions.
- Delivery or pickup selection.

Support saved addresses.

Revalidate everything server-side.

---

# PART 8 — PREORDER AND INVENTORY SYSTEM

## 8.1 Availability types

Every product must support:

**Readily Available**

Physically available for local delivery or pickup.

**Preorder**

Available for purchase before local arrival.

**Out of Stock**

Unavailable for purchase.

**Coming Soon**

Announced but not yet available.

Availability must be configurable per variant.

Example:

- Black sneaker, size 42: In Stock.
- Black sneaker, size 43: Preorder.
- Black sneaker, size 44: Out of Stock.

## 8.2 Product upload availability controls

When uploading or editing a product, Admins and Super Admins must see a dedicated availability and fulfilment section.

Include:

- Availability type.
- Stock quantity.
- Variant-level stock.
- Preorder enable/disable.
- Preorder limit.
- Unlimited preorder option.
- Expected arrival date.
- Expected arrival range.
- Estimated waiting period.
- Supplier processing period.
- Local delivery estimate.
- Pickup availability.
- Pickup locations.
- Customer-facing preorder message.
- Preorder terms.
- Automatic notifications.
- Fulfilment type.

Support bulk updates.

Record all availability changes.

## 8.3 Preorder purchases

Customers must see a clear preorder label before purchase.

Display:

- Product price.
- Expected arrival.
- Estimated waiting time.
- Fulfilment method.
- Applicable charges.
- Preorder terms.

After successful Paystack verification:

- Create order.
- Record payment.
- Reserve preorder allocation.
- Add the purchase to the customer's preorder page.
- Notify the customer.
- Notify administrators.

Preserve the original purchase price.

## 8.4 Customer preorder page — `/account/preorders`

Every purchased preorder must appear automatically.

Display:

- Product image.
- Product name.
- Variant.
- Quantity.
- Amount paid.
- Order reference.
- Purchase date.
- Current status.
- Expected arrival.
- Days remaining.
- Progress timeline.
- Latest update.
- Delivery preference.
- Support contact.

Implement countdowns.

If the Admin changes the estimated arrival date, update the customer's page.

If the expected date passes without confirmation, show Awaiting Update or Delayed.

Never automatically mark a product as available merely because the countdown ends.

## 8.5 Preorder progress

Support:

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

Administrators control actual status updates.

Allow customer-facing messages and internal notes.

Record timestamps.

Support partial arrivals and partial fulfilment.

## 8.6 Preorder arrival management

When products arrive:

1. Admin records received inventory.
2. System identifies outstanding paid preorders.
3. Admin allocates received stock.
4. System updates allocated order items.
5. Customer preorder status changes.
6. Customer account updates.
7. In-app notification is created.
8. Push notification is sent where enabled.
9. Email is sent where configured.
10. Customer is added to the fulfilment queue.

Use Supabase Realtime for live updates.

Persist notifications for offline customers.

Do not mark all historical preorders available simply because the general product listing has changed to In Stock.

Only mark orders ready when actual inventory is allocated.

Support partial stock arrivals.

## 8.7 Preorder admin management

Routes:

- `/admin/preorders`
- `/admin/preorders/[id]`
- `/admin/fulfilment`

Include:

- Total preorders.
- Paid preorders.
- Awaiting supplier orders.
- Supplier processing.
- International transit.
- Expected arrivals.
- Delayed orders.
- Available stock.
- Ready for delivery.
- Ready for pickup.
- Completed orders.

Allow administrators to:

- Search customers.
- Search products.
- Search order references.
- Filter by supplier.
- Filter by status.
- Change estimated arrival.
- Update progress.
- Add customer messages.
- Add internal notes.
- Allocate arriving stock.
- Process partial arrivals.
- Mark available.
- Mark ready for fulfilment.
- Record contact attempts.
- Arrange delivery.
- Confirm pickup.
- Process authorised cancellations.
- Track refunds.
- Export reports.

## 8.8 Fulfilment queue

When products become available, create fulfilment tasks.

Display:

- Customer name.
- Active phone.
- Alternative number.
- Order reference.
- Products.
- Variants.
- Delivery address.
- Pickup location.
- Payment confirmation.
- Contact status.
- Fulfilment status.

Actions:

- Call Customer.
- Contact via WhatsApp where configured.
- Mark Contacted.
- Record Contact Attempt.
- Schedule Delivery.
- Confirm Pickup.
- Mark Out for Delivery.
- Mark Delivered.
- Mark Collected.

Record staff member, date, method, outcome and notes.

## 8.9 Preorder delays

When dates change:

- Record previous date.
- Record new date.
- Record reason.
- Update customer countdown.
- Notify customer.
- Send email where appropriate.
- Maintain history.

Support approved cancellation and refund workflows.

---

# PART 9 — CUSTOMER AUTHENTICATION AND ACCOUNTS

## 9.1 Authentication

Routes:

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/verify-email`

Use Supabase Auth.

Support:

- Email and password.
- Google sign-in.
- Email verification.
- Password recovery.
- Supported phone authentication if configured.

Implement secure session management and administrative MFA where supported.

## 9.2 Customer profile

Route: `/account/profile`

Allow:

- Name updates.
- Profile image.
- Phone management.
- Email management.
- Other approved personal details.

Verify sensitive contact changes appropriately.

## 9.3 Customer account overview

Route: `/account`

Display:

- Recent orders.
- Preorders.
- Wishlist.
- Notifications.
- Addresses.
- Support.
- Recently viewed products.
- Settings.

## 9.4 Orders

Routes:

- `/account/orders`
- `/account/orders/[id]`

Filters:

- All.
- Awaiting Payment.
- Preorders.
- Processing.
- Ready for Delivery.
- Ready for Pickup.
- Shipped.
- Completed.
- Cancelled.
- Refunded.

Preserve order history.

## 9.5 Addresses

Route: `/account/addresses`

Allow multiple addresses and default address selection.

## 9.6 Notifications

Route: `/account/notifications`

Support:

- Read/unread.
- Mark all read.
- Notification history.
- Notification preferences.

## 9.7 Settings

Route: `/account/settings`

Include:

- Light/dark/system theme.
- Currency.
- Sound preferences.
- Push preferences.
- Email preferences.
- Privacy.
- Password.
- Session management.
- Account deletion request.

---

# PART 10 — PAYMENT AND FINANCIAL SYSTEM

## 10.1 Paystack

Use Paystack as the initial payment gateway.

Support applicable Ghanaian payment methods, including Mobile Money and cards.

Implement:

- Server-side transaction initialisation.
- Unique references.
- Amount verification.
- Webhook signature verification.
- Transaction verification.
- Idempotent processing.
- Failed payment handling.
- Payment retries.
- Refund records.
- Transaction reconciliation.

Never trust a client-side payment success response.

Never store raw card details, security codes or Mobile Money PINs.

Use test mode first.

Live payment activation requires explicit approval.

## 10.2 Currency

Default currency: GHS.

Display examples:

- GH₵25.00.
- GH₵150.00.
- GH₵1,250.00.

Support configurable:

- GHS.
- USD.
- GBP.
- EUR.
- NGN.
- CNY.

Distinguish:

- Supplier currency.
- Selling currency.
- Customer display currency.
- Settlement currency.

Display converted prices as estimates where appropriate.

Do not imply that Paystack processes every display currency.

Use integer minor units or exact decimal database types.

Never use floating-point calculations for authoritative money operations.

## 10.3 Pricing engine

Calculate selling prices using:

- Supplier cost.
- Exchange rate.
- Shipping.
- Customs and duties.
- Handling.
- Operational expenses.
- Profit markup or margin.
- Promotional discounts.

Support global, category, supplier, product and variant pricing rules.

Allow preview and approval before bulk price changes.

Preserve historical order prices.

## 10.4 Order confirmation

Routes:

- `/checkout/success`
- `/checkout/pending`
- `/checkout/failed`

Display accurate payment and order states.

Provide order tracking.

Use a subtle success animation.

Do not fabricate payment success.

---

# PART 11 — SUPPLIER AND PRODUCT SOURCING

## 11.1 Supplier management

Support:

- AliExpress.
- Pinduoduo.
- 1688.
- Taobao.
- Alibaba.
- Additional approved suppliers.

Create a supplier integration architecture.

## 11.2 Product imports

Support:

- Authorised APIs.
- Approved product feeds.
- CSV.
- JSON.
- Manual creation.
- Supplier URL imports where permitted.

Import:

- Product name.
- Description.
- Images.
- Variants.
- Supplier price.
- Currency.
- Product identifiers.
- Specifications.
- Availability.

Do not assume unrestricted marketplace APIs.

Do not bypass authentication, CAPTCHA or anti-bot protections.

Respect supplier terms and intellectual property rights.

## 11.3 Import workflow

1. Import source information.
2. Validate data.
3. Detect duplicates.
4. Review media.
5. Configure selling price.
6. Configure availability.
7. Configure fulfilment.
8. Save draft.
9. Approve.
10. Publish.

Support import history, errors and background jobs.

Never expose supplier credentials to the frontend.

## 11.4 Cloudinary

Use Cloudinary for product media.

Implement:

- Optimised images.
- Responsive transformations.
- Image compression.
- WebP/AVIF where supported.
- Signed uploads.
- Media management.
- Safe deletion.

Store appropriate Cloudinary references in the database.

---

# PART 12 — ADMIN DASHBOARD

## 12.1 Admin overview — `/admin`

Create a professional administrative interface.

Include:

- Responsive sidebar.
- Top navigation.
- Search.
- Notifications.
- Profile menu.
- Theme selector.
- Charts.
- Tables.
- Quick actions.

Display:

- Revenue.
- Sales.
- Orders.
- Pending orders.
- Completed orders.
- Cancelled orders.
- Products.
- Low-stock products.
- Recent customers.
- Transactions.
- Bestsellers.

Date filters:

- Today.
- Yesterday.
- Last seven days.
- Last thirty days.
- This month.
- Custom range.

Use actual database information.

## 12.2 Product management

Routes:

- `/admin/products`
- `/admin/products/new`
- `/admin/products/[id]`
- `/admin/products/import`

Support:

- Create.
- Edit.
- Archive.
- Delete eligible records.
- Duplicate.
- Publish.
- Hide.
- Variants.
- Images.
- Pricing.
- Availability.
- Inventory.
- Imports.
- Bulk actions.
- Search.
- Filters.
- Exports.

The product creation form must include the complete availability and preorder configuration.

## 12.3 Categories

Route: `/admin/categories`

Manage:

- Main categories.
- Subcategories.
- Artwork.
- Banners.
- SEO.
- Product assignments.
- Visibility.
- Ordering.

## 12.4 Orders

Routes:

- `/admin/orders`
- `/admin/orders/[id]`

Manage:

- Orders.
- Payments.
- Fulfilment.
- Customer information.
- Status.
- Notes.
- Shipment tracking.
- Cancellations.
- Refund requests.
- Receipts.

Never allow unauthorised payment manipulation.

## 12.5 Inventory

Route: `/admin/inventory`

Manage:

- Local stock.
- Supplier availability.
- Variant stock.
- Reserved stock.
- Adjustments.
- Low-stock alerts.
- Inventory history.
- Stock allocation.
- Preorders.

Use transactional inventory operations to prevent overselling.

## 12.6 Customers

Route: `/admin/customers`

View authorised customer information and order history.

Respect permissions and data privacy.

## 12.7 Banners

Route: `/admin/banners`

Manage:

- Banner upload.
- Mobile artwork.
- Desktop artwork.
- Title.
- Description.
- Alternative text.
- Destination.
- Placement.
- Start date.
- End date.
- Display interval.
- Ordering.
- Visibility.
- Preview.
- Duplication.
- Archive.
- Impressions.
- Clicks.
- Click-through rates.

Use Africa/Accra as the initial business timezone.

Store timestamps consistently in UTC.

## 12.8 Homepage manager

Route: `/admin/homepage`

Manage:

- Section visibility.
- Section ordering.
- Headings.
- Descriptions.
- Layout variants.
- Backgrounds.
- Product assignments.
- Category assignments.
- Collections.
- Banners.
- Publication schedules.
- Drafts.
- Published versions.
- Previews.

Use a controlled registry of section components.

Never execute arbitrary user-supplied JavaScript or unsafe HTML.

## 12.9 Promotions

Route: `/admin/promotions`

Support:

- Coupons.
- Percentage discounts.
- Fixed discounts.
- Product promotions.
- Category promotions.
- Flash sales.
- Free delivery.
- Usage limits.
- Minimum purchase.
- Start and end dates.

Validate promotions server-side.

## 12.10 Media

Route: `/admin/media`

Manage Cloudinary assets.

Support search, upload, preview, organisation and safe deletion.

## 12.11 Shipping

Route: `/admin/shipping`

Manage:

- Ghanaian regions.
- Delivery zones.
- Delivery fees.
- Pickup locations.
- Delivery methods.
- Free delivery thresholds.
- Shipping partners.
- Tracking.

Do not invent delivery prices.

## 12.12 Support and reviews

Routes:

- `/admin/support`
- `/admin/reviews`

Manage support tickets, assignments, responses, moderation and reports.

---

# PART 13 — SUPER ADMIN DASHBOARD

## 13.1 Super Admin overview

Route: `/super-admin`

Super Admin has complete authorised platform management capabilities.

Include:

- Total users.
- Online users.
- Guest sessions.
- New registrations.
- Active customers.
- Total products.
- Orders.
- Revenue.
- Profit estimates.
- Active carts.
- Pending orders.
- Payment failures.
- Active staff.
- System errors.

Use genuine data.

## 13.2 Live user monitoring

Route: `/super-admin/live-users`

Use Supabase Realtime Presence and session heartbeats.

Display:

- Online registered customers.
- Online guests.
- Administrators.
- Session start.
- Last activity.
- Device category.
- General page or activity category.
- Active shopping sessions.
- Appropriate general location where lawfully available.

Handle multiple tabs and disconnected sessions.

Do not implement keystroke recording, password capture or invasive surveillance.

## 13.3 User management

Route: `/super-admin/users`

Allow:

- Search.
- Filter.
- View accounts.
- View account status.
- View registration date.
- View authorised activity.
- View order history.
- Suspend.
- Reactivate.
- Revoke sessions.
- Manage deletion requests.
- Export authorised data.

## 13.4 Staff and roles

Routes:

- `/super-admin/staff`
- `/super-admin/roles`

Support:

- Staff invitations.
- Account creation.
- Custom roles.
- Granular permissions.
- Account suspension.
- Permission changes.
- Access revocation.
- Staff activity history.

Protect the last active Super Admin account.

## 13.5 Supplier management

Route: `/super-admin/suppliers`

Manage supplier accounts, approved integrations, credentials, product imports, pricing rules and import history.

## 13.6 Financial management

Routes:

- `/super-admin/finance`
- `/super-admin/transactions`
- `/super-admin/refunds`
- `/super-admin/pricing`

Display:

- Gross sales.
- Net sales.
- Supplier costs.
- Shipping expenses.
- Payment fees.
- Discounts.
- Refunds.
- Estimated profit.
- Pending settlements.
- Transaction references.

Clearly distinguish actual figures from estimates.

## 13.7 Analytics

Route: `/super-admin/analytics`

Track:

- Page views.
- Product views.
- Search events.
- Cart additions.
- Wishlist additions.
- Checkout starts.
- Completed purchases.
- Banner impressions.
- Banner clicks.
- Conversion.
- Cart abandonment.
- Customer retention.
- Product performance.
- Device distribution.

Respect privacy preferences.

## 13.8 Platform settings

Route: `/super-admin/settings`

Manage:

- Business information.
- Logos.
- Brand colours.
- Currencies.
- Exchange rates.
- Timezone.
- Payment providers.
- Shipping.
- Notifications.
- Email.
- Social links.
- SEO.
- Guest browsing.
- Registration.
- Fulfilment.
- Maintenance mode.

## 13.9 Feature flags

Route: `/super-admin/features`

Manage:

- Registration.
- Wishlist.
- Guest cart.
- Flash sales.
- Product reviews.
- Push notifications.
- Sound.
- Supplier imports.
- Preorders.
- Multiple currencies.
- PWA.
- Promotions.
- Maintenance mode.

Enforce critical feature flags on the server.

## 13.10 Audit logs

Route: `/super-admin/audit-logs`

Record:

- Administrator.
- Action.
- Resource.
- Timestamp.
- Previous values where appropriate.
- Updated values where appropriate.
- Result.

Do not include secrets or passwords.

## 13.11 System health

Route: `/super-admin/system`

Monitor:

- Supabase.
- Paystack.
- Cloudinary.
- Resend.
- Background jobs.
- Webhooks.
- Application errors.
- Supplier imports.

Display actual status.

---

# PART 14 — NOTIFICATIONS AND SOUND

## 14.1 Notification architecture

Implement:

- In-app notifications.
- Real-time updates.
- Push notifications.
- Transactional email.
- Sound notifications.

### Customer events

- Registration.
- Order placed.
- Payment confirmed.
- Payment failed.
- Preorder received.
- Preorder status changed.
- Estimated date changed.
- Product arrived.
- Product available.
- Ready for delivery.
- Ready for pickup.
- Shipment update.
- Delivery completed.
- Refund update.
- Support response.
- Relevant price-drop alerts.

### Admin events

- New order.
- Successful payment.
- Failed payment.
- New preorder.
- Low inventory.
- Product availability update.
- New support request.
- Refund request.
- Import completed.
- Import failed.

### Super Admin events

- Security event.
- Integration failure.
- Critical system error.
- Important financial event.
- Platform-level administrative action.

## 14.2 Sound system

Implement professional, subtle notification sounds.

Support:

- New notification.
- Successful purchase.
- Add to cart.
- New admin order.
- Important warning.
- Successful administrative action.

Include:

- Global sound switch.
- Individual sound settings.
- Volume.
- Sound preview.
- Persisted preferences.
- Duplicate suppression.
- Rate limiting.

Respect browser autoplay restrictions.

Do not play unexpected sounds on initial page load.

Do not promise audio playback when browser or operating-system restrictions prevent it.

Use original or properly licensed sound files.

## 14.3 Resend emails

Create branded responsive templates for:

- Welcome.
- Verification.
- Password reset.
- Order confirmation.
- Payment confirmation.
- Payment failure.
- Preorder updates.
- Arrival notifications.
- Delivery updates.
- Refunds.
- Support responses.

Use a verified domain before production.

Do not send real customer emails in development without approval.

---

# PART 15 — MOTION AND INTERACTION

## 15.1 Animation technologies

Use:

- Motion for UI animation.
- GSAP and ScrollTrigger for advanced scroll animation.
- Lenis for appropriate smooth-scrolling experiences.
- Embla Carousel for banners and carousels.

## 15.2 Required animations

Implement:

- Banner transitions.
- Scroll reveal.
- Staggered product cards.
- Product image hover.
- Image zoom.
- Animated cart drawer.
- Wishlist feedback.
- Bottom sheets.
- Dialog transitions.
- Page transitions where appropriate.
- Animated navigation.
- Text reveals.
- Parallax.
- Countdown animation.
- Skeleton loaders.
- Dashboard counters.
- Success animations.
- Notification indicators.

Every section should have a purposeful animation treatment.

Avoid unnecessary effects.

Respect reduced-motion settings.

Do not block important content behind animations.

Keep mobile scrolling responsive.

Clean up animation instances properly.

---

# PART 16 — PWA AND MOBILE APPLICATION EXPERIENCE

Build Buyyst as an installable PWA.

Implement:

- Web manifest.
- Application icons.
- Maskable icons.
- Theme colours.
- Standalone mode.
- Service worker.
- Offline fallback.
- Push notifications.
- Installation guidance.
- Safe-area support.
- Appropriate loading experience.

Cache public assets safely.

Never cache private checkout, account, payment or administrative responses in shared unsafe caches.

Do not represent offline purchases as successful before server verification.

The installed application must feel like a professional native shopping application.

---

# PART 17 — DATABASE ARCHITECTURE

Use Supabase PostgreSQL.

Create a normalised, scalable database with proper relationships, constraints, indexes, migrations and Row Level Security.

## 17.1 Identity

- profiles
- roles
- permissions
- role_permissions
- user_roles
- user_preferences
- user_addresses
- user_sessions

## 17.2 Products

- products
- product_variants
- product_images
- product_attributes
- categories
- product_categories
- collections
- collection_products

## 17.3 Suppliers

- suppliers
- supplier_products
- product_imports
- import_jobs

## 17.4 Inventory

- inventory
- inventory_movements
- inventory_reservations
- inventory_receipts
- inventory_allocations

## 17.5 Preorders

- preorder_allocations
- preorder_status_history
- preorder_date_history
- supplier_shipments
- supplier_shipment_items

## 17.6 Shopping

- carts
- cart_items
- wishlists
- wishlist_items
- recently_viewed

## 17.7 Commerce

- orders
- order_items
- order_status_history
- payments
- payment_events
- refunds
- shipments
- fulfilment_groups
- fulfilment_items
- pickup_locations
- delivery_schedules
- customer_contact_logs

## 17.8 Pricing

- currencies
- exchange_rates
- pricing_rules
- price_history

## 17.9 Marketing

- promotions
- coupons
- coupon_redemptions
- campaigns
- banners
- homepage_sections

## 17.10 Engagement

- reviews
- review_images
- notifications
- notification_preferences
- push_subscriptions
- support_tickets
- support_messages
- newsletter_subscribers

## 17.11 Platform

- analytics_events
- audit_logs
- feature_flags
- platform_settings
- system_events
- webhook_events

Refine the exact schema during architecture design.

Do not blindly create redundant tables.

Use UUIDs where appropriate, proper indexes and constraints.

Use transactional operations for inventory allocation, payments and order creation.

Preserve immutable order-item snapshots.

Maintain all database migrations in version control.

---

# PART 18 — SECURITY

Security must be built from V1.0.

Implement:

- Supabase RLS.
- Server-side authorisation.
- Role-based permissions.
- Input validation.
- Rate limiting.
- Secure authentication.
- Session protection.
- Secure environment variables.
- CSRF protection where applicable.
- XSS protection.
- SQL injection prevention.
- Secure file uploads.
- Paystack signature verification.
- Idempotent webhooks.
- Audit logging.
- Appropriate MFA.
- Safe account recovery.
- Permission testing.

Never expose:

- Supabase service-role key.
- Paystack secret key.
- Cloudinary secret.
- Resend API key.
- Supplier API credentials.
- Internal supplier costs.
- Sensitive financial records.

Never trust client-submitted prices, discounts, payment states or role assignments.

Customers must only access their own protected data.

Use separate administrative permissions for sensitive operations.

---

# PART 19 — PERFORMANCE AND SEO

## 19.1 Performance

Implement:

- Server Components.
- Efficient client components.
- Cloudinary optimisation.
- Responsive images.
- Lazy loading.
- Dynamic imports.
- Code splitting.
- Database indexing.
- Pagination.
- Background jobs.
- Optimised fonts.
- Appropriate caching.

Prioritise the first visible banner.

Avoid loading all animation libraries on every route.

Target:

- LCP ≤ 2.5 seconds.
- INP ≤ 200 milliseconds.
- CLS ≤ 0.1.

Measure real performance instead of claiming targets have been achieved without testing.

## 19.2 SEO

Implement:

- Dynamic metadata.
- Product metadata.
- Category metadata.
- Canonical URLs.
- Open Graph.
- Social sharing.
- Sitemap.
- Robots configuration.
- Product structured data.
- Breadcrumb structured data.
- Organisation structured data.

Do not index private account, checkout or admin pages.

## 19.3 Accessibility

Target WCAG 2.2 AA practices.

Include:

- Semantic HTML.
- Keyboard navigation.
- Visible focus.
- Screen-reader labels.
- Alternative text.
- Accessible forms.
- Colour contrast.
- Reduced motion.
- Accessible dialogs.
- Touch target sizes.

Test both themes.

---

# PART 20 — TESTING

Use Vitest and Playwright.

Test:

### Authentication

- Registration.
- Login.
- Logout.
- Verification.
- Password recovery.
- Role access.

### Products

- Product creation.
- Product editing.
- Variants.
- Availability.
- Preorders.
- Inventory.
- Product imports.

### Shopping

- Search.
- Filters.
- Cart.
- Wishlist.
- Cart persistence.
- Cart merging.
- Guest-to-customer transition.

### Payments

- Checkout.
- Paystack initialisation.
- Payment verification.
- Duplicate webhooks.
- Failed payments.
- Refund records.
- Order creation.

### Preorders

- Preorder purchase.
- Countdown.
- Arrival date changes.
- Partial arrivals.
- Inventory allocation.
- Availability notifications.
- Fulfilment.

### Administration

- Product management.
- Customer management.
- Banner management.
- Homepage management.
- Permissions.
- Audit logs.

### Experience

- Mobile navigation.
- Desktop navigation.
- Light theme.
- Dark theme.
- Sound settings.
- Notifications.
- PWA.
- Accessibility.

Run linting, type checks, automated tests and production builds after relevant tasks.

Do not claim tests passed when they were not executed.

---

# PART 21 — PROJECT STRUCTURE

Use a maintainable feature-oriented structure.

```text
buyyst/
├── app/
│   ├── (storefront)/
│   ├── (auth)/
│   ├── account/
│   ├── admin/
│   ├── super-admin/
│   └── api/
├── components/
│   ├── ui/
│   ├── brand/
│   ├── storefront/
│   ├── products/
│   ├── navigation/
│   ├── banners/
│   ├── checkout/
│   ├── animations/
│   └── dashboard/
├── features/
│   ├── authentication/
│   ├── catalogue/
│   ├── inventory/
│   ├── preorder/
│   ├── cart/
│   ├── orders/
│   ├── payments/
│   ├── suppliers/
│   ├── fulfilment/
│   ├── notifications/
│   └── analytics/
├── lib/
│   ├── supabase/
│   ├── cloudinary/
│   ├── paystack/
│   ├── resend/
│   ├── security/
│   └── utilities/
├── hooks/
├── stores/
├── types/
├── schemas/
├── config/
├── public/
│   ├── brand/
│   ├── icons/
│   └── sounds/
├── supabase/
│   └── migrations/
├── tests/
├── docs/
├── .env.example
├── README.md
└── CLAUDE.md
```

Adapt where technically justified.

Do not create unnecessary abstractions or empty folders.

---

# PART 22 — PERSISTENT TASK MANAGEMENT SYSTEM

## THIS SECTION IS EXTREMELY IMPORTANT.

You must manage the entire Buyyst project through a persistent task-management system.

Do not develop randomly.

Do not rely on conversation history alone to remember what has been completed.

The project must have a permanent, documented implementation ledger.

Claude Code must be able to continue development after a session ends, a context limit is reached or a new session begins.

## 22.1 Required project management files

Create these files:

```text
docs/
├── PROJECT_OVERVIEW.md
├── MASTER_SPECIFICATION.md
├── TASK_MASTER.md
├── TASK_BACKLOG.md
├── TASK_PROGRESS.md
├── IMPLEMENTATION_STATUS.md
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
├── DESIGN_SYSTEM.md
├── ROUTES.md
├── SECURITY.md
├── TESTING.md
├── DEPLOYMENT.md
├── DECISIONS.md
├── KNOWN_ISSUES.md
├── SESSION_LOG.md
└── RELEASE_NOTES.md
```

Also create and maintain:

`CLAUDE.md`

This must contain permanent project development instructions.

## 22.2 TASK_MASTER.md

This is the master task registry.

Break the entire platform into:

- Versions.
- Modules.
- Features.
- Subfeatures.
- Individual tasks.
- Acceptance criteria.
- Dependencies.
- Testing requirements.

Every requirement in this master prompt must be represented in the task registry.

Do not leave major requirements undocumented.

Each task must have a unique identifier.

Example:

```text
V1.0-GEN-001
V1.0-GEN-002
V1.1-UI-001
V1.2-CAT-001
V1.3-ADM-001
V1.4-SRC-001
V1.5-PAY-001
V1.6-FUL-001
V1.7-PRE-001
```

Use consistent IDs throughout the project.

## 22.3 TASK_PROGRESS.md

Maintain a live progress tracker.

Every task must have one of these statuses:

- NOT STARTED
- READY
- IN PROGRESS
- BLOCKED
- TESTING
- COMPLETED
- NEEDS REVISION

Example:

| Task | Description | Status | Tests | Dependencies |
|---|---|---|---|---|
| GEN-001 | Inspect brand assets | COMPLETED | Passed | None |
| GEN-002 | Design tokens | IN PROGRESS | Pending | GEN-001 |
| GEN-003 | Supabase setup | READY | Pending | GEN-002 |
| GEN-004 | Authentication | NOT STARTED | Pending | GEN-003 |

Only mark a task completed after implementation and verification.

Do not mark partially completed work as completed.

## 22.4 TASK_BACKLOG.md

Maintain all future tasks.

Each task must contain:

1. Task ID.
2. Title.
3. Description.
4. Scope.
5. Required files.
6. Dependencies.
7. Acceptance criteria.
8. Testing requirements.
9. Completion status.

Break large tasks into manageable pieces.

A task should be small enough to implement, inspect and test without attempting an entire application module in one operation.

## 22.5 TASK EXECUTION RULE

For every task:

1. Read the relevant project documentation.
2. Check task dependencies.
3. Inspect existing implementation.
4. Understand the expected behaviour.
5. Define the implementation approach.
6. Implement the task.
7. Run relevant tests.
8. Inspect the visual result where applicable.
9. Fix issues.
10. Update documentation.
11. Update the task status.
12. Record the result.

Do not skip acceptance criteria.

Do not mark tasks complete merely because code has been written.

## 22.6 AUTOMATIC TASK CONTINUATION

This is a mandatory requirement.

After completing a task, automatically proceed to the next READY task.

Do not stop after every task to ask me whether you should continue.

Continue through the backlog in dependency order.

Before starting a task, check that its dependencies are completed.

If a task is blocked by missing credentials or a business decision:

1. Mark it BLOCKED.
2. Explain the exact reason.
3. Identify what is required.
4. Continue with another independent READY task.
5. Return to the blocked task when its dependency becomes available.

Do not allow one blocked task to stop the entire project.

When a task requires external credentials, create the integration architecture and testable configuration where possible, but do not fabricate successful connections.

## 22.7 TASK PRIORITY

Use the following priorities:

- P0: Critical foundation and security.
- P1: Core business functionality.
- P2: Important experience improvements.
- P3: Enhancements and optional functionality.

Security, authentication, database integrity and financial correctness take priority over visual polish.

## 22.8 TASK ACCEPTANCE CRITERIA

Every task must have explicit acceptance criteria.

For example:

**Task: V1.2-CAT-001 — Product catalogue**

Acceptance criteria:

- Products load from Supabase.
- Product images load correctly.
- Product names and prices display correctly.
- Availability badges display correctly.
- Filters work.
- Sorting works.
- Pagination works.
- Loading states work.
- Empty states work.
- Error states work.
- Mobile layout works.
- Desktop layout works.
- TypeScript checks pass.
- Relevant automated tests pass.

Only then may the task be marked COMPLETED.

## 22.9 SESSION LOG

At the end of each development session, update `SESSION_LOG.md`.

Record:

- Date.
- Current version.
- Tasks completed.
- Files created.
- Files modified.
- Tests performed.
- Test results.
- Outstanding issues.
- Blocked tasks.
- Next READY task.
- Important technical decisions.

This must be sufficient to resume work without relying on previous conversation messages.

## 22.10 CONTINUATION AFTER CONTEXT LOSS

If a Claude Code session ends or a new session begins:

1. Read `CLAUDE.md`.
2. Read `PROJECT_OVERVIEW.md`.
3. Read `MASTER_SPECIFICATION.md`.
4. Read `TASK_MASTER.md`.
5. Read `TASK_PROGRESS.md`.
6. Read `SESSION_LOG.md`.
7. Inspect the actual codebase.
8. Verify the last recorded completed task.
9. Identify the next READY task.
10. Continue from that exact point.

Never restart the project because the conversation context has changed.

Never overwrite completed work unnecessarily.

Never assume that a previously recorded task is still correct without checking the actual implementation.

The codebase is the source of truth for implementation status.

The task registry is the source of truth for planned work.

## 22.11 NO FALSE COMPLETION

Never:

- Mark an untested feature complete.
- Claim an integration works without verifying it.
- Replace a real feature with a static mockup.
- Leave critical functionality as TODO.
- Hide errors to make tests appear successful.
- Create non-functional buttons.
- Skip documented requirements.
- Mark an entire version complete when only its frontend exists.

A feature is complete only when its frontend, backend, database integration, permissions, error handling and relevant tests meet its acceptance criteria.

## 22.12 CONTINUOUS DEVELOPMENT

The goal is to make measurable progress in every development session.

If enough context and time are available, complete multiple READY tasks.

Do not stop unnecessarily after a single task.

Before ending a session, always leave the project in a documented, resumable state.

---

# PART 23 — DEVELOPMENT ROADMAP

Build the platform through these versions.

## V1.0 — GENESIS

Foundation and architecture.

- Asset inspection.
- UI research.
- Brand analysis.
- Design system.
- Project structure.
- Next.js configuration.
- TypeScript.
- Tailwind.
- shadcn/ui.
- Motion setup.
- Supabase configuration.
- Database migrations.
- Authentication foundation.
- Role and permission system.
- Light and dark themes.
- Storefront route foundation.
- Admin route foundation.
- Super Admin route foundation.
- Security foundation.
- Documentation.
- Task registry.

## V1.1 — SHOWCASE

Complete storefront visual experience.

- Navigation.
- Mobile header.
- Desktop header.
- Bottom navigation.
- Promotional banner carousel.
- Category navigation.
- Flash deals.
- Trending products.
- Bento sections.
- New arrivals.
- Featured collections.
- Recommended products.
- Recently viewed.
- Footer.
- Responsive design.
- Motion system.
- Homepage content management foundation.

## V1.2 — CATALOGUE

- Product data.
- Product variants.
- Product images.
- Product detail pages.
- Categories.
- Subcategories.
- Search.
- Filters.
- Sorting.
- Collections.
- Wishlist.
- Recently viewed.
- Reviews.

## V1.3 — COMMAND

Administrative management.

- Admin overview.
- Product management.
- Category management.
- Inventory.
- Customer management.
- Staff management.
- Permissions.
- Banner management.
- Homepage manager.
- Media library.
- Promotion management.
- Audit logs.

## V1.4 — SOURCE

Supplier management.

- Supplier architecture.
- Manual imports.
- CSV imports.
- Authorised integrations.
- Duplicate detection.
- Import review.
- Supplier management.
- Pricing engine.
- Exchange rates.
- Cost calculations.
- Product availability configuration.

## V1.5 — COMMERCE

- Registration.
- Mandatory customer authentication.
- Customer details.
- Phone information.
- Cart.
- Cart persistence.
- Mixed cart.
- Checkout.
- Delivery information.
- Pickup selection.
- Currency handling.
- Paystack test integration.
- Payment verification.
- Order creation.
- Transaction records.

## V1.6 — FULFIL

- Readily available inventory.
- Preorder configuration.
- Order processing.
- Delivery management.
- Pickup management.
- Supplier shipment management.
- Stock reservations.
- Inventory allocations.
- Fulfilment groups.
- Customer tracking.
- Contact management.
- Partial fulfilment.
- Cancellation and refund workflows.

## V1.7 — PREORDER

- Customer preorder dashboard.
- Preorder timeline.
- Estimated arrival countdown.
- Arrival date changes.
- Supplier progress updates.
- Inventory receipt.
- Preorder allocation.
- Product availability notifications.
- Delayed preorder handling.
- Admin preorder management.
- Fulfilment queue.
- Contact attempts.
- Customer delivery coordination.

## V1.8 — PULSE

- Real-time user presence.
- Live monitoring.
- In-app notifications.
- Sound notifications.
- Resend emails.
- Push notifications.
- Analytics.
- Admin alerts.
- Super Admin monitoring.
- System health.

## V1.9 — GROWTH

- Campaign management.
- Flash sales.
- Coupons.
- Promotions.
- Product recommendations.
- Trending algorithms.
- Price-drop notifications.
- Back-in-stock alerts.
- Customer retention features.
- Campaign analytics.

## V2.0 — MOBILE

- PWA.
- Installation.
- Service worker.
- Offline fallback.
- Push support.
- Mobile performance.
- Native-like navigation.
- Responsive refinement.
- Cross-device testing.

## V2.1 — LAUNCH

- Security audit.
- Payment audit.
- Database integrity checks.
- RLS testing.
- Performance testing.
- Accessibility.
- SEO.
- Production environment.
- Backup strategy.
- Deployment readiness.
- Business approval.
- Launch checklist.

The version names are milestones, not reasons to ignore dependencies. If a prerequisite requires an earlier implementation task, complete it before the dependent task.

---

# PART 24 — DOCUMENTATION REQUIREMENTS

Maintain:

- `README.md`
- `CLAUDE.md`
- `docs/PROJECT_OVERVIEW.md`
- `docs/MASTER_SPECIFICATION.md`
- `docs/TASK_MASTER.md`
- `docs/TASK_BACKLOG.md`
- `docs/TASK_PROGRESS.md`
- `docs/IMPLEMENTATION_STATUS.md`
- `docs/ARCHITECTURE.md`
- `docs/DATABASE_SCHEMA.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/ROUTES.md`
- `docs/SECURITY.md`
- `docs/TESTING.md`
- `docs/DEPLOYMENT.md`
- `docs/DECISIONS.md`
- `docs/KNOWN_ISSUES.md`
- `docs/SESSION_LOG.md`
- `docs/RELEASE_NOTES.md`

Keep these documents updated as the application evolves.

Do not allow documentation to become disconnected from actual implementation.

---

# PART 25 — DEPLOYMENT

Prepare for Vercel deployment.

Create:

- `.env.example`
- Development configuration.
- Preview configuration.
- Production configuration.
- Supabase setup documentation.
- Cloudinary setup documentation.
- Paystack setup documentation.
- Resend setup documentation.
- Webhook documentation.
- Domain configuration instructions.
- Database migration instructions.
- Backup and recovery procedures.

Do not commit real secrets.

Do not activate live Paystack payments without approval.

Do not send live emails without approval.

Do not run destructive production migrations without explicit approval.

Do not deploy an unfinished or insecure application.

---

# PART 26 — NON-NEGOTIABLE REQUIREMENTS

1. Use the actual supplied Buyyst logo and brand palette.
2. Inspect the UI inspiration before designing.
3. Build mobile-first.
4. Do not create an oversized traditional hero section.
5. Use dynamic promotional banners.
6. Give every homepage section a unique composition.
7. Use real, authorised product images.
8. Use GHS as the default currency.
9. Support configurable currencies.
10. Support light and dark themes.
11. Implement sound preferences.
12. Implement real notification infrastructure.
13. Browsing must not require registration.
14. Adding to cart must not require registration.
15. Purchasing must require registration.
16. Require an active customer phone number.
17. Support delivery and pickup.
18. Support readily available products.
19. Support preorders.
20. Support mixed carts.
21. Implement a complete preorder dashboard.
22. Allow administrators to control arrival dates.
23. Update customers when products become available.
24. Support partial inventory arrivals.
25. Implement genuine stock allocation.
26. Build Admin and Super Admin dashboards.
27. Implement genuine live user monitoring.
28. Enforce permissions on the server.
29. Use Supabase RLS.
30. Integrate Paystack securely.
31. Implement supplier imports where authorised.
32. Store product information in the database.
33. Implement transactional order management.
34. Keep historical order information intact.
35. Do not fabricate prices, products, reviews or analytics.
36. Do not leave buttons non-functional.
37. Do not expose private keys.
38. Test every major feature.
39. Maintain the task registry.
40. Automatically continue with READY tasks.
41. Resume from documented progress.
42. Never restart completed work unnecessarily.
43. Keep documentation current.
44. Do not mark untested functionality complete.
45. Prioritise quality, security and maintainability.

---

# PART 27 — INITIAL EXECUTION INSTRUCTIONS

Your first assignment is NOT to build the homepage immediately.

Start by performing a complete project assessment.

### Step 1: Inspect

Inspect the entire folder, including brand assets, UI references, existing source code, configuration files and documentation.

### Step 2: Analyse

Produce:

- Brand identity analysis.
- Exact colour palette.
- Logo variation analysis.
- Typography recommendations.
- UI reference analysis.
- Technical architecture.
- Database design.
- Route map.
- User role architecture.
- Security architecture.
- Supplier integration considerations.
- Preorder and fulfilment architecture.
- Development roadmap.

### Step 3: Create the project management system

Create all required documentation files.

Create the task registry.

Break the entire specification into manageable tasks.

Every requirement must be mapped to at least one task.

Create task dependencies.

Define acceptance criteria.

Identify blocked tasks.

### Step 4: Establish the foundation

Begin V1.0 Genesis.

Implement the project structure, design tokens, themes, Supabase configuration, database foundations, authentication and permission foundations.

### Step 5: Verify

Run relevant tests.

Check visual implementation.

Check TypeScript.

Check linting.

Check database configuration.

Document all issues.

### Step 6: Continue automatically

Once a task passes its acceptance criteria:

- Mark it completed.
- Update the progress ledger.
- Update the session log.
- Select the next READY task.
- Continue implementation.

Do not stop after creating documentation.

Do not stop after creating the project structure.

Do not stop after completing the first page.

Continue development through the task backlog until you encounter a genuine blocker, require a business decision or reach a practical session limit.

If you reach a session limit, save the exact continuation point.

---

# PART 28 — FINAL QUALITY STANDARD

Buyyst must become a serious, professionally engineered shopping platform.

The storefront should combine the product variety of major international marketplaces with the visual quality and simplicity of premium modern shopping applications.

The customer should be able to:

- Discover products.
- Browse categories.
- Search.
- Compare products.
- Add products to a cart.
- Register.
- Submit contact information.
- Choose delivery or pickup.
- Pay securely.
- Track orders.
- Monitor preorders.
- Receive arrival notifications.
- Arrange fulfilment.
- Manage their account.

Administrators must be able to operate the entire business without editing source code.

Super Administrators must have comprehensive platform control.

The platform must be reliable, secure, responsive, accessible, documented and maintainable.

**Do not build something that merely looks finished. Build something that actually works.**

---

# FINAL COMMAND

Begin with the complete project inspection.

Create the documentation and persistent task management system.

Generate the detailed task backlog.

Start V1.0 Genesis.

Execute tasks in dependency order.

Test and verify every task.

Automatically continue to the next READY task without waiting for me after every completion.

If a task is blocked, document the blocker and continue with independent tasks.

If the session ends, preserve the exact progress and resume from the next incomplete task.

**PROJECT: BUYYST**

**MISSION: BUILD A COMPLETE, PREMIUM, PRODUCTION-READY E-COMMERCE PLATFORM.**

**QUALITY OVER SPEED. FUNCTIONALITY OVER APPEARANCE ALONE. NO UNFINISHED SHORTCUTS.**
