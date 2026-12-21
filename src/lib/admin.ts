import { getApps, initializeApp } from "firebase/app";
import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import { connectStorageEmulator, getDownloadURL, getStorage, ref, uploadBytes } from "firebase/storage";
import { BackendError, callFunction, EMULATORS, firebaseConfig } from "@/lib/backend";

/**
 * The admin page's side of functions/admin.js. Only the admin page imports
 * this file, so shoppers never download the Firebase SDK.
 */

export const STATUSES = {
  pending: "Not paid",
  paid: "To pack",
  packing: "Packing",
  shipped: "Shipped",
  delivered: "Delivered",
  failed: "Payment failed",
  refunded: "Refunded",
  amount_mismatch_flagged: "Check payment",
} as const;
export type Status = keyof typeof STATUSES;

/** What an admin can set; the rest come from Razorpay. Same list as functions/admin.js. */
export const FULFILMENT = ["paid", "packing", "shipped", "delivered"] as const satisfies readonly Status[];
export type Fulfilment = (typeof FULFILMENT)[number];
export const isPaid = (s: Status): s is Fulfilment => (FULFILMENT as readonly Status[]).includes(s);

export type Photo = { path: string; url: string };
export type Order = {
  id: string;
  status: Status;
  items: { product: string; name: string; pack: string; label: string; qty: number; line_amount_paise: number }[];
  customer: Partial<Record<"name" | "phone" | "email" | "address" | "city" | "pincode" | "state", string>>;
  amount_paise: number;
  payment_id: string | null;
  refunded_paise: number;
  failure_reason: string | null;
  courier: string;
  tracking_number: string;
  photos: Photo[];
  created_at: number | null;
  paid_at: number | null;
  updated_at: number | null;
  updated_by: string | null;
};
export type Signup = {
  email: string;
  interests: string[];
  wants: { pack: string; quantity: number } | null;
  created_at: number | null;
};

let connected = false;
function services() {
  if (!firebaseConfig) throw new BackendError("The admin page isn't connected to Firebase yet.", "NOT_CONFIGURED");
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const storage = getStorage(app);
  if (EMULATORS && !connected) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
    connectStorageEmulator(storage, "127.0.0.1", 9199);
  }
  connected = true;
  return { auth, storage };
}

export const CONNECTED = Boolean(firebaseConfig);

export const watchUser = (cb: (user: User | null) => void) => onAuthStateChanged(services().auth, cb);

export function signIn() {
  const provider = new GoogleAuthProvider();
  // Always ask which account: the shop's admin is often not the first one signed in.
  provider.setCustomParameters({ prompt: "select_account" });
  return signInWithPopup(services().auth, provider);
}
export const signOut = () => firebaseSignOut(services().auth);

async function call<T>(name: string, data: unknown = {}): Promise<T> {
  const token = await services().auth.currentUser?.getIdToken();
  return callFunction<T>(name, data, token);
}

export const getOrders = () => call<{ orders: Order[]; more: boolean }>("getAllOrders", { limit: 500 });
export const getSignups = () => call<{ signups: Signup[] }>("getSignups");
export const updateOrder = (data: { orderId: string; status: Fulfilment; courier: string; tracking_number: string }) =>
  call<{ ok: true }>("updateOrderStatus", data);
export const removePhoto = (orderId: string, path: string) => call<{ ok: true }>("removeOrderPhoto", { orderId, path });

export const PHOTO_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
export const PHOTO_MAX_BYTES = 8 * 1024 * 1024;

/** Uploads the file, then records it on the order. */
export async function addPhoto(orderId: string, file: File): Promise<Photo> {
  const path = `orders/${orderId}/photos/${Date.now()}.${PHOTO_TYPES[file.type]}`;
  const target = ref(services().storage, path);
  await uploadBytes(target, file, { contentType: file.type });
  const photo = { path, url: await getDownloadURL(target) };
  await call("addOrderPhoto", { orderId, ...photo });
  return photo;
}

/** One plain sentence for the person at the screen. */
export function errorText(err: unknown): string {
  if (err instanceof BackendError) return err.message;
  const code = (err as { code?: string } | null)?.code ?? "";
  if (code === "storage/unauthorized") return "This account can't upload photos.";
  if (code.startsWith("storage/")) return "The photo didn't upload. Check your connection and try again.";
  return "Something went wrong. Please try again.";
}
