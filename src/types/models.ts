import type { Timestamp } from "firebase/firestore";
import type { DeliveryCompany } from "@/constants/companies";

export type PickupLog = {
  id: string;
  storeId: string;
  driverName: string;
  company: DeliveryCompany | string;
  customerName: string;
  orderNumber: string;
  storeLocation: string;
  signature: string | null;
  createdAt: Timestamp;
  formattedDate: string;
  formattedTime: string;
};

export type CreatePickupPayload = Omit<PickupLog, "id">;

export type Store = {
  id: string;
  name: string;
  slug: string;
  address?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type StoreInput = {
  name: string;
  slug: string;
  address?: string;
};
