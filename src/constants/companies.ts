export const DELIVERY_COMPANIES = [
  "DoorDash",
  "Uber Eats",
  "Grubhub",
  "Instacart",
  "Other",
] as const;

export type DeliveryCompany = (typeof DELIVERY_COMPANIES)[number];
