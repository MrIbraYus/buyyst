# BUYYST — MASTER DEVELOPMENT PROMPT

## 1. Project objective

Act as a senior full-stack developer, software architect, UI/UX designer, motion designer and security-conscious engineer.

Build **Buyyst**, a complete, production-ready, mobile-first e-commerce web application that allows customers to purchase available products and pre-order products across Ghana.

Buyyst is a single-business e-commerce platform, not a multi-vendor marketplace.

The platform must support:

- Guest product browsing and shopping carts.
- Registered customer purchases.
- Available Now and Pre-order products.
- Nationwide delivery and pickup.
- Online payments.
- Customer dashboards and notifications.
- Product and order management.
- Dynamic promotional banners.
- Automated FAQ support and live administrator chat.
- Super Admin-controlled user roles.
- Administrative audit logs.

The application must be suitable for real customers, real payments and daily business operations.

Do not build a prototype, generic template or partially functional application.

## 2. Project assets and design references

Before writing any code, thoroughly inspect the provided project folder, including existing source code, if available.

The folder contains the Buyyst brand assets, colour palette, logos, UI inspiration, images and other design references.

Your responsibilities are to:

- Identify and understand all available brand resources.
- Study the provided UI references.
- Research modern e-commerce websites and shopping experiences.
- Extract the strongest design principles from the references.
- Use the official Buyyst brand colours and logos.
- Establish a consistent visual identity.
- Create a reusable design system.
- Preserve useful existing functionality.
- Identify and remove obsolete or unnecessary code.

Take inspiration from the provided references without directly copying another website.

Do not replace the established brand identity with an unrelated design direction.

## 3. Technology stack

Use the following technology stack:

| Technology | Purpose |
|---|---|
| Next.js App Router | Application framework, routing, SEO and performance |
| TypeScript | Type safety and maintainability |
| Tailwind CSS | Custom styling and responsive layouts |
| shadcn/ui | Accessible and customisable UI components |
| Motion (Framer Motion) | Component animations and micro-interactions |
| GSAP + ScrollTrigger | Advanced scroll and section animations |
| Lenis | Smooth scrolling |
| Lucide React | Consistent interface icons |
| Supabase | PostgreSQL database, authentication and real-time features |
| Cloudinary | Product, category and banner image management |
| Paystack | Ghanaian Mobile Money and card payments |
| React Hook Form | Form management |
| Zod | Client-side and server-side validation |
| Resend | Transactional emails |
| Vercel | Hosting and deployment |

Use stable, compatible versions of all dependencies.

Do not introduce additional external services, frameworks or dependencies unless they solve an essential requirement that the existing stack cannot handle.

## 4. UI/UX design and animation

### Visual direction

Build a premium, modern and visually engaging shopping experience.

The application must be mobile-first, with carefully designed tablet and desktop layouts.

The mobile experience should feel like a native shopping application rather than a desktop website compressed into a smaller screen.

Implement:

- Premium typography and strong visual hierarchy.
- Consistent spacing and responsive layouts.
- Professionally designed product cards.
- Custom product category icons.
- High-quality product photography.
- Accessible colours and interactive elements.
- Responsive dialogs and bottom sheets.
- Skeleton loaders.
- Meaningful empty and error states.
- Toast notifications.
- Native-style mobile bottom navigation.
- Customised shadcn/ui components.
- Consistent form and button designs.

Every homepage section must have its own visual character, composition and animation behaviour while maintaining overall brand consistency.

Avoid repetitive section layouts, excessive decoration, generic gradients and default component styling.

### Motion design

Implement purposeful animations throughout the application:

- Hero banner transitions.
- Text reveals and staggered text animations.
- Scroll-triggered section entrances.
- Product card entrance animations.
- Product image hover effects.
- Category icon interactions.
- Add-to-cart feedback.
- Cart quantity transitions.
- Wishlist interactions.
- Button micro-interactions.
- Navigation and page transitions.
- Modal and bottom-sheet animations.
- Checkout progress animations.
- Order confirmation animations.
- Notification transitions.

Use Motion for component-level animations and GSAP with ScrollTrigger for advanced section animations.

Use Lenis for smooth scrolling where appropriate.

Do not allow multiple animation libraries to control the same element simultaneously.

Animations must not interfere with shopping, accessibility or performance. Respect reduced-motion preferences and optimise for lower-end mobile devices.

## 5. User roles and access control

Implement three roles using a centralised role-based access control system.

### Customer

The default role assigned to every newly registered account.

Customers can browse products, manage carts, make purchases, manage their profiles, view their orders, receive notifications and contact support.

### Admin

A staff role assigned exclusively by a Super Admin.

Admins can manage products, categories, inventory, orders, pre-orders, banners, customer support and authorised operational settings.

Admins cannot assign roles, promote themselves, modify privileged accounts or access restricted Super Admin features.

### Super Admin

The highest administrative role.

Super Admins inherit all Admin permissions and have exclusive access to user management, role assignments, account suspension and audit logs.

### Permission matrix

| Permission | Customer | Admin | Super Admin |
|---|---|---|---|
| Browse and purchase products | Yes | Yes | Yes |
| Manage own profile and orders | Yes | Yes | Yes |
| Manage products and categories | No | Yes | Yes |
| Manage inventory | No | Yes | Yes |
| View all customer orders | No | Yes | Yes |
| Manage pre-orders | No | Yes | Yes |
| Manage promotional banners | No | Yes | Yes |
| Respond to support messages | No | Yes | Yes |
| Manage operational settings | No | Yes | Yes |
| View all registered users | No | No | Yes |
| Assign and revoke roles | No | No | Yes |
| Suspend and reactivate accounts | No | No | Yes |
| View administrative audit logs | No | No | Yes |

Use a single source of truth for role definitions and permissions.

Enforce permissions on the server and database, not only through conditional interface rendering.

## 6. Authentication and account management

Use Supabase Authentication.

Implement:

- Customer registration.
- Login.
- Email verification.
- Forgotten password.
- Password reset.
- Secure session management.
- Logout.

All public registrations must automatically receive the Customer role.

Do not provide a role selection field during registration.

There must be no public Admin or Super Admin registration page.

Guests can browse products and manage their shopping carts, but must register or log in before completing a purchase.

After authentication, return the customer to their intended checkout or previous page.

### Initial Super Admin setup

Provide a secure, documented bootstrap process for assigning the first Super Admin account.

The first Super Admin must be created through a trusted server-side setup process.

Never expose a public endpoint that allows users to create privileged accounts.

Subsequent role assignments must be performed through the Super Admin dashboard.

## 7. Storefront and homepage

### Header and navigation

Include the Buyyst logo, product search, category navigation, account access, wishlist and shopping cart with item count.

Implement a mobile navigation experience with a bottom navigation bar containing Home, Shop, Cart and Account.

### Dynamic hero banner

The homepage hero must display promotional banner images designed and uploaded by the Buyyst team.

Do not hardcode promotional banners or create permanent promotional text overlays that interfere with uploaded designs.

The banner carousel must support:

- Automatic transitions approximately every five seconds.
- Smooth image transitions.
- Mobile swipe gestures.
- Navigation indicators.
- Previous and next controls.
- Separate desktop and mobile banner images.
- Optional destination links.
- Pause during interaction.
- Scheduled banner visibility.

Only active banners within their configured visibility period should appear.

### Product categories

Display attractive, clickable product category icons or images.

Each category should have a name, custom image or icon and an optional product count.

Use animated interactions and responsive category layouts.

### Homepage sections

Design the homepage around:

- Hero banners.
- Product categories.
- Available Now products.
- Pre-order products.
- Featured products.
- New arrivals.
- Special offers, when applicable.
- Why Shop with Buyyst?
- Nationwide delivery information.
- Customer support and frequently asked questions.
- Footer.

Use varied layouts instead of repeating identical product grids.

## 8. Product catalogue and discovery

### Product availability types

Buyyst supports two primary product types.

**Available Now**

Products physically in stock and available for immediate order processing.

Display the Available Now badge, current price, stock availability and applicable variations.

**Pre-order**

Products that customers can purchase before they become physically available.

The standard estimated readiness period is 5–14 days.

Display the Pre-order badge, estimated availability period and expected readiness date or date range when provided.

Clearly explain that the estimated readiness period is not necessarily the final delivery period.

Support an Out of Stock state for products that cannot currently be purchased.

### Product data

Each product must support:

- Product name and slug.
- Short and full descriptions.
- Category.
- Multiple product images.
- Regular and optional discounted prices.
- SKU.
- Product variations, where applicable.
- Stock quantity.
- Availability type.
- Estimated pre-order readiness.
- Featured status.
- Published, draft or archived status.
- Creation and modification timestamps.

### Shop experience

Implement product search, category browsing, availability filters, price filters, sorting, search suggestions and pagination.

Product details pages must include an interactive image gallery, image zoom, descriptions, prices, availability, variation selection, quantity controls, Add to Cart, Buy Now, wishlist, delivery information, related products and product sharing.

All catalogue data must come from the database.

## 9. Shopping cart and wishlist

Allow guests and authenticated users to add products to their carts.

Support:

- Adding and removing products.
- Updating quantities.
- Selected product variations.
- Availability badges.
- Estimated pre-order readiness.
- Subtotal calculations.
- Applicable delivery charges.
- Persistent guest carts.
- Cart merging after authentication.
- Mixed carts containing available and pre-order products.

Implement a persistent wishlist for registered customers.

Validate prices, quantities, variations and product availability on the server before initiating payment.

Prevent inventory overselling and purchases of unavailable products.

## 10. Customer profile and delivery information

Customers must be able to manage:

- Full name.
- Email address.
- Active primary phone number.
- WhatsApp number.
- Optional alternative phone number.
- Saved delivery addresses.
- Preferred pickup location.

Delivery addresses must support:

- Recipient name.
- Region.
- City or town.
- Street or delivery address.
- GhanaPost GPS digital address, where available.
- Nearby landmark.
- Additional delivery instructions.

Customers must be able to create, edit, delete and select saved addresses.

An active phone number is mandatory before completing checkout because Buyyst staff will contact customers to arrange fulfilment.

## 11. Checkout and payment

Create a fully branded Buyyst checkout experience.

The checkout flow must follow this sequence:

1. Review shopping cart.
2. Authenticate if necessary.
3. Confirm customer contact information.
4. Select delivery or pickup.
5. Confirm the required location information.
6. Review order summary and charges.
7. Complete payment.
8. Display order confirmation.

### Paystack integration

Support Ghanaian Mobile Money and card payments through Paystack.

Implement:

- Server-side payment initialisation.
- Server-calculated transaction amounts.
- Unique transaction references.
- Secure payment verification.
- Webhook signature validation.
- Idempotent payment processing.
- Transaction status tracking.
- Failed and abandoned payment handling.
- Payment retry functionality.
- Protection against duplicate orders.
- Safe inventory reservations and release of expired reservations.

Never mark an order as paid solely because a frontend callback reports success.

Verify the payment reference, amount, currency and transaction status before confirming payment.

Never collect or store raw card details or Mobile Money PINs.

Maintain Buyyst branding while complying with Paystack's supported payment flows.

## 12. Delivery and pickup

Buyyst provides nationwide delivery across Ghana.

Customers must select one of the following fulfilment methods during checkout.

### Nationwide delivery

Customers select or provide a delivery address.

Delivery fees and estimated delivery periods must be configurable.

When an order is ready, Buyyst staff will contact the customer's active phone number to arrange delivery.

Delivery will be handled by Buyyst staff or delivery arrangements made by the business.

Do not build a separate driver application or automated courier marketplace.

If delivery charges cannot be determined during checkout, clearly disclose the arrangement before payment.

### Pickup

Customers select an active pickup location.

Display its name, address, opening hours, contact number and pickup instructions.

When the product is ready, Buyyst staff will contact the customer to arrange collection.

Pickup locations must be configurable through the administration dashboard.

Do not invent pickup addresses, operating hours, delivery fees or delivery periods.

## 13. Orders, inventory and pre-orders

### Order structure

Generate a unique, human-readable reference for every order.

Store historical snapshots of purchased products, variations, prices, quantities and customer fulfilment information.

Maintain separate payment and fulfilment statuses.

**Payment statuses:**

- Pending.
- Paid.
- Failed.
- Refunded.
- Partially refunded.

**Fulfilment statuses:**

- Order received.
- Processing.
- Awaiting product availability.
- Product available.
- Ready for pickup.
- Ready for delivery.
- Out for delivery.
- Completed.
- Cancelled.

Track fulfilment at individual order-item level to support mixed carts and partially ready orders.

Maintain timestamped order status histories.

### Pre-order workflow

When an administrator receives a pre-ordered product:

1. Identify outstanding paid pre-orders for that product.
2. Record the received inventory.
3. Allocate stock to eligible outstanding orders.
4. Update the affected order-item statuses.
5. Trigger the appropriate customer notification.
6. Allow staff to contact customers and arrange delivery or pickup.
7. Record the administrative action in the audit log.

Do not mark all outstanding pre-orders as ready when received stock is insufficient.

Administrators must be able to update estimated availability dates and inform affected customers about changes.

Existing paid pre-orders must remain traceable even when a product is archived or its catalogue availability changes.

## 14. Customer dashboard

Create a complete, responsive customer dashboard with the following pages:

| Page | Functionality |
|---|---|
| Overview | Active orders, pending pre-orders, recent notifications and quick actions |
| My Orders | Complete purchase history with search and status filters |
| Order Details | Purchased products, payment details, fulfilment information and status timeline |
| My Pre-orders | Pending products, estimated readiness and availability updates |
| Notifications | Read and unread notifications |
| Wishlist | Saved products |
| Saved Addresses | Manage delivery addresses |
| Profile Settings | Manage personal information and contact numbers |
| Support | Access support conversations |

Customers must only be able to access their own private information.

Order details must clearly communicate whether an item is available, awaiting availability, ready for pickup or ready for delivery.

## 15. Notification and email system

Use Supabase for in-app notifications and Resend for transactional emails.

Generate notifications for:

- Successful order placement.
- Confirmed payments.
- Changes to estimated pre-order availability.
- Pre-ordered products becoming available.
- Products ready for pickup or delivery.
- Orders out for delivery.
- Completed or cancelled orders.
- Administrator support replies.

Notifications must include timestamps, read and unread states, unread counts, mark-as-read controls and links to relevant records.

Important order and availability updates should also trigger transactional emails.

Prevent duplicate notifications and emails when the same payment webhook or status update is processed multiple times.

Email failures must not invalidate successfully completed payments or order updates.

## 16. Customer support

Add a floating support button throughout the storefront and customer dashboard.

The button must open a professionally designed support panel with three options:

- Get instant answers.
- Chat with Buyyst.
- Contact via WhatsApp.

### Automated FAQ support

Implement a database-driven support system that provides instant answers to common questions.

Cover product availability, pre-orders, payments, delivery, pickup, order tracking, returns, refunds, accounts and contact information.

Support searchable questions, grouped topics and guided responses.

Do not introduce a paid AI service.

When the system cannot answer a question, direct the customer to live administrator chat or WhatsApp.

### Live administrator chat

Use Supabase real-time functionality for communication between registered customers and administrators.

Support conversation history, real-time messages, unread indicators, conversation statuses, timestamps, administrator replies and offline message submission.

Guests may access FAQs and WhatsApp support without registering.

Only display administrator online status when it is based on actual availability information.

Customers must only have access to their own support conversations.

## 17. Administration dashboard

Build one shared administration application with role-based navigation and protected routes.

Use `/admin` as the main administration area.

Both Admins and Super Admins must use the same product, order, inventory, banner and support management modules.

Do not duplicate administrative pages or create separate implementations of the same business logic.

All administrative tables must support relevant search, sorting, filters, pagination, loading states, empty states and error handling.

### Dashboard overview

Display real database statistics, including:

- Total products.
- Available products.
- Pre-order products.
- Low-stock and out-of-stock products.
- Total orders.
- Paid orders.
- Outstanding pre-orders.
- Orders ready for pickup or delivery.
- Completed orders.
- Sales revenue.
- Unread support conversations.
- Recent orders.

Revenue must be calculated from verified payment records, accounting for refunds where applicable.

Do not use fake statistics or decorative charts disconnected from real data.

### Product management

Provide complete product management functionality:

- View all products.
- Create and edit products.
- Archive or safely delete products.
- Upload and reorder product images.
- Manage descriptions, prices and discounts.
- Manage product variations.
- Manage stock quantities.
- Change availability types.
- Update pre-order estimates.
- Manage featured products.
- Publish or unpublish products.
- Perform authorised bulk actions.

Products associated with historical orders must be archived rather than destructively deleted.

### Category management

Allow administrators to create, edit, reorder, activate, deactivate and safely archive categories.

Support category icon and image uploads.

Prevent category deletion from breaking existing product relationships.

### Order management

Allow administrators to view and manage all customer orders.

Each order details page must display:

- Customer name.
- Email address.
- Active phone and WhatsApp numbers.
- Alternative phone number.
- Purchased products.
- Product variations and quantities.
- Prices and total amount.
- Payment status and transaction reference.
- Delivery or pickup method.
- Delivery address or pickup location.
- Estimated product availability.
- Order status history.
- Internal administrative notes.

Provide filters for payment status, fulfilment status, availability type, fulfilment method and order date.

Administrators must be able to update fulfilment statuses, contact customers directly through phone or WhatsApp and export authorised order records to CSV.

### Pre-order management

Provide a dedicated management page for outstanding pre-orders.

Administrators must be able to see customers waiting for each product, outstanding quantities, estimated readiness dates and allocated inventory.

Provide controls for updating estimates, allocating stock, marking individual order items as ready and arranging fulfilment.

Use the central pre-order workflow defined in Section 13.

### Inventory management

Provide an inventory overview showing current stock, reserved stock, available stock and outstanding pre-order demand.

Maintain inventory movement history.

Allow authorised stock adjustments with recorded reasons.

Prevent negative inventory and conflicting stock updates.

### Hero banner management

Allow administrators to:

- Upload desktop and mobile banner images.
- Preview banners.
- Replace images.
- Edit banner information.
- Set destination links.
- Reorder banners.
- Schedule visibility.
- Activate or deactivate banners.
- Delete banners safely.

Use Cloudinary for image storage and optimisation.

Changes must automatically reflect on the storefront.

### Support inbox and FAQs

Allow administrators to view customer conversations, respond to messages, manage unread conversations, resolve or reopen support requests and search conversation history.

Provide complete FAQ management, including creating, editing, categorising, publishing and removing questions.

### Store settings

Allow authorised administrators to configure:

- Pickup locations and opening hours.
- Delivery coverage.
- Delivery fees and estimated periods.
- Delivery and pickup instructions.
- Customer-facing contact information.
- Operational store settings.

Store settings must be database-driven.

## 18. Super Admin — user and role management

The Super Admin must inherit every standard administrative permission.

Add Super Admin-exclusive navigation for Users, Role Management and Audit Logs within the shared administration application.

### All users

Provide a complete registered-user management page.

Display:

- Full name.
- Email address.
- Phone number.
- Current role.
- Account status.
- Registration date.
- Last sign-in information, when available.
- Total orders.
- Relevant account activity.

Include search, role filters, account-status filters, sorting and server-side pagination.

The Super Admin must be able to open an individual user profile and view the user's account details and purchase history.

### Assign and change user roles

The Super Admin must be able to select an existing registered user and assign one of the following roles:

- Customer.
- Admin.
- Super Admin.

The role assignment process must work as follows:

1. A person registers normally through the Buyyst storefront.
2. Their account automatically receives the Customer role.
3. The Super Admin opens the Users page.
4. The Super Admin searches for the registered user.
5. The Super Admin opens the user's profile.
6. The Super Admin selects Change Role.
7. The Super Admin selects the required role.
8. The system displays the permissions associated with the selected role.
9. The Super Admin confirms the change.
10. The server validates the acting Super Admin's authority.
11. The database updates the user's role.
12. The system refreshes or invalidates affected authorisation sessions.
13. The action is recorded in the audit log.
14. The user's navigation and access reflect their new permissions.

Users must not need to create a separate account when promoted to Admin or Super Admin.

A promoted user must retain their existing profile, purchase history and customer information.

### Role revocation

The Super Admin must be able to demote an Admin or another Super Admin to a lower role.

When administrative permissions are revoked, the affected user must immediately lose access to restricted operations.

Do not rely solely on expired or stale authentication tokens to enforce role changes.

### Account management

Allow the Super Admin to suspend and reactivate user accounts.

Suspended accounts must be prevented from performing protected operations.

Preserve their existing order history and relevant business records.

### Privileged account safeguards

Implement the following safeguards:

- Only Super Admins can assign or revoke roles.
- Admins cannot promote themselves or other users.
- Customers cannot modify their own roles.
- Role changes must be performed through secure server-side operations.
- User-editable authentication metadata must never determine privileged access.
- Require recent authentication or additional verification for high-risk privilege changes.
- Require confirmation before granting Super Admin access.
- Prevent removal, suspension or demotion of the last active Super Admin.
- Prevent concurrent role changes from bypassing the last-Super-Admin safeguard.
- Record every successful role change in the audit log.

Use one authoritative database-backed role system.

Do not implement multiple conflicting role tables, duplicated permission systems or hardcoded administrator email lists.

## 19. Administrative audit logs

Create a secure, append-only audit logging system.

Audit records must contain:

- Acting user's ID and name.
- Acting user's role at the time of the action.
- Action performed.
- Affected resource type and ID.
- Previous values, where appropriate.
- Updated values, where appropriate.
- Date and time.
- Relevant non-sensitive action metadata.

Record significant administrative operations, including product changes, stock adjustments, price changes, order updates, pre-order allocations, banner changes, category changes, role assignments, account suspensions and store settings changes.

Audit logs must be generated server-side and protected against unauthorised modification or deletion.

Provide Super Admin-only access with search, action filters, administrator filters, date-range filters, pagination and individual log details.

Never record passwords, payment secrets, authentication tokens or unnecessary sensitive customer information.

## 20. Required public information pages

In addition to the shopping and authentication pages, provide:

- About Buyyst.
- Contact.
- Frequently Asked Questions.
- Delivery and Pickup Policy.
- Pre-order Policy.
- Returns and Refund Policy.
- Privacy Policy.
- Terms and Conditions.

Use confirmed business information.

Do not invent legal policies, refund guarantees, cancellation rules or delivery commitments.

Unconfirmed policies must be identified as requiring business approval before production launch.

## 21. Business information

Use the following confirmed information:

| Field | Value |
|---|---|
| Business name | Buyyst |
| Country | Ghana |
| Currency | Ghana Cedi (GHS / GH₵) |
| Phone | +233 24 083 2129 |
| WhatsApp | +233 24 083 2129 |
| WhatsApp link | https://wa.me/233240832129 |
| Delivery coverage | Nationwide across Ghana |
| Pre-order readiness | Estimated 5–14 days |
| Timezone | Africa/Accra |

The supplied email value is `info.buyyst.com`, which requires confirmation because it is not a valid email address format.

The following information must be configurable and confirmed before launch:

- Official business email.
- Pickup addresses.
- Pickup opening hours.
- Delivery fees.
- Estimated delivery periods.
- Return and refund rules.
- Pre-order cancellation rules.

Do not hardcode unconfirmed business information.

## 22. Database architecture

Use Supabase PostgreSQL with a relational database structure.

Suggested core tables:

| Table | Responsibility |
|---|---|
| profiles | User profile information |
| user_roles | Authoritative user role assignments |
| categories | Product categories |
| products | Product catalogue |
| product_images | Product image references |
| product_variants | Product variations |
| inventory_movements | Stock movement history |
| inventory_reservations | Temporary checkout stock reservations |
| carts | Shopping carts |
| cart_items | Cart contents |
| wishlists | Saved products |
| addresses | Customer delivery addresses |
| pickup_locations | Configurable pickup locations |
| delivery_zones | Delivery areas and pricing |
| orders | Order records |
| order_items | Purchased product snapshots |
| order_status_history | Fulfilment status history |
| payments | Payment transactions |
| banners | Promotional banner records |
| notifications | Customer notifications |
| support_conversations | Customer support conversations |
| support_messages | Support messages |
| faqs | Automated support content |
| audit_logs | Administrative activity records |
| store_settings | Operational configuration |

Treat this as a proposed schema, not a requirement to create unnecessary tables.

Review any existing database structure before introducing migrations.

Use foreign keys, indexes, unique constraints, appropriate data types, database transactions, timestamps and Row Level Security.

Store monetary values using integer minor units or another precise monetary representation.

Maintain version-controlled migrations and generated TypeScript database types.

## 23. Security and data protection

Implement production-grade security across the application.

Requirements:

- Supabase Row Level Security.
- Server-side authentication and authorisation.
- Protected administrative routes.
- Centralised permission checks.
- Secure session management.
- Zod validation for sensitive operations.
- Signed Cloudinary uploads.
- File type and upload-size validation.
- Rate limiting for sensitive endpoints.
- Protection against unauthorised record access.
- Safe database transactions.
- Secure environment variable management.
- Protection against malicious input.
- Appropriate real-time subscription permissions.

Never expose Supabase service-role keys, Paystack secret keys, Cloudinary API secrets or Resend API keys to the browser.

Validate administrative permissions against the authoritative role system for every sensitive operation.

Hiding buttons or navigation links does not constitute security.

Do not expose private customer information through public database queries, API responses or real-time subscriptions.

## 24. SEO, accessibility and performance

Implement:

- Dynamic page metadata.
- Product-specific SEO metadata.
- Open Graph metadata.
- Product and breadcrumb structured data.
- Sitemap and robots.txt.
- Semantic HTML.
- Responsive image sizes.
- Cloudinary image optimisation.
- Lazy loading.
- Code splitting.
- Server Components where appropriate.
- Efficient database queries.
- Keyboard-accessible interactions.
- Accessible form labels.
- Appropriate colour contrast.
- Reduced-motion support.

Prevent layout shifts and unnecessary client-side JavaScript.

Prioritise fast loading and smooth interactions on mobile networks and lower-end devices.

## 25. Code architecture and duplication prevention

Use a clean, modular and maintainable project architecture.

Strictly follow these principles:

- Do not duplicate components that serve the same purpose.
- Do not duplicate Admin and Super Admin pages.
- Do not create multiple authentication systems.
- Do not create multiple role-management systems.
- Do not duplicate database queries unnecessarily.
- Do not duplicate validation schemas.
- Do not duplicate product, order or payment business logic.
- Do not create conflicting API endpoints.
- Do not install multiple libraries for the same responsibility without justification.
- Do not create unused pages, components, hooks or database tables.

Use shared components, centralised validation, reusable data-access functions, shared types, centralised permissions and consistent design tokens.

Separate UI presentation from business logic.

Keep payment processing, inventory allocation, role management and audit logging in dedicated server-side modules.

If an existing codebase is provided, inspect and refactor it instead of blindly rebuilding everything.

Remove obsolete code, unused dependencies and abandoned implementations after verifying they are no longer required.

Do not perform destructive database migrations without approval.

## 26. Development plan

Implement the application in the following phases:

| Phase | Deliverable |
|---|---|
| 1 — Foundation | Asset inspection, architecture, design system and database migrations |
| 2 — Storefront | Homepage, navigation, banners, categories and product discovery |
| 3 — Accounts | Authentication, roles, customer profiles and saved addresses |
| 4 — Commerce | Cart, wishlist, checkout, inventory reservations and payments |
| 5 — Fulfilment | Orders, pre-orders, delivery, pickup and notifications |
| 6 — Administration | Shared administrative dashboard and management modules |
| 7 — Super Admin | User management, role assignment and audit logs |
| 8 — Support | Automated FAQs and real-time administrator chat |
| 9 — Refinement | Motion design, accessibility, responsiveness and performance |
| 10 — Production | Testing, security review, documentation and deployment preparation |

Maintain a development checklist that tracks completed, pending and blocked requirements.

Complete and verify each phase before proceeding to the next.

Do not repeatedly rebuild features that have already been implemented correctly.

## 27. Testing and acceptance criteria

Test all requirements defined in this document using realistic customer and administrative scenarios.

Pay particular attention to:

- Guest-to-authenticated checkout transitions.
- Mixed Available Now and Pre-order carts.
- Inventory reservations and concurrent purchases.
- Payment verification and duplicate webhook handling.
- Pre-order stock allocation and customer notifications.
- Delivery and pickup selection.
- Product, category and banner management.
- Administrative search, filtering and pagination.
- Real-time support conversations.
- Customer data isolation.
- Server-side role enforcement.
- Immediate access revocation after role changes.
- Protection of the last active Super Admin.
- Accurate audit logs.
- Mobile and desktop usability.

Run TypeScript checks, linting, automated tests and a production build.

Resolve critical bugs, security vulnerabilities and incomplete workflows before declaring the project ready.

Use test payment credentials during development.

Do not process real customer payments during testing without explicit approval.

## 28. Final deliverables

Provide:

- Complete application source code.
- Database migrations and Row Level Security policies.
- Environment variable template.
- Local development setup instructions.
- Supabase configuration documentation.
- Paystack integration documentation.
- Cloudinary configuration documentation.
- Resend configuration documentation.
- Initial Super Admin setup instructions.
- Testing documentation.
- Vercel deployment instructions.
- Implementation report.
- Outstanding business configuration checklist.

## 29. Final execution instructions

Begin by inspecting the project folder and existing codebase.

Present a concise assessment covering the available brand assets, existing functionality, missing requirements, proposed architecture and development plan.

Use this document as the single source of truth for implementation.

Where a requirement is already implemented correctly, reuse it.

Where functionality is missing, complete it.

Where duplicate or conflicting implementations exist, consolidate them safely.

Do not introduce unnecessary features, services or architectural complexity.

Every page, button, form, filter and management operation must be functional and connected to the appropriate application data.

The final Buyyst application must be visually exceptional, secure, maintainable, mobile-first and ready for real commercial operations once the required business configurations and production credentials have been confirmed.
