"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CloseIcon } from "@/components/Icons";
import { StatusTag } from "@/components/admin/AdminApp";
import { fmtDay, fmtTime, money, orderNo } from "@/components/admin/format";
import {
  addPhoto, errorText, FULFILMENT, isPaid, PHOTO_MAX_BYTES, PHOTO_TYPES, removePhoto, STATUSES, updateOrder,
  type Fulfilment, type Order,
} from "@/lib/admin";

type Props = { order: Order; onChange: (o: Order) => void; onClose: () => void };
type Note = { text: string; bad?: boolean };

export function OrderPanel({ order, onChange, onClose }: Props) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const c = order.customer;
  const address = [c.address, c.city, [c.state, c.pincode].filter(Boolean).join(" ")].filter(Boolean).join(", ");

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    dialog.addEventListener("close", onClose);
    return () => dialog.removeEventListener("close", onClose);
  }, [onClose]);

  return (
    <dialog
      ref={ref}
      className="panel"
      aria-labelledby={`${id}-title`}
      // A click on the backdrop lands on the dialog itself, never on its contents.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
    >
      <div className="panel__in">
        <div className="panel__head">
          <div>
            <h2 id={`${id}-title`} className="panel__title">{c.name || "Order"}</h2>
            <p className="panel__sub">{orderNo(order.id)}, {fmtTime(order.created_at)}</p>
          </div>
          <button type="button" className="checkout__close" onClick={() => ref.current?.close()} aria-label="Close order">
            <CloseIcon className="checkout__close-icon" />
          </button>
        </div>

        <section className="panel__part" aria-labelledby={`${id}-status`}>
          <h3 id={`${id}-status`} className="panel__h">Status</h3>
          {isPaid(order.status) ? <StatusForm order={order} status={order.status} onChange={onChange} /> : <PaymentState order={order} />}
        </section>

        <section className="panel__part" aria-labelledby={`${id}-to`}>
          <div className="panel__h-row">
            <h3 id={`${id}-to`} className="panel__h">Deliver to</h3>
            <CopyButton text={[c.name, address, c.phone && `+91 ${c.phone}`].filter(Boolean).join("\n")} label="Copy for label" />
          </div>
          <address className="panel__address">
            {c.name}
            <br />
            {address}
          </address>
          <p className="panel__contact">
            {c.phone && <a className="link" href={`tel:+91${c.phone}`}>+91 {c.phone}</a>}
            {c.email && <a className="link" href={`mailto:${c.email}`}>{c.email}</a>}
          </p>
        </section>

        <section className="panel__part" aria-labelledby={`${id}-items`}>
          <h3 id={`${id}-items`} className="panel__h">Order</h3>
          <dl className="panel__rows">
            {order.items.map((i) => (
              <div key={`${i.product}-${i.pack}`}>
                <dt>{i.qty} × {i.name}, {i.label}</dt>
                <dd>{money(i.line_amount_paise)}</dd>
              </div>
            ))}
            <div className="panel__total"><dt>Total</dt><dd>{money(order.amount_paise)}</dd></div>
            {order.refunded_paise > 0 && <div><dt>Refunded</dt><dd>−{money(order.refunded_paise)}</dd></div>}
            {order.paid_at && <div><dt>Paid</dt><dd>{fmtTime(order.paid_at)}</dd></div>}
          </dl>
          {order.payment_id && (
            <p className="panel__hint">
              Payment {order.payment_id}.{" "}
              <a className="link" href={`https://dashboard.razorpay.com/app/payments/${order.payment_id}`} target="_blank" rel="noopener noreferrer">
                Open in Razorpay
              </a>{" "}
              to refund it.
            </p>
          )}
        </section>

        <Photos order={order} onChange={onChange} />

        {order.updated_by && <p className="panel__hint">Last changed by {order.updated_by}, {fmtDay(order.updated_at)}</p>}
      </div>
    </dialog>
  );
}

/** What to say about an order that can't be packed. */
function PaymentState({ order }: { order: Order }) {
  const text = {
    pending: "Not paid yet, so there's nothing to pack. It moves to To pack by itself once Razorpay confirms the money.",
    failed: `The payment didn't go through${order.failure_reason && order.failure_reason !== "unknown" ? `: ${order.failure_reason}` : ""}. The customer can still try again.`,
    refunded: "The money went back to the customer. If the parcel hasn't left yet, don't send it.",
    amount_mismatch_flagged: "The amount paid doesn't match the order. Check the payment in Razorpay and refund it before sending anything.",
  }[order.status as "pending" | "failed" | "refunded" | "amount_mismatch_flagged"];
  return (
    <>
      <StatusTag status={order.status} />
      <p className="panel__state">{text}</p>
    </>
  );
}

function StatusForm({ order, status, onChange }: { order: Order; status: Fulfilment; onChange: Props["onChange"] }) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>({ text: "" });

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    const next = {
      status: String(form.get("status")) as Fulfilment,
      courier: String(form.get("courier")).trim(),
      tracking_number: String(form.get("tracking")).trim(),
    };
    setBusy(true);
    setNote({ text: "" });
    try {
      await updateOrder({ orderId: order.id, ...next });
      onChange({ ...order, ...next });
      setNote({ text: "Saved." });
    } catch (err) {
      console.error("[admin] update failed", err);
      setNote({ text: `Not saved. ${errorText(err)}`, bad: true });
    }
    setBusy(false);
  };

  return (
    <form className="panel__form" onSubmit={onSubmit}>
      <fieldset className="steps" disabled={busy}>
        <legend className="sr-only">Order status</legend>
        {FULFILMENT.map((s) => (
          <label key={s} className="step">
            <input type="radio" name="status" value={s} defaultChecked={s === status} className="step__input" />
            <span>{STATUSES[s]}</span>
          </label>
        ))}
      </fieldset>
      <div className="panel__pair">
        <div className="field">
          <label htmlFor={`${id}-courier`} className="field__label">Courier</label>
          <input id={`${id}-courier`} name="courier" className="field__input" defaultValue={order.courier} maxLength={60} autoComplete="off" />
        </div>
        <div className="field">
          <label htmlFor={`${id}-tracking`} className="field__label">Tracking number</label>
          <input id={`${id}-tracking`} name="tracking" className="field__input" defaultValue={order.tracking_number} maxLength={60} autoComplete="off" spellCheck={false} />
        </div>
      </div>
      <div className="panel__save">
        <button type="submit" className="btn btn--roast btn--sm" aria-disabled={busy || undefined}>{busy ? "Saving…" : "Save"}</button>
        <p className={note.bad ? "panel__note panel__note--bad" : "panel__note"} role="status">{note.text}</p>
      </div>
    </form>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [said, setSaid] = useState("");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setSaid("Copied");
    } catch {
      setSaid("Couldn't copy");
    }
    setTimeout(() => setSaid(""), 2000);
  };
  return (
    <button type="button" className="desk-btn desk-btn--quiet" onClick={copy}>
      <span aria-live="polite">{said || label}</span>
    </button>
  );
}

function Photos({ order, onChange }: Pick<Props, "order" | "onChange">) {
  const id = useId();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<Note>({ text: "" });
  const [over, setOver] = useState(false);

  const run = async (work: () => Promise<Order>, done: string) => {
    setBusy(true);
    setNote({ text: "" });
    try {
      onChange(await work());
      setNote({ text: done });
    } catch (err) {
      console.error("[admin] photo change failed", err);
      setNote({ text: errorText(err), bad: true });
    }
    setBusy(false);
  };

  const add = (file: File | undefined) => {
    if (!file || busy) return;
    if (!PHOTO_TYPES[file.type]) return setNote({ text: "Choose a JPG, PNG or WebP photo.", bad: true });
    if (file.size >= PHOTO_MAX_BYTES) return setNote({ text: "That photo is over 8 MB. Choose a smaller one.", bad: true });
    void run(async () => ({ ...order, photos: [...order.photos, await addPhoto(order.id, file)] }), "Photo added.");
  };

  return (
    <section className="panel__part" aria-labelledby={`${id}-h`}>
      <h3 id={`${id}-h`} className="panel__h">Parcel photos</h3>
      {order.photos.length > 0 && (
        <ul className="photos">
          {order.photos.map((p, i) => (
            <li key={p.path} className="photos__item">
              <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Open photo ${i + 1}`}>
                <Image src={p.url} alt={`Parcel photo ${i + 1}`} fill unoptimized className="photos__img" />
              </a>
              <button
                type="button"
                className="photos__remove"
                aria-label={`Remove photo ${i + 1}`}
                aria-disabled={busy || undefined}
                onClick={() => {
                  if (busy || !window.confirm("Remove this photo? It can't be brought back.")) return;
                  void run(async () => {
                    await removePhoto(order.id, p.path);
                    return { ...order, photos: order.photos.filter((x) => x.path !== p.path) };
                  }, "Photo removed.");
                }}
              >
                <CloseIcon className="photos__x" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <label
        className="drop"
        data-over={over || undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files[0]); }}
      >
        <input
          type="file"
          accept={Object.keys(PHOTO_TYPES).join(",")}
          className="drop__input"
          disabled={busy}
          onChange={(e) => { add(e.target.files?.[0]); e.target.value = ""; }}
        />
        {busy ? "Working…" : "Add a photo of the packed parcel"}
      </label>
      <p className={note.bad ? "panel__note panel__note--bad" : "panel__note"} role="status">{note.text}</p>
    </section>
  );
}
