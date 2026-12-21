import type { Order } from "@/lib/admin";

const zone = { timeZone: "Asia/Kolkata" } as const;
const day = new Intl.DateTimeFormat("en-IN", { ...zone, day: "numeric", month: "short", year: "numeric" });
const dayTime = new Intl.DateTimeFormat("en-IN", {
  ...zone, day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true,
});
export const fmtDay = (ms: number | null) => (ms ? day.format(ms) : "–");
export const fmtTime = (ms: number | null) => (ms ? dayTime.format(ms) : "–");

export const money = (paise: number) =>
  `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: paise % 100 ? 2 : 0 })}`;

/** The number the customer was shown: Razorpay's order id without its prefix. */
export const orderNo = (id: string) => id.replace(/^order_/, "");

/** No-break spaces keep "2 ×" and "1 kg" whole when the line wraps. */
export const itemsLine = (o: Order) =>
  o.items.map((i) => `${i.qty}\u00a0× ${i.name}, ${i.label.replace(" ", "\u00a0")}`).join("; ");
