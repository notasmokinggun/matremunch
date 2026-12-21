/**
 * The site is static (GitHub Pages). Everything that needs a server runs as
 * Firebase Cloud Functions in functions/: createOrder, subscribe and the
 * Razorpay webhook.
 *
 * NEXT_PUBLIC_FUNCTIONS_URL is their base URL, set at build time, e.g.
 * https://asia-south1-matre-munch.cloudfunctions.net
 * Until it is set, signups log to the console in development and are refused
 * in production, and checkout stays closed.
 */
export const FUNCTIONS_URL = (process.env.NEXT_PUBLIC_FUNCTIONS_URL ?? "").trim().replace(/\/+$/, "");

export class BackendError extends Error {
  constructor(
    message: string,
    /** The callable status, e.g. "INVALID_ARGUMENT", "INTERNAL", or "NOT_CONFIGURED". */
    readonly status: string,
  ) {
    super(message);
    this.name = "BackendError";
  }
}

/**
 * Calls a Firebase callable function over plain HTTPS, so the page loads no
 * Firebase SDK: POST {"data": …}, answer {"result": …} or {"error": {…}}.
 */
export async function callFunction<T>(name: string, data: unknown): Promise<T> {
  if (!FUNCTIONS_URL) throw new BackendError("The backend is not set up yet.", "NOT_CONFIGURED");

  let res: Response;
  try {
    res = await fetch(`${FUNCTIONS_URL}/${name}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data }),
    });
  } catch {
    throw new BackendError("Couldn't reach Matre Munch. Check your connection and try again.", "NETWORK");
  }

  const body: { result?: T; error?: { message?: string; status?: string } } | null = await res
    .json()
    .catch(() => null);
  if (!res.ok || !body || body.error) {
    throw new BackendError(body?.error?.message ?? `The server answered ${res.status}.`, body?.error?.status ?? "INTERNAL");
  }
  return body.result as T;
}
