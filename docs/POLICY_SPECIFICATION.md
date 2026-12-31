# BUYYST — BUSINESS INFORMATION, DELIVERY, PICKUP, RETURNS AND PREORDER POLICIES

Implement and complete all customer-facing business information and policy pages using the following specifications.

Maintain the existing Buyyst brand identity, mobile-first design, typography, animations, light theme and dark theme.

## 1. Business Information

- Business name: Buyyst
- Business type: Online retail and e-commerce
- Primary operating location: Kumasi, Ashanti Region, Ghana
- Service coverage: Ghana
- Default currency: Ghana Cedis (GHS)
- Payment methods: Mobile Money and bank cards through Paystack
- Fulfilment methods: Delivery and pickup
- Product availability: Readily available and preorder products

Do not invent a registered legal business name, physical business address, telephone number or email address. Make these configurable through the Super Admin settings.

## 2. Delivery Information Page

Route: `/shipping`

Page title: Delivery & Pickup

Buyyst provides delivery services across Ghana, subject to location and delivery service availability.

### Delivery areas and estimated fees

| Delivery area | Estimated fee | Estimated delivery time |
|---|---|---|
| Kumasi Central | GH₵15–25 | 1–2 working days |
| Greater Kumasi | GH₵25–40 | 1–3 working days |
| Other areas in Ashanti Region | GH₵30–50 | 2–4 working days |
| Accra and Tema | GH₵40–60 | 2–4 working days |
| Other regions in Ghana | GH₵40–80 | 3–5 working days |
| Designated pickup locations | Free | Once product is ready |

These are proposed rates and must remain configurable. Do not activate unapproved rates at checkout.

### Readily available products

Orders containing readily available products will be processed after successful payment verification.

Our team will contact customers using their registered active phone number to confirm delivery or pickup arrangements.

### Preorder products

Preorder products are not immediately available for delivery.

Each preorder product displays an estimated availability date.

Customers can track the expected availability date and remaining waiting period through their Buyyst account.

Once the purchased product becomes available, the customer will receive a notification and our team will contact them to arrange delivery or pickup.

Local delivery times begin after the purchased product becomes available.

### Delivery requirements

Customers must provide accurate information, including:

- Full name.
- Active primary phone number.
- Alternative phone number where available.
- Region.
- City or town.
- Area or neighbourhood.
- Delivery address or preferred pickup location.
- Landmark where applicable.
- GhanaPost GPS address where available.

Delivery fees may vary depending on the destination, product size, weight and delivery requirements.

All applicable charges must be disclosed before payment.

## 3. Pickup Information

Customers may collect their purchased products from designated Buyyst pickup locations.

Pickup is free unless a specific charge has been disclosed before purchase.

### Proposed pickup hours

- Monday to Friday: 8:00 AM – 6:00 PM.
- Saturday: 9:00 AM – 4:00 PM.
- Sunday: By appointment.
- Public holidays: Subject to availability.

Customers should not visit a pickup location until they receive confirmation that their purchased products are ready for collection.

Customers may be required to provide their order reference and relevant identification or order confirmation when collecting products.

Do not display fictional pickup locations.

Only display actual pickup locations configured by administrators.

## 4. Returns and Refunds Page

Route: `/returns`

Page title: Returns & Refunds

At Buyyst, we aim to ensure that customers receive the products they ordered in good condition.

If there is a problem with a purchase, customers should contact Buyyst as soon as possible.

### Return request period

Customers should submit return or exchange requests within seven calendar days of receiving their products.

This policy does not limit any applicable statutory consumer rights.

### Eligible return situations

A product may be eligible for a return, replacement or refund if:

- The wrong product was delivered.
- The product arrived damaged.
- The product is defective.
- The product significantly differs from its description.
- Buyyst supplied the wrong size, colour or variant.
- Buyyst is unable to fulfil the purchase.

### Return conditions

For discretionary returns or exchanges, products should generally:

- Be unused.
- Be in their original condition.
- Include original packaging where reasonably possible.
- Include relevant accessories and components.
- Be accompanied by the order reference.

These conditions must not be used to deny legitimate claims for defective, damaged or incorrectly supplied products.

### Non-returnable products

Certain products may be excluded from discretionary returns for hygiene, safety or customisation reasons, including:

- Used personal care products.
- Opened hygiene-sensitive products.
- Personalised or customised products.
- Products damaged through customer misuse.

Applicable consumer rights and remedies for defective or incorrectly supplied products remain unaffected.

### Exchanges

Customers who select an incorrect size, colour or variant may request an exchange.

Exchanges are subject to product availability, condition and applicable return requirements.

Additional delivery charges may apply when the exchange is not caused by an error on the part of Buyyst.

### Return delivery costs

Buyyst will cover reasonable return delivery costs when the return results from:

- An incorrect product supplied by Buyyst.
- A defective product.
- A product damaged before or during delivery.
- Another fulfilment error caused by Buyyst.

For discretionary returns, customers may be responsible for applicable return delivery costs where disclosed and permitted.

### Refund processing

Once a refund is approved, Buyyst aims to initiate the refund within three to seven working days.

Refunds will generally be processed through the original payment method where supported.

The time required for refunded funds to reach the customer may depend on the payment provider or financial institution.

Customers must receive an update when their refund is approved and when it is initiated.

## 5. Preorder Policy Page

Route: `/preorder-policy`

Page title: Preorder Policy

### What is a preorder?

A preorder allows customers to purchase products that are not currently available for immediate delivery or pickup.

Preordering allows customers to secure products before they become locally available.

### Expected availability

Each preorder product must display an estimated availability date or date range.

Expected availability dates are estimates and may change due to:

- Supplier delays.
- Shipping delays.
- Customs processing.
- Product availability.
- Other circumstances affecting product arrival.

Buyyst will notify affected customers when significant changes occur.

### Tracking preorders

Customers can track purchased preorder products through the My Preorders section of their account.

Customers can view:

- Purchased product.
- Selected variant.
- Quantity.
- Amount paid.
- Expected availability date.
- Estimated days remaining.
- Current availability status.
- Latest updates.

### Preorder cancellations

Customers may request a full refund before Buyyst places the corresponding supplier order.

Once supplier processing has started or the product is in transit, cancellation requests will be reviewed based on the order circumstances, disclosed terms and applicable consumer rights.

If Buyyst cannot supply the purchased product, the customer will be offered a full refund or an alternative product, subject to the customer's agreement.

If a preorder experiences a significant delay, customers may contact Buyyst to request cancellation or another appropriate resolution.

Do not implement a blanket non-refundable preorder policy.

### Product arrival

When a purchased preorder product becomes available, Buyyst will:

- Update the customer's order status.
- Update the customer's preorder dashboard.
- Notify the customer.
- Contact the customer using their registered active phone number.
- Arrange delivery or pickup.

Preorder products are covered by the applicable returns and refunds policy after fulfilment.

## 6. Frequently Asked Questions

Route: `/faq`

Include the following questions and answers.

**Can I browse products without creating an account?**

Yes. You can browse products, search, view prices and add products to your cart without creating an account.

**Do I need an account to purchase products?**

Yes. You must register or sign in before completing payment.

**Why do I need to provide an active phone number?**

Our team uses your phone number to contact you regarding your purchases, product availability, delivery and pickup arrangements.

**What is the difference between readily available and preorder products?**

Readily available products are physically in stock. Preorder products can be purchased before they become available locally.

**How do I know when my preorder will arrive?**

You can view the expected availability date and estimated days remaining in the My Preorders section of your account.

**Will I be notified when my product arrives?**

Yes. You will receive a notification when your purchased product becomes available.

**Can I cancel a preorder?**

Yes, subject to the preorder cancellation policy and the current processing stage of your order.

**Can I collect my products instead of paying for delivery?**

Yes. You can select an available pickup location during checkout.

**Does Buyyst deliver outside Kumasi?**

Yes. Buyyst offers delivery across Ghana, subject to delivery service availability.

**What payment methods are accepted?**

Buyyst accepts supported Mobile Money and bank card payments through Paystack.

**What happens if I receive a damaged or incorrect product?**

Contact Buyyst with your order reference and relevant information. We will assess the issue and arrange an appropriate replacement or refund.

**How can I track my purchases?**

Sign in to your Buyyst account and open My Orders or My Preorders.

## 7. About Us Page

Route: `/about`

Page title: About Buyyst

Buyyst is a Ghanaian online shopping platform created to make discovering and purchasing everyday products easier, more convenient and accessible.

From fashion, footwear and accessories to electronics, home essentials and lifestyle products, Buyyst brings a growing selection of products together in one place.

Our platform offers both readily available and preorder products, giving customers the flexibility to shop for products currently in stock or secure products before they arrive.

We believe online shopping should be simple, transparent and reliable. Customers can browse freely, make secure payments, track their purchases and receive updates when their products become available.

Our goal is to deliver a convenient shopping experience backed by clear communication, accessible customer support and dependable fulfilment.

## 8. Contact Page

Route: `/contact`

Include:

- Business name.
- Customer support phone number.
- WhatsApp contact.
- Support email address.
- Business operating hours.
- Available pickup locations.
- Contact form.
- Frequently asked questions link.
- Order support link.

Use actual business contact information configured by the Super Admin.

Hide unavailable contact methods instead of displaying fictional information.

## 9. Admin and Super Admin Management

Do not hardcode operational policies throughout the application.

Provide simple administrative settings for:

- Delivery areas.
- Delivery fees.
- Estimated delivery times.
- Pickup locations.
- Pickup hours.
- Business operating hours.
- Business name.
- Registered legal business name.
- Support phone number.
- WhatsApp number.
- Support email.
- Return request period.
- Refund processing period.
- Preorder cancellation terms.
- Delivery policy content.
- Returns policy content.
- Frequently asked questions.

Admin and Super Admin can manage delivery and pickup operations.

Restrict legal business information and important policy changes to the Super Admin.

Record important changes in the administrative activity logs, including the responsible administrator and timestamp.

Do not build an unnecessarily complicated content management system. Use simple, well-organised forms and reusable policy page components.

Preserve the policy version, agreed delivery charges and relevant terms associated with completed purchases.

## 10. Footer and Navigation

Include appropriate links to:

- About Buyyst.
- Contact Us.
- Delivery & Pickup.
- Returns & Refunds.
- Preorder Policy.
- Frequently Asked Questions.
- Privacy Policy.
- Terms & Conditions.
- My Orders.

Ensure all links work correctly.

## 11. Design Requirements

All information and policy pages must be:

- Professionally designed.
- Mobile-first.
- Responsive.
- Easy to read.
- Accessible.
- Consistent with the Buyyst brand.
- Compatible with light and dark themes.
- Properly structured for SEO.

Use appropriate icons, readable typography, clean tables, subtle animations and FAQ accordions.

Do not create generic, unfinished text-only pages.

## 12. Implementation Instructions

Add these requirements to the existing persistent task registry.

Break the work into individual tasks covering:

- Business settings.
- Delivery configuration.
- Pickup configuration.
- Delivery information page.
- Returns and refunds page.
- Preorder policy page.
- FAQ page.
- About page.
- Contact page.
- Footer navigation.
- Administrative permissions.
- Activity logging.
- Responsive design.
- Testing.

Complete each task, verify its functionality, update the progress documentation and automatically continue to the next available task.

Treat the proposed delivery rates, pickup hours and commercial policy periods as draft settings requiring business owner approval before public activation.

Do not introduce additional external services for these features.

Keep the implementation simple, functional and maintainable.
