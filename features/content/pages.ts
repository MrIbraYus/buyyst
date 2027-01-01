/**
 * The built-in wording of the information pages, from the business's policy document. A Super Admin can
 * replace it under Business settings. Contact and seller details come from those settings, not from here.
 */
export type InfoSection = { heading: string; body?: string[]; list?: string[] };
export type InfoPage = {
  title: string;
  /** The small label above the title. */
  label: string;
  intro: string;
  /** Headline figures, shown as swing tags. */
  facts?: { value: string; text: string }[];
  /** How something happens, in order. */
  steps?: { title: string; text: string }[];
  stepsTitle?: string;
  sections: InfoSection[];
  related: string[];
};

export const UPDATED = "1 January 2027";
export const INFO_PAGES: Record<string, InfoPage> = {
  about: {
    title: "About Buyyst", label: "Who we are",
    intro: "An online shop for customers across Ghana, with items ready now and others you can reserve before they arrive.",
    facts: [{ value: "GH₵", text: "every price is in Ghana cedis" }, { value: "16", text: "regions we aim to serve" }, { value: "2 ways", text: "to get it: delivery or pickup" }],
    stepsTitle: "How an order works",
    steps: [
      { title: "You choose", text: "Pick the product, colour and size, then choose delivery or pickup." },
      { title: "You pay", text: "Pay in full at checkout by Mobile Money or card." },
      { title: "We prepare", text: "Items are checked and reserved for your order." },
      { title: "We call you", text: "Our staff contact you to arrange delivery or collection." },
    ],
    sections: [
      { heading: "What we sell", body: ["We sell clothing, footwear, bags and travel goods, electronics, beauty items, home products and accessories."] },
      { heading: "Available now and pre-order", body: ["An item marked Available now is already in Ghana and can enter local order processing. A pre-order is one you pay for before it is ready for local fulfilment."] },
    ],
    related: ["delivery", "preorder-policy", "returns"],
  },
  delivery: {
    title: "Delivery and Pickup", label: "Getting your order",
    intro: "We aim to serve all 16 regions of Ghana. Have your order brought to you, or collect it from a pickup point.",
    facts: [{ value: "16", text: "regions we aim to serve" }, { value: "2 ways", text: "delivery or pickup" }],
    stepsTitle: "Collecting from a pickup point",
    steps: [
      { title: "Choose a point", text: "Select an available pickup point at checkout." },
      { title: "Wait for our message", text: "Do not travel until we confirm your order is there." },
      { title: "Bring your details", text: "Your order number, the phone you ordered with and any ID the message asks for." },
      { title: "Sending someone?", text: "Arrange authorisation with us before they travel." },
    ],
    sections: [
      { heading: "Coverage and fees", body: ["Coverage depends on the destination and courier. The fee depends on the location and parcel.", "If no fee appears at checkout, ask us for a quote before paying. A blank fee does not mean free delivery."] },
      { heading: "How the delivery fee is worked out", body: ["You pay at most one delivery fee for each order, however many items it holds. Collecting from a pickup point is free."], list: [
        "Most items are charged at the rate for your area.",
        "Large items can have a higher minimum fee. The higher of that and your area rate applies, once.",
        "Items marked for free Kumasi delivery go free only when every item in the order is free in your area. Your area must be one of the listed free areas.",
        "Items marked for free nationwide delivery carry no delivery fee of their own.",
        "Items marked pickup only are collected from a pickup point and are not delivered.",
        "Items that are ready at different times can be sent separately under the same fee.",
      ] },
      { heading: "Changing your delivery address", body: ["Contact us before dispatch. After dispatch, a change depends on the courier and may cost extra. We will confirm any additional fee with you first."] },
      { heading: "Ordering available and pre-order items together", body: ["You can request the available items first. We will confirm whether separate delivery is possible and ask you to approve any extra delivery cost before dispatch."] },
    ],
    related: ["returns", "preorder-policy", "terms"],
  },
  returns: {
    title: "Returns and Refunds", label: "Our promise to you",
    intro: "If something is not right, or you change your mind, here is what happens and who pays.",
    facts: [
      { value: "14 days", text: "to cancel after you receive an eligible item" },
      { value: "48 hours", text: "to report damage, if you possibly can" },
      { value: "3 days", text: "business days to start an approved refund" },
      { value: "GH₵0", text: "restocking fee" },
    ],
    stepsTitle: "How a return works",
    steps: [
      { title: "Contact us first", text: "Send your order number and the item. Add photos if something is damaged." },
      { title: "Send it back", text: "We confirm the return location. Do not send anything before that." },
      { title: "We check it", text: "We aim to inspect within two business days of receiving it." },
      { title: "You are refunded", text: "We aim to start the refund within three business days of approval." },
    ],
    sections: [
      { heading: "How long you have", body: [
        "You can cancel an eligible online purchase without giving a reason within 14 calendar days after you receive the item. Contact us within that period to start the return.",
        "For a damaged or incorrect item, please report it within 48 hours if possible so we can investigate quickly. A later report does not cancel your legal rights. See Ghana’s Electronic Transactions Act, sections 47–49.",
      ] },
      { heading: "What you can return", body: ["Tell us if an item is:"], list: ["broken or faulty", "incomplete", "different from its description", "the wrong size, colour or model"] },
      { heading: "If you change your mind", body: [
        "Keep the item unused and unwashed and include the tags, accessories and original packaging where possible.",
        "Exceptions include custom-made goods, perishables and items that cannot be returned by their nature. These exceptions do not remove your rights if the item is faulty or we sent the wrong product.",
      ] },
      { heading: "Who pays for the return", body: ["We charge no restocking fee."], list: [
        "Buyyst pays if the item arrived damaged or defective, or if we made a mistake.",
        "If you changed your mind or chose the wrong size or colour, you pay only the direct return cost.",
      ] },
      { heading: "Getting your money back", body: [
        "We refund the original Mobile Money wallet or card where possible. If you would rather exchange, we check stock first. If the original payment route fails, we contact you to arrange a secure alternative.",
        "Paystack estimates 3–10 working days for the money to reach you after we start a refund. Contact us with your payment reference if it takes longer. Applicable legal deadlines take priority.",
      ] },
    ],
    related: ["preorder-policy", "delivery", "terms"],
  },
  "preorder-policy": {
    title: "Pre-order Policy", label: "Reserve before it lands",
    intro: "A pre-order is an item you pay for before it is ready. This is when you can cancel, and what happens if it is late.",
    facts: [
      { value: "24 hours", text: "after payment to cancel for a full refund" },
      { value: "GH₵0", text: "cancellation penalty" },
      { value: "7 days", text: "to refund you if we cannot supply the item" },
    ],
    stepsTitle: "The life of a pre-order",
    steps: [
      { title: "You pay", text: "The expected window is shown before you pay." },
      { title: "We order it", text: "Until we place the supplier order, you can cancel for a full refund." },
      { title: "It arrives", text: "We receive the shipment, check it and reserve your item." },
      { title: "We contact you", text: "Then we arrange delivery or pickup." },
    ],
    sections: [
      { heading: "Cancelling a pre-order", body: [
        "You can cancel within 24 hours of payment for a full refund. After that, you can still cancel for a full refund until we place the supplier order. Send us your order number and say which item you want to cancel.",
        "If the supplier order is already in progress, we will try to stop it and tell you the outcome. We charge no cancellation penalty. If we cannot stop the shipment, your rights to cancel for delay or return eligible goods after receipt still apply.",
      ] },
      { heading: "How long it takes", body: [
        "Pre-orders are usually ready in an estimated 5–14 days; check the window on the product page. Supplier processing, shipping or customs can affect that estimate.",
        "Ghana’s default order fulfilment period is 14 days unless we agree a different period with you.",
      ] },
      { heading: "If your order is late or never arrives", body: [
        "We will tell you about a delay, explain the reason and give a new estimate. If we miss the agreed deadline, you may cancel for a full refund or choose to wait.",
        "We will not substitute a different product without your consent. If we cannot supply the item, we will tell you immediately and refund your payment within seven days of that notice.",
        "If a parcel goes missing, we will investigate with the courier and, if it is lost, offer a full refund or an agreed replacement.",
      ] },
    ],
    related: ["returns", "delivery", "terms"],
  },
  terms: {
    title: "Terms and Conditions", label: "Ordering from us",
    intro: "The rules for placing an order with Buyyst.",
    facts: [{ value: "18+", text: "to place an order on your own" }, { value: "GH₵", text: "prices and payments in Ghana cedis" }, { value: "Full", text: "payment at checkout, unless a listing offers a deposit" }],
    sections: [
      { heading: "Who can order", body: ["You must be 18 or older to place an order independently. Younger shoppers can browse and ask a parent or legal guardian to place the order for them.", "You can browse and add items to your cart as a guest. Sign in or create an account before paying."] },
      { heading: "Paying", body: ["Use an available Mobile Money or card option at checkout. We require full payment at checkout, including for pre-orders, unless a listing expressly offers a deposit option. We do not offer cash on delivery.", "Complete your order and payment through the Buyyst website, not on WhatsApp. Never share your Mobile Money PIN, password, card security code or one-time password."] },
      { heading: "When we may cancel an order", body: ["Where the law permits, we may cancel if:"], list: ["stock runs out or a supplier cannot fulfil the order", "a listing contains a genuine pricing error", "payment cannot be verified or we suspect fraud", "we cannot resolve a delivery, safety or contact issue"] },
      { heading: "If we cancel", body: ["We will explain why and refund any amount collected for the cancelled order. We will ask for your approval before correcting a price upwards, and you can decline the new price."] },
      { heading: "Returns, pre-orders and delivery", body: ["The Returns and Refunds, Pre-order and Delivery and Pickup pages form part of these terms. Nothing here removes your legal rights."] },
    ],
    related: ["returns", "preorder-policy", "privacy"],
  },
  privacy: {
    title: "Privacy Policy", label: "Your information",
    intro: "What we do with the details you give us, and how to ask about them.",
    sections: [
      { heading: "How we use your details", body: ["We use order and contact details to process purchases, arrange delivery or collection, and provide support."] },
      { heading: "Who we share them with", body: ["We share relevant details with payment and delivery providers as needed."] },
      { heading: "Records we keep", body: ["Some transaction records may need to be retained by law."] },
      { heading: "Your choices", body: ["You can ask us to:"], list: ["show you the information we hold about you", "correct it", "delete it", "stop a use you consented to", "look into a concern"] },
      { heading: "Making a request", body: ["Call or WhatsApp us and ask for the person responsible for privacy at Buyyst. We may verify your identity before releasing records.", "Ghana’s Data Protection Act, 2012 applies to how personal information is handled."] },
    ],
    related: ["terms", "returns", "about"],
  },
};
