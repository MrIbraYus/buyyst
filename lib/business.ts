/**
 * Brand constants and the editable business details. Super Admins change the details under
 * Business settings; these defaults are what the shop shows until they do.
 */
export const BUSINESS = {
  name: "Buyyst",
  country: "Ghana",
  currency: "GHS",
  timezone: "Africa/Accra",
  phone: "+233240832129",
  whatsapp: "+233240832129",
} as const;

export type BusinessSettings = {
  phone: string; whatsapp: string; email: string; enquiries_email: string; orders_email: string; returns_email: string; website: string; address: string; map_url: string;
  hours: string; response_target: string; coverage: string;
  legal_name: string; registration_number: string; registration_place: string; tax_number: string; digital_address: string;
  show_registration: boolean;
  facebook: string; instagram: string; tiktok: string; x: string;
  online_payments: boolean;
};

export const DEFAULT_SETTINGS: BusinessSettings = {
  phone: BUSINESS.phone, whatsapp: BUSINESS.whatsapp, email: "support@buyyst.online", enquiries_email: "info@buyyst.online", orders_email: "orders@buyyst.online", returns_email: "returns@buyyst.online",
  website: "https://buyyst.online",
  address: "Kwadaso, Kumasi, Ashanti Region, Ghana",
  map_url: "https://www.google.com/maps?q=6.68925993626036,-1.6626481889446",
  hours: "Monday to Friday, 9 am to 6 pm\nSaturday, 9 am to 2 pm",
  response_target: "We aim to reply within one business day.",
  coverage: "",
  legal_name: "", registration_number: "", registration_place: "", tax_number: "", digital_address: "",
  show_registration: false,
  facebook: "", instagram: "", tiktok: "", x: "",
  online_payments: true,
};

/** What customers may see. Registration details stay out of every page until a Super Admin publishes them. */
export function publicBusiness(stored: Partial<BusinessSettings> = {}) {
  const s = { ...DEFAULT_SETTINGS, ...stored };
  const { legal_name, registration_number, registration_place, tax_number, digital_address, show_registration, online_payments, facebook, instagram, tiktok, x, ...open } = s;
  const legal: [string, string][] = show_registration
    ? ([["Registered name", legal_name], ["Registration number", registration_number], ["Place of registration", registration_place], ["Tax identification number", tax_number]] as [string, string][]).filter(([, value]) => value)
    : [];
  const socials = ([["Facebook", facebook], ["Instagram", instagram], ["TikTok", tiktok], ["X", x]] as [string, string][]).filter(([, url]) => url);
  return { ...open, digital_address, legal, socials, onlinePayments: online_payments };
}
