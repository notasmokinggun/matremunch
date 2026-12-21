/**
 * Matre Munch — Razorpay webhook
 * ─────────────────────────────────────────────────────────────────────────
 * Razorpay calls this endpoint server-to-server when a payment is captured,
 * fails or is refunded. It is the ONLY place an order is marked 'paid'. The
 * thank-you the shopper sees in the browser is a courtesy, never proof that
 * money moved: they can close the tab right after paying.
 *
 * Every request is checked against an HMAC-SHA256 signature made with the
 * webhook secret, so nobody can POST a fake "payment.captured".
 *
 * SETUP:
 *   1. Razorpay Dashboard → Settings → Webhooks → Add New Webhook
 *   2. URL: https://asia-south1-<project-id>.cloudfunctions.net/razorpayWebhook
 *   3. Active events: payment.captured, payment.failed, refund.processed
 *   4. Copy the webhook secret and run:
 *      firebase functions:secrets:set RAZORPAY_WEBHOOK_SECRET
 */

const { onRequest } = require('firebase-functions/v2/https');
const { defineSecret } = require('firebase-functions/params');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');
const crypto = require('crypto');

const RAZORPAY_WEBHOOK_SECRET = defineSecret('RAZORPAY_WEBHOOK_SECRET');

function verifySignature(rawBody, signature, secret) {
  const expected = Buffer.from(crypto.createHmac('sha256', secret).update(rawBody).digest('hex'), 'hex');
  const given = Buffer.from(String(signature || ''), 'hex');
  // Constant-time comparison, so the check leaks nothing through timing.
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

exports.razorpayWebhook = onRequest(
  { secrets: [RAZORPAY_WEBHOOK_SECRET] },
  async (req, res) => {
    if (req.method !== 'POST') {
      res.status(405).send('Method not allowed');
      return;
    }

    // Sign the raw bytes: a re-serialised req.body can differ and fail the check.
    const signature = req.headers['x-razorpay-signature'];
    if (!signature || !req.rawBody) {
      res.status(400).send('Missing signature');
      return;
    }
    if (!verifySignature(req.rawBody, signature, RAZORPAY_WEBHOOK_SECRET.value())) {
      console.warn('Webhook rejected: signature mismatch');
      res.status(400).send('Invalid signature');
      return;
    }

    const event = req.body || {};
    const db = getFirestore();
    const now = FieldValue.serverTimestamp();

    try {
      switch (event.event) {
        case 'payment.captured': {
          const payment = event.payload.payment.entity;
          const ref = db.collection('orders').doc(payment.order_id);
          await db.runTransaction(async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists) {
              console.error(`Webhook for unknown order: ${payment.order_id}`);
              return;
            }
            const order = snap.data();
            // Razorpay can send an event twice, or late. An order that already has its payment
            // keeps the status it has since moved on to (packing, shipped, refunded).
            if (order.razorpay_payment_id) return;
            // Defence in depth: the captured amount must match the price set in createOrder.
            if (payment.amount !== order.amount_paise) {
              console.error(`Amount mismatch on ${payment.order_id}: expected ${order.amount_paise}, got ${payment.amount}`);
              tx.update(ref, { status: 'amount_mismatch_flagged', razorpay_payment_id: payment.id, updated_at: now });
              return;
            }
            tx.update(ref, { status: 'paid', razorpay_payment_id: payment.id, paid_at: now });
            console.log(`Order ${payment.order_id} paid (payment ${payment.id})`);
          });
          break;
        }

        case 'payment.failed': {
          const payment = event.payload.payment.entity;
          if (!payment.order_id) break;
          const ref = db.collection('orders').doc(payment.order_id);
          // One order can take several tries, and a failure can arrive after the try that
          // worked. In a transaction, so it never overwrites an order that is already paid.
          await db.runTransaction(async (tx) => {
            const snap = await tx.get(ref);
            if (!snap.exists || !['pending', 'failed'].includes(snap.data().status)) return;
            tx.update(ref, {
              status: 'failed',
              failure_reason: payment.error_description || 'unknown',
              failed_at: now,
            });
          });
          break;
        }

        case 'refund.processed': {
          const refund = event.payload.refund.entity;
          // A refund names its payment; find the order that payment paid for.
          const snap = await db.collection('orders')
            .where('razorpay_payment_id', '==', refund.payment_id)
            .limit(1)
            .get();
          if (snap.empty) break;
          const order = snap.docs[0].data();
          // The event also carries the payment, with the total refunded so far. A part refund
          // is recorded, but the order carries on; only a full one marks it refunded.
          const payment = event.payload.payment && event.payload.payment.entity;
          const total = Math.max(order.refunded_paise || 0, (payment && payment.amount_refunded) || refund.amount || 0);
          await snap.docs[0].ref.update({
            refund_id: refund.id,
            refunded_paise: total,
            refunded_at: now,
            // Against what was actually paid, which differs from the price on a flagged order.
            ...(total >= ((payment && payment.amount) || order.amount_paise) && { status: 'refunded' }),
          });
          break;
        }

        default:
          console.log(`Unhandled webhook event: ${event.event}`);
      }
      // 200 once verified and handled; Razorpay retries anything else.
      res.status(200).send('OK');
    } catch (err) {
      console.error('Webhook processing error:', err);
      // A 500 makes Razorpay retry, which is right for a passing Firestore error.
      res.status(500).send('Internal error');
    }
  }
);
