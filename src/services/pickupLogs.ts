import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
  where,
  type QueryConstraint,
  type Unsubscribe,
} from "firebase/firestore";

import { getFirebaseDb } from "@/lib/firebase/client";
import type { CreatePickupPayload, PickupLog } from "@/types/models";

const PICKUP_LOGS = "pickupLogs";
const MAX_BATCH = 2500;

export type PickupLogQuery = {
  storeId?: string;
  start: Date;
  end: Date;
};

export async function createPickupLog(data: CreatePickupPayload): Promise<string> {
  const db = getFirebaseDb();
  const ref = await addDoc(collection(db, PICKUP_LOGS), data);
  return ref.id;
}

function mapDoc(id: string, data: Record<string, unknown>): PickupLog {
  return {
    id,
    storeId: String(data.storeId ?? ""),
    driverName: String(data.driverName ?? ""),
    company: String(data.company ?? ""),
    customerName: String(data.customerName ?? ""),
    orderNumber: String(data.orderNumber ?? ""),
    storeLocation: String(data.storeLocation ?? ""),
    signature: data.signature === null || data.signature === undefined ? null : String(data.signature),
    createdAt: data.createdAt as Timestamp,
    formattedDate: String(data.formattedDate ?? ""),
    formattedTime: String(data.formattedTime ?? ""),
  };
}

export function subscribePickupLogs(
  params: PickupLogQuery,
  onData: (logs: PickupLog[]) => void,
  onError?: (error: Error) => void,
): Unsubscribe {
  const db = getFirebaseDb();
  const startTs = Timestamp.fromDate(params.start);
  const endTs = Timestamp.fromDate(params.end);

  const constraints: QueryConstraint[] = [];
  if (params.storeId) {
    constraints.push(where("storeId", "==", params.storeId));
  }
  constraints.push(
    where("createdAt", ">=", startTs),
    where("createdAt", "<=", endTs),
    orderBy("createdAt", "desc"),
    limit(MAX_BATCH),
  );

  const q = query(collection(db, PICKUP_LOGS), ...constraints);

  return onSnapshot(
    q,
    (snap) => {
      const logs = snap.docs.map((d) => mapDoc(d.id, d.data() as Record<string, unknown>));
      onData(logs);
    },
    (err) => {
      onError?.(err);
    },
  );
}
