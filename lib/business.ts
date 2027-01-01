/** Confirmed facts only. Anything the owner can change or has not confirmed lives in the store_settings table. */
export const BUSINESS = {
  name: "Buyyst",
  country: "Ghana",
  currency: "GHS",
  timezone: "Africa/Accra",
  // Shown if the settings table cannot be reached; store_settings "contact" overrides these.
  phone: "+233240832129",
  whatsapp: "+233240832129",
} as const;
