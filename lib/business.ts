/** Confirmed facts only. Anything the owner can change or has not confirmed lives in the store_settings table. */
export const BUSINESS = {
  name: "Buyyst",
  legalName: "Buyyst Trading LTD",
  address: "Kwadaso, Kumasi, Ashanti Region, Ghana",
  mapUrl: "https://www.google.com/maps?q=6.68925993626036,-1.6626481889446",
  country: "Ghana",
  currency: "GHS",
  timezone: "Africa/Accra",
  // Shown if the settings table cannot be reached; store_settings "contact" overrides these.
  phone: "+233240832129",
  whatsapp: "+233240832129",
} as const;
