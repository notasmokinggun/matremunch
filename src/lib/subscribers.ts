import { products, upcoming } from "@/config/site";
import { BackendError, callFunction, FUNCTIONS_URL } from "@/lib/backend";

export type NotifyState = {
  status: "idle" | "success" | "error";
  message?: string;
  /** Sent back on an error, so the form keeps what was typed and ticked. */
  email?: string;
  interests?: string[];
};

export type Subscriber = {
  email: string;
  interests: string[];
  /** The page the signup came from, e.g. "home" or "makhana". */
  source: string;
  /** From the "Get now" fallback: the pack and number they meant to order. */
  wants?: { pack: string; quantity: number };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const KNOWN = new Set<string>(products.map((p) => p.slug));
const SOURCES = new Set<string>(["home", "checkout", ...products.map((p) => p.slug)]);
const PACKS = new Set<string>(products.flatMap((p) => p.packs.map((k) => k.id)));

/**
 * The one place a signup is stored: the `subscribe` Cloud Function, which
 * keeps one Firestore document per email. Without the backend, development
 * logs the signup and production refuses it, so nothing is silently lost.
 */
export async function saveSubscriber(entry: Subscriber): Promise<void> {
  if (!FUNCTIONS_URL && process.env.NODE_ENV !== "production") {
    console.info("[signup]", entry);
    return;
  }
  await callFunction("subscribe", entry);
}

/** The signup form's action. Checks run here for quick answers; the function checks again. */
export async function subscribe(_prev: NotifyState, formData: FormData): Promise<NotifyState> {
  // Bots fill every field; people never see this one.
  if (String(formData.get("company") ?? "") !== "") {
    return { status: "success" };
  }

  const typed = String(formData.get("email") ?? "").trim().slice(0, 254);
  const email = typed.toLowerCase();
  const picked = formData
    .getAll("interest")
    .map(String)
    .filter((id) => KNOWN.has(id));

  if (!EMAIL.test(email)) {
    return {
      status: "error",
      message: "That email doesn't look right. Check it for a typo and try again.",
      email: typed,
      interests: picked,
    };
  }

  // A form with tick-boxes where every box was unticked: ask, rather than sign them up for all.
  if (formData.get("choose") === "1" && picked.length === 0) {
    return {
      status: "error",
      message: "Tick at least one snack so we know what to tell you about.",
      email: typed,
      interests: picked,
    };
  }

  const interests = picked.length ? picked : upcoming.map((p) => p.slug);
  const raw = String(formData.get("source") ?? "home");
  const source = SOURCES.has(raw) ? raw : "home";

  const pack = String(formData.get("pack") ?? "");
  const quantity = Number(formData.get("qty") ?? 0);
  const wants =
    PACKS.has(pack) && Number.isInteger(quantity) && quantity >= 1 && quantity <= 20
      ? { pack, quantity }
      : undefined;

  try {
    await saveSubscriber({ email, interests, source, ...(wants && { wants }) });
  } catch (err) {
    console.error("[signup] failed", err);
    const closed = err instanceof BackendError && err.status === "NOT_CONFIGURED";
    return {
      status: "error",
      message: closed
        ? "Signups aren't switched on yet. Please check back in a day or two."
        : "We couldn't save your email just now. Please try again in a minute.",
      email: typed,
      interests: picked,
    };
  }

  return { status: "success" };
}
