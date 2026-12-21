/**
 * Matre Munch — Cloud Functions
 * ─────────────────────────────────────────────────────────────────────────
 * The website is static (GitHub Pages), so everything that needs a server
 * lives here, on the same pattern as Canvas Theory:
 *
 * 1. createOrder: the browser sends what was picked (product, pack, qty) and
 *    the delivery address, never a price. The price comes from catalog.json,
 *    and Razorpay is asked for an Order of exactly that amount. Razorpay then
 *    refuses any payment that does not match the order, so editing the page
 *    cannot change what is charged.
 * 2. razorpayWebhook (webhooks.js): Razorpay calls it server-to-server. The
 *    HMAC signature is checked, then the order is marked 'paid'. This is the
 *    only place an order is ever marked paid.
 * 3. subscribe: the "tell me when it's on sale" email signups.
 * 4. admin.js: the admin page's orders, statuses, photos and signups.
 *
 * Checkout is a guest checkout: no sign-in, the order is identified by its
 * Razorpay order id, and Firestore is closed to browsers (firestore.rules).
 *
 * DEPLOY (from the repository root, with the Firebase CLI):
 *   firebase use <your-project-id>
 *   firebase functions:secrets:set RAZORPAY_KEY_ID
 *   firebase functions:secrets:set RAZORPAY_KEY_SECRET
 *   firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
 *   firebase deploy --only functions,firestore,storage
 */

const { onCall, HttpsError } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { setGlobalOptions } = require('firebase-functions/v2');
const { initializeApp } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const Razorpay = require('razorpay');
const catalog = require('./catalog.json');

initializeApp();
const db = getFirestore();

// The site calls https://asia-south1-<project>.cloudfunctions.net/<name>;
// src/lib/backend.ts uses the same region.
setGlobalOptions({ region: 'asia-south1', maxInstances: 10 });

const RAZORPAY_KEY_ID = defineSecret('RAZORPAY_KEY_ID');
const RAZORPAY_KEY_SECRET = defineSecret('RAZORPAY_KEY_SECRET');

// Matches the quantity stepper on the product page (1 to 20 packs).
const MAX_QTY = 20;

const INDIAN_MOBILE = /^[6-9]\d{9}$/;
const PINCODE = /^[1-9]\d{5}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value, max) {
  return String(value == null ? '' : value).replace(/\s+/g, ' ').trim().slice(0, max);
}

/** The price of one pack in paise, from catalog.json. Never from the browser. */
function unitPricePaise(product, packId) {
  const slug = String(product || '').trim().toLowerCase();
  const entry = Object.hasOwn(catalog, slug) ? catalog[slug] : undefined;
  const pack = entry && entry.packs.find((p) => p.id === packId);
  if (!pack) {
    console.error('unitPricePaise: unknown product or pack', { product, packId });
    throw new HttpsError('invalid-argument', 'That pack is not on sale.');
  }
  return { entry, pack, paise: pack.price * 100 };
}

// ─────────────────────────────────────────────────────────────────────────
// createOrder — the site POSTs { data: { items, customer } } to
// /createOrder (the callable protocol) and gets back
// { order_id, amount, currency, key_id } to open Razorpay Checkout with.
// ─────────────────────────────────────────────────────────────────────────
exports.createOrder = onCall(
  { secrets: [RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET] },
  async (request) => {
    const { items, customer } = request.data || {};

    if (!Array.isArray(items) || items.length === 0 || items.length > 10 || !customer) {
      throw new HttpsError('invalid-argument', 'Missing items or delivery details.');
    }

    const c = {
      name: clean(customer.name, 80),
      phone: clean(customer.phone, 10),
      email: clean(customer.email, 254).toLowerCase(),
      address: clean(customer.address, 300),
      city: clean(customer.city, 80),
      pincode: clean(customer.pincode, 6),
      state: clean(customer.state, 60),
    };
    for (const field of ['name', 'phone', 'email', 'address', 'city', 'pincode', 'state']) {
      if (!c[field]) throw new HttpsError('invalid-argument', `Missing delivery field: ${field}`);
    }
    if (!INDIAN_MOBILE.test(c.phone)) throw new HttpsError('invalid-argument', 'Invalid Indian mobile number.');
    if (!PINCODE.test(c.pincode)) throw new HttpsError('invalid-argument', 'Invalid pincode.');
    if (!EMAIL.test(c.email)) throw new HttpsError('invalid-argument', 'Invalid email address.');

    const lines = items.map((item) => {
      const qty = Math.trunc(Number(item && item.qty));
      if (!Number.isFinite(qty) || qty < 1 || qty > MAX_QTY) {
        throw new HttpsError('invalid-argument', `Quantity must be between 1 and ${MAX_QTY}.`);
      }
      const { entry, pack, paise } = unitPricePaise(item.product, item.pack);
      return {
        product: String(item.product).trim().toLowerCase(),
        name: entry.name,
        pack: pack.id,
        label: pack.label,
        qty,
        unit_amount_paise: paise,
        line_amount_paise: paise * qty,
      };
    });

    const amount = lines.reduce((sum, l) => sum + l.line_amount_paise, 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      throw new HttpsError('invalid-argument', 'Order total must be greater than zero.');
    }

    const rzp = new Razorpay({ key_id: RAZORPAY_KEY_ID.value(), key_secret: RAZORPAY_KEY_SECRET.value() });
    let order;
    try {
      order = await rzp.orders.create({
        amount,
        currency: 'INR',
        receipt: `mm_${Date.now()}`,
        notes: {
          items: lines.map((l) => `${l.qty}x ${l.name} ${l.label}`).join(', ').slice(0, 250),
          phone: c.phone,
          pincode: c.pincode,
        },
      });
    } catch (err) {
      console.error('Razorpay order creation failed:', (err && err.error) || err);
      throw new HttpsError('internal', 'Checkout could not start. Please try again in a minute.');
    }

    await db.collection('orders').doc(order.id).set({
      order_id: order.id,
      items: lines,
      customer: c,
      amount_paise: amount,
      currency: 'INR',
      status: 'pending',
      created_at: FieldValue.serverTimestamp(),
    });

    return { order_id: order.id, amount, currency: 'INR', key_id: RAZORPAY_KEY_ID.value() };
  }
);

// ─────────────────────────────────────────────────────────────────────────
// subscribe — "tell me when it's on sale". One document per email, so a
// second signup adds to the snacks they asked about instead of duplicating.
// ─────────────────────────────────────────────────────────────────────────
const SIGNUP_SOURCES = new Set(['home', 'checkout', 'atta-biscuits', 'ragi-chips', 'makhana', 'namkeen']);
const SNACKS = new Set(['atta-biscuits', 'ragi-chips', 'makhana', 'namkeen']);

exports.subscribe = onCall(async (request) => {
  const d = request.data || {};
  const email = clean(d.email, 254).toLowerCase();
  if (!EMAIL.test(email)) throw new HttpsError('invalid-argument', 'Invalid email address.');

  const interests = (Array.isArray(d.interests) ? d.interests : [])
    .map((s) => String(s))
    .filter((s) => SNACKS.has(s))
    .slice(0, 4);
  if (interests.length === 0) throw new HttpsError('invalid-argument', 'Pick at least one snack.');
  const source = SIGNUP_SOURCES.has(d.source) ? d.source : 'home';

  const entry = {
    email,
    interests: FieldValue.arrayUnion(...interests),
    sources: FieldValue.arrayUnion(source),
    updated_at: FieldValue.serverTimestamp(),
  };
  if (d.wants && typeof d.wants === 'object') {
    const qty = Math.trunc(Number(d.wants.quantity));
    const pack = clean(d.wants.pack, 20);
    if (pack && qty >= 1 && qty <= MAX_QTY) entry.wants = { pack, quantity: qty };
  }

  const ref = db.collection('signups').doc(email);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    tx.set(ref, snap.exists ? entry : { ...entry, created_at: FieldValue.serverTimestamp() }, { merge: true });
  });
  return { ok: true };
});

// The Razorpay webhook and the admin functions live in their own files; export them from here.
exports.razorpayWebhook = require('./webhooks').razorpayWebhook;
Object.assign(exports, require('./admin'));
