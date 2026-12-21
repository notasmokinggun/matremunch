import { BackendError, callFunction, FUNCTIONS_URL } from "@/lib/backend";

/**
 * Razorpay checkout, on the Canvas Theory pattern:
 *
 * 1. The browser sends what was picked and the delivery address to the
 *    createOrder Cloud Function (functions/index.js), never a price.
 * 2. The function prices it from functions/catalog.json and asks Razorpay for
 *    an order of exactly that amount, with the Matre Munch keys it holds as
 *    secrets. It answers with the order id and the public key id.
 * 3. Razorpay Checkout opens on that order id. Razorpay refuses any payment
 *    that does not match the order, so editing the page cannot change the price.
 * 4. Razorpay tells the razorpayWebhook function when the money is captured;
 *    only that marks the order paid.
 *
 * Checkout opens when NEXT_PUBLIC_FIREBASE_CONFIG is set and
 * NEXT_PUBLIC_CHECKOUT_OPEN is "true" at build time. Until then the Get now
 * button offers the email signup instead.
 */
export const CHECKOUT_READY = Boolean(FUNCTIONS_URL) && process.env.NEXT_PUBLIC_CHECKOUT_OPEN === "true";

export type CheckoutItem = {
  product: string;
  productName: string;
  packId: string;
  packLabel: string;
  quantity: number;
  /** Rupees for one pack. */
  unitPrice: number;
};

export type Customer = {
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  pincode: string;
  state: string;
};

export type OrderResult =
  | { ok: true; orderId: string; paymentId: string }
  | { ok: false; reason: "dismissed" }
  | { ok: false; reason: "failed"; message: string };

type CreatedOrder = { order_id: string; amount: number; currency: string; key_id: string };

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  image?: string;
  prefill: { name: string; email: string; contact: string };
  notes?: Record<string, string>;
  theme: { color: string };
  handler: (res: { razorpay_payment_id: string; razorpay_order_id: string }) => void;
  modal: { ondismiss: () => void };
};
type RazorpayInstance = { open: () => void; on: (event: string, cb: () => void) => void };
declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

let scriptLoad: Promise<void> | undefined;

/** Loads Razorpay's checkout.js once, the first time someone opens checkout. */
export function loadRazorpay(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("No window"));
  if (window.Razorpay) return Promise.resolve();
  scriptLoad ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => {
      scriptLoad = undefined;
      s.remove();
      reject(new Error("Razorpay did not load"));
    };
    document.head.append(s);
  });
  return scriptLoad;
}

/** Creates the order on the server, then opens Razorpay Checkout for it. */
export async function placeOrder(
  item: CheckoutItem,
  customer: Customer,
  /** Runs just before Razorpay's window opens, e.g. to close a modal that would sit on top of it. */
  beforeOpen?: () => void,
): Promise<OrderResult> {
  if (!CHECKOUT_READY) return { ok: false, reason: "failed", message: "Online ordering isn't open yet." };

  let order: CreatedOrder;
  try {
    const [created] = await Promise.all([
      callFunction<CreatedOrder>("createOrder", {
        items: [{ product: item.product, pack: item.packId, qty: item.quantity }],
        customer,
      }),
      loadRazorpay(),
    ]);
    order = created;
  } catch (err) {
    console.error("[checkout] could not start", err);
    const message =
      err instanceof BackendError && err.status === "INVALID_ARGUMENT"
        ? `${err.message} Check your details and try again.`
        : "Checkout didn't open. Please try again in a minute.";
    return { ok: false, reason: "failed", message };
  }

  const Razorpay = window.Razorpay;
  if (!Razorpay || !order?.order_id || !order.key_id) {
    return { ok: false, reason: "failed", message: "Checkout didn't open. Please try again in a minute." };
  }

  return new Promise<OrderResult>((resolve) => {
    const rzp = new Razorpay({
      key: order.key_id,
      order_id: order.order_id,
      amount: order.amount,
      currency: order.currency,
      name: "Matre Munch",
      description: `${item.quantity} × ${item.productName}, ${item.packLabel}`,
      prefill: { name: customer.name, email: customer.email, contact: customer.phone },
      theme: { color: "#c29a5f" },
      // A courtesy only: the webhook is what marks the order paid.
      handler: (res) => resolve({ ok: true, orderId: order.order_id, paymentId: res.razorpay_payment_id }),
      // Razorpay shows its own message when a card is declined and lets the shopper retry,
      // so only closing the window ends the attempt here.
      modal: { ondismiss: () => resolve({ ok: false, reason: "dismissed" }) },
    });
    beforeOpen?.();
    rzp.open();
  });
}
