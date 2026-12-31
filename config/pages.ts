/**
 * Default wording of the information pages, supplied by the owner. A Super Admin can replace any page
 * (setting "page.<slug>"). Format: "## Heading" starts a section, "- " makes a bullet.
 * A line with {return_days} or {refund_days} is only shown once those periods are approved.
 */
export const PAGES = {
  about: { title: "About Buyyst", path: "/about", intro: "Online shopping in Ghana, from Kumasi.", text: `Buyyst is a Ghanaian online shopping platform created to make discovering and purchasing everyday products easier, more convenient and accessible.
From fashion, footwear and accessories to electronics, home essentials and lifestyle products, Buyyst brings a growing selection of products together in one place.
## Ready stock and preorders
Our platform offers both readily available and preorder products, giving customers the flexibility to shop for products currently in stock or secure products before they arrive.
## What we believe
We believe online shopping should be simple, transparent and reliable. Customers can browse freely, make secure payments, track their purchases and receive updates when their products become available.
Our goal is to deliver a convenient shopping experience backed by clear communication, accessible customer support and dependable fulfilment.` },

  shipping: { title: "Delivery & Pickup", path: "/shipping", intro: "Delivery across Ghana, subject to location and delivery service availability.", text: `## Readily available products
Orders containing readily available products are processed after successful payment verification.
Our team contacts you on your registered active phone number to confirm delivery or pickup.
## Preorder products
Preorder products are not immediately available for delivery. Each one shows an estimated availability date.
You can track that date and the remaining waiting period in your Buyyst account.
When your product becomes available you are notified, and our team contacts you to arrange delivery or pickup.
Local delivery times begin after the product becomes available.
## What we need from you
- Full name
- Active primary phone number, and an alternative number if you have one
- Region, city or town, and area or neighbourhood
- Delivery address or preferred pickup location
- Landmark and GhanaPost GPS address where available
## Charges
Delivery fees may vary with the destination, product size, weight and delivery requirements.
All applicable charges are shown before you pay.
## Collecting your order
Pickup is free unless a charge was disclosed before purchase.
Please do not visit a pickup location until we confirm that your products are ready for collection.
You may be asked for your order reference and identification or order confirmation.` },

  returns: { title: "Returns & Refunds", path: "/returns", intro: "We want you to receive what you ordered, in good condition. If there is a problem, contact us as soon as possible.", text: `## Return request period
Submit return or exchange requests within {return_days} calendar days of receiving your products.
This policy does not limit any statutory consumer rights.
## When you can return, replace or get a refund
- The wrong product was delivered
- The product arrived damaged
- The product is defective
- The product differs significantly from its description
- We supplied the wrong size, colour or variant
- We are unable to fulfil the purchase
## Return conditions
For discretionary returns or exchanges, products should generally:
- Be unused and in their original condition
- Include original packaging where reasonably possible
- Include relevant accessories and components
- Come with the order reference
These conditions are never used to deny a legitimate claim for a defective, damaged or incorrectly supplied product.
## Non-returnable products
Some products may be excluded from discretionary returns for hygiene, safety or customisation reasons:
- Used personal care products
- Opened hygiene-sensitive products
- Personalised or customised products
- Products damaged through customer misuse
Your rights for defective or incorrectly supplied products are not affected.
## Exchanges
If you chose the wrong size, colour or variant you may request an exchange, subject to availability, condition and the return requirements.
Additional delivery charges may apply when the exchange is not caused by our error.
## Return delivery costs
We cover reasonable return delivery costs when the return is because of an incorrect, defective or damaged product, or another fulfilment error of ours.
For discretionary returns you may be responsible for return delivery costs where disclosed and permitted.
## Refunds
Once a refund is approved, we aim to start it within {refund_days} working days.
Refunds generally go back through the original payment method where supported. How long the money takes to reach you depends on the payment provider or bank.
You are told when your refund is approved and when it is started.` },

  "preorder-policy": { title: "Preorder Policy", path: "/preorder-policy", intro: "A preorder lets you pay for a product before it is available locally.", text: `## Expected availability
Each preorder product shows an estimated availability date or date range. Dates are estimates and may change because of:
- Supplier delays
- Shipping delays
- Customs processing
- Product availability
- Other circumstances affecting arrival
We notify affected customers when significant changes occur.
## Tracking your preorder
The My Preorders section of your account shows the product, variant, quantity, amount paid, expected date, estimated days remaining, current status and latest updates.
## Cancellations
You may request a full refund before Buyyst places the corresponding supplier order.
Once supplier processing has started or the product is in transit, requests are reviewed based on the order circumstances, disclosed terms and applicable consumer rights.
If we cannot supply your product, we offer a full refund or, if you agree, an alternative product.
If your preorder is significantly delayed, contact us to request cancellation or another resolution.
## When your product arrives
- Your order status and preorder dashboard are updated
- You are notified
- We call your registered active phone number
- We arrange delivery or pickup
The Returns & Refunds policy applies to preorder products after fulfilment.` },

  faq: { title: "Frequently Asked Questions", path: "/faq", intro: "Quick answers about shopping with Buyyst.", text: `## Can I browse products without creating an account?
Yes. You can browse, search, view prices and add products to your cart without an account.
## Do I need an account to purchase products?
Yes. You must register or sign in before completing payment.
## Why do I need to provide an active phone number?
Our team uses it to contact you about your purchases, product availability, delivery and pickup.
## What is the difference between readily available and preorder products?
Readily available products are physically in stock. Preorder products can be bought before they become available locally.
## How do I know when my preorder will arrive?
The My Preorders section of your account shows the expected date and estimated days remaining.
## Will I be notified when my product arrives?
Yes. You receive a notification when your purchased product becomes available.
## Can I cancel a preorder?
Yes, subject to the preorder cancellation policy and the processing stage of your order.
## Can I collect my products instead of paying for delivery?
Yes. You can select an available pickup location at checkout.
## Does Buyyst deliver outside Kumasi?
Yes. We deliver across Ghana, subject to delivery service availability.
## What payment methods are accepted?
Supported Mobile Money and bank cards through Paystack.
## What happens if I receive a damaged or incorrect product?
Contact us with your order reference and details. We assess the issue and arrange a replacement or refund.
## How can I track my purchases?
Sign in and open My Orders or My Preorders.` },
} as const;

export type PageSlug = keyof typeof PAGES;

/** Pages with no supplied wording: shown only once a Super Admin writes them. */
export const UNWRITTEN_PAGES: Record<string, string> = { privacy: "Privacy Policy", terms: "Terms & Conditions" };
