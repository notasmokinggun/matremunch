/**
 * The site is static (GitHub Pages). Everything that needs a server runs as
 * Firebase Cloud Functions in functions/: orders, the Razorpay webhook,
 * signups and the admin page's backend.
 *
 * NEXT_PUBLIC_FIREBASE_CONFIG connects the two. It is the web app's config from
 * the Firebase console, as one line of JSON, set at build time. It is not a
 * secret: it only names the project. Until it is set, signups log to the
 * console in development and are refused in production, checkout stays closed
 * and the admin page says it isn't connected.
 */
export type FirebaseConfig = {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  appId?: string;
};

function readConfig(): FirebaseConfig | null {
  const raw = process.env.NEXT_PUBLIC_FIREBASE_CONFIG;
  // next.config.ts has already refused a build with broken JSON here.
  return raw ? (JSON.parse(raw) as FirebaseConfig) : null;
}

export const firebaseConfig = readConfig();

/** "true" points everything at the local Firebase emulators (see README). */
export const EMULATORS = process.env.NEXT_PUBLIC_FIREBASE_EMULATORS === "true";

/** Must match setGlobalOptions in functions/index.js. */
const REGION = "asia-south1";

export const FUNCTIONS_URL = !firebaseConfig
  ? ""
  : EMULATORS
    ? `http://127.0.0.1:5001/${firebaseConfig.projectId}/${REGION}`
    : `https://${REGION}-${firebaseConfig.projectId}.cloudfunctions.net`;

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
export async function callFunction<T>(
  name: string,
  data: unknown,
  /** A signed-in admin's Firebase token, for the functions that ask for one. */
  idToken?: string,
): Promise<T> {
  if (!FUNCTIONS_URL) throw new BackendError("The backend is not set up yet.", "NOT_CONFIGURED");

  let res: Response;
  try {
    res = await fetch(`${FUNCTIONS_URL}/${name}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        ...(idToken && { authorization: `Bearer ${idToken}` }),
      },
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
