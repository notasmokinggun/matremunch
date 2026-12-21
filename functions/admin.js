/**
 * Matre Munch — the admin page's backend (matre-munch.com/admin)
 * ─────────────────────────────────────────────────────────────────────────
 * Who is an admin: anyone signed in with Google whose email has a document in
 * the Firestore collection `admins`, with the email in lower case as the
 * document's id (admins/name@gmail.com, any field). Add or remove people in
 * the Firebase console; nothing needs redeploying. The same list guards photo
 * uploads (storage.rules), and it keeps the emails out of this public code.
 *
 * The page itself is public, like any static page. These functions are what
 * keep the orders private: each one checks the list before it answers.
 *
 * Payment statuses (pending, paid, failed, refunded, amount_mismatch_flagged)
 * come from Razorpay through the webhook. An admin only moves a paid order
 * along: paid → packing → shipped → delivered. Refunds are made in Razorpay,
 * and the webhook records them here.
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const { getStorage } = require('firebase-admin/storage');

/** What an admin can set. 'paid' reads as "To pack" on the page. */
const FULFILMENT = ['paid', 'packing', 'shipped', 'delivered'];
const MAX_PHOTOS = 12;

const db = () => getFirestore();
const now = () => FieldValue.serverTimestamp();
const millis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : null);
const text = (v, max) => String(v == null ? '' : v).replace(/\s+/g, ' ').trim().slice(0, max);

/** Resolves with the admin's email, or refuses the call. */
async function assertAdmin(request) {
  const token = request.auth && request.auth.token;
  if (!token) throw new HttpsError('unauthenticated', 'Sign in with Google first.');
  const email = String(token.email || '').toLowerCase();
  if (!email || email.includes('/') || token.email_verified !== true) {
    throw new HttpsError('permission-denied', 'This account is not a Matre Munch admin.');
  }
  const entry = await db().collection('admins').doc(email).get();
  if (!entry.exists) throw new HttpsError('permission-denied', 'This account is not a Matre Munch admin.');
  return email;
}

function orderRef(orderId) {
  if (typeof orderId !== 'string' || !/^order_[A-Za-z0-9]{1,40}$/.test(orderId)) {
    throw new HttpsError('invalid-argument', 'Missing or invalid order number.');
  }
  return db().collection('orders').doc(orderId);
}

/** Only what the page shows, with times as plain numbers. */
function toOrder(doc) {
  const o = doc.data();
  return {
    id: doc.id,
    status: o.status || 'pending',
    items: o.items || [],
    customer: o.customer || {},
    amount_paise: o.amount_paise || 0,
    payment_id: o.razorpay_payment_id || null,
    refunded_paise: o.refunded_paise || 0,
    failure_reason: o.failure_reason || null,
    courier: o.courier || '',
    tracking_number: o.tracking_number || '',
    photos: o.photos || [],
    created_at: millis(o.created_at),
    paid_at: millis(o.paid_at),
    updated_at: millis(o.updated_at),
    updated_by: o.updated_by || null,
  };
}

// ─────────────────────────────────────────────────────────────────────────
// getAllOrders — every order, newest first (200 unless asked, at most 500).
// ─────────────────────────────────────────────────────────────────────────
exports.getAllOrders = onCall(async (request) => {
  await assertAdmin(request);
  const limit = Math.min(Math.max(Math.trunc(Number(request.data && request.data.limit)) || 200, 1), 500);
  const snap = await db().collection('orders').orderBy('created_at', 'desc').limit(limit).get();
  return { orders: snap.docs.map(toOrder), more: snap.size === limit };
});

// ─────────────────────────────────────────────────────────────────────────
// updateOrderStatus — moves a paid order along, with courier and tracking.
// ─────────────────────────────────────────────────────────────────────────
exports.updateOrderStatus = onCall(async (request) => {
  const email = await assertAdmin(request);
  const { orderId, status, courier, tracking_number } = request.data || {};
  const ref = orderRef(orderId);
  if (!FULFILMENT.includes(status)) throw new HttpsError('invalid-argument', 'Unknown order status.');

  await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'That order no longer exists.');
    // Checked here, not only on the page: an unpaid or refunded order never ships.
    if (!FULFILMENT.includes(snap.data().status)) {
      throw new HttpsError('failed-precondition', 'Only a paid order can be packed or shipped.');
    }
    tx.update(ref, {
      status,
      courier: text(courier, 60),
      tracking_number: text(tracking_number, 60),
      updated_at: now(),
      updated_by: email,
    });
  });
  return { ok: true };
});

// ─────────────────────────────────────────────────────────────────────────
// addOrderPhoto / removeOrderPhoto — the page uploads the file to Storage
// (storage.rules lets only admins in), then records it on the order here.
// ─────────────────────────────────────────────────────────────────────────
function photoPath(orderId, path) {
  const ok = typeof path === 'string' && path.startsWith(`orders/${orderId}/photos/`) &&
    /^[A-Za-z0-9._-]{1,120}$/.test(path.slice(`orders/${orderId}/photos/`.length));
  if (!ok) throw new HttpsError('invalid-argument', 'That photo does not belong to this order.');
  return path;
}

exports.addOrderPhoto = onCall(async (request) => {
  const email = await assertAdmin(request);
  const { orderId, path, url } = request.data || {};
  const ref = orderRef(orderId);
  photoPath(orderId, path);
  let host = '';
  try {
    host = new URL(url).host;
  } catch {
    // Refused below.
  }
  const local = process.env.FUNCTIONS_EMULATOR === 'true' && /^(127\.0\.0\.1|localhost):/.test(host);
  if (host !== 'firebasestorage.googleapis.com' && !local) {
    throw new HttpsError('invalid-argument', 'That is not an uploaded photo.');
  }

  await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'That order no longer exists.');
    const photos = (snap.data().photos || []).filter((p) => p.path !== path);
    if (photos.length >= MAX_PHOTOS) {
      throw new HttpsError('failed-precondition', `An order can have up to ${MAX_PHOTOS} photos.`);
    }
    tx.update(ref, { photos: [...photos, { path, url }], updated_at: now(), updated_by: email });
  });
  return { ok: true };
});

exports.removeOrderPhoto = onCall(async (request) => {
  const email = await assertAdmin(request);
  const { orderId, path } = request.data || {};
  const ref = orderRef(orderId);
  photoPath(orderId, path);

  await db().runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError('not-found', 'That order no longer exists.');
    tx.update(ref, {
      photos: (snap.data().photos || []).filter((p) => p.path !== path),
      updated_at: now(),
      updated_by: email,
    });
  });
  // The order no longer shows it; the file goes too. A failure here only leaves an unused file.
  await getStorage().bucket().file(path).delete({ ignoreNotFound: true })
    .catch((err) => console.error(`Could not delete ${path}:`, err));
  return { ok: true };
});

// ─────────────────────────────────────────────────────────────────────────
// getSignups — the "tell me when it's on sale" emails, latest first.
// ─────────────────────────────────────────────────────────────────────────
exports.getSignups = onCall(async (request) => {
  await assertAdmin(request);
  const snap = await db().collection('signups').orderBy('updated_at', 'desc').limit(2000).get();
  return {
    signups: snap.docs.map((doc) => {
      const s = doc.data();
      return {
        email: s.email || doc.id,
        interests: s.interests || [],
        wants: s.wants || null,
        created_at: millis(s.created_at),
      };
    }),
  };
});
