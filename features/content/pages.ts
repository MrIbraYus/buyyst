/**
 * Fixed wording of the information pages. It states only confirmed facts; a page whose policy the business
 * has not approved says so instead of inventing one.
 */
export type InfoPage = { title: string; pending?: boolean; sections: { heading: string; body: string }[] };

export const INFO_PAGES: Record<string, InfoPage> = {
  about: { title: "About Buyyst", sections: [
    { heading: "What we do", body: "Buyyst is an online shop serving customers across Ghana. Some products are in stock and ready to order. Others are offered on pre-order before they arrive." },
    { heading: "How fulfilment works", body: "When your order is ready, our staff call you to arrange delivery or collection." },
  ] },
  delivery: { title: "Delivery and Pickup", sections: [
    { heading: "Coverage", body: "Buyyst delivers nationwide across Ghana. You can also collect from a pickup point where one is listed." },
    { heading: "Arranging your order", body: "When your order is ready, our staff call your active phone number to arrange delivery or collection. Please keep that number reachable." },
    { heading: "Charges and timing", body: "Delivery fees and periods are shown below where they have been set. Where a fee cannot be worked out in advance, we tell you how it will be arranged before you pay." },
  ] },
  "preorder-policy": { title: "Pre-order Policy", pending: true, sections: [
    { heading: "What a pre-order is", body: "A product you can buy before it is physically available." },
    { heading: "Readiness", body: "Pre-orders are usually ready in an estimated 5 to 14 days. This is when the product is expected to be ready, not necessarily when it reaches you: delivery or collection is arranged afterwards." },
    { heading: "Cancellations", body: "Cancellation rules for pre-orders have not been published yet. Ask us before you order." },
  ] },
  returns: { title: "Returns and Refunds", pending: true, sections: [
    { heading: "If something is wrong", body: "The full returns and refunds policy has not been published yet. Contact us about any problem with a product, or ask about returns before you order." },
  ] },
  privacy: { title: "Privacy Policy", pending: true, sections: [
    { heading: "Not yet published", body: "Our privacy policy is being prepared. Contact us with any question about your information." },
  ] },
  terms: { title: "Terms and Conditions", pending: true, sections: [
    { heading: "Not yet published", body: "Our terms and conditions are being prepared." },
  ] },
};
