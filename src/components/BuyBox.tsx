"use client";

import { useCallback, useId, useState } from "react";
import { CheckoutDialog } from "@/components/CheckoutDialog";
import { MinusIcon, PlusIcon } from "@/components/Icons";
import { NotifyForm } from "@/components/NotifyForm";
import { per100g, rupees, type Product } from "@/config/site";
import { CHECKOUT_READY } from "@/lib/checkout";

type Props = {
  product: Product;
  /** "hero": pack choice and button on the home page. "full": the product page, with quantity. */
  variant: "hero" | "full";
};

export function BuyBox({ product, variant }: Props) {
  const id = useId();
  const [packId, setPackId] = useState(product.packs[0]?.id);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState<"" | "not-ready">("");
  // Bumped on every answer, so a repeat click replays the note's entrance.
  const [attempt, setAttempt] = useState(0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  // A fresh window on every Get now, even if Razorpay never handed the last one back.
  const [checkoutRun, setCheckoutRun] = useState(0);
  const closeCheckout = useCallback(() => setCheckoutOpen(false), []);
  const pack = product.packs.find((p) => p.id === packId) ?? product.packs[0];
  if (!pack) return null;

  const full = variant === "full";
  const total = pack.price * (full ? qty : 1);

  const onGet = () => {
    // Until Razorpay is switched on, Get now offers the email signup instead.
    if (CHECKOUT_READY) {
      setCheckoutRun((n) => n + 1);
      setCheckoutOpen(true);
      return;
    }
    setNote("not-ready");
    setAttempt((a) => a + 1);
  };

  return (
    <div className={`buy buy--${variant}`}>
      {full && (
        <p className="buy__price">
          <span className="buy__amount">{rupees(total)}</span>
          <span className="buy__for">
            {qty > 1 ? `for ${qty} × ${pack.label}` : `for ${pack.label}`}
          </span>
        </p>
      )}

      <fieldset className="buy__packs">
        <legend className={full ? "buy__legend" : "sr-only"}>Pack size</legend>
        {product.packs.map((p) => (
          <label key={p.id} className="pack">
            <input
              type="radio"
              name={`${id}-pack`}
              value={p.id}
              checked={p.id === pack.id}
              onChange={() => setPackId(p.id)}
              className="pack__input"
            />
            <span className="pack__size">{p.label}</span>
            <span className="pack__price">{rupees(p.price)}</span>
            {full && <span className="pack__unit">{per100g(p)} per 100 g</span>}
          </label>
        ))}
      </fieldset>

      <div className="buy__row">
        {full && (
          <div className="qty" role="group" aria-labelledby={`${id}-qty`}>
            <span id={`${id}-qty`} className="sr-only">
              Quantity
            </span>
            <button
              type="button"
              className="qty__btn"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
              aria-label="One fewer pack"
            >
              <MinusIcon className="qty__icon" />
            </button>
            <output className="qty__value" aria-live="polite">
              {qty}
            </output>
            <button
              type="button"
              className="qty__btn"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              disabled={qty >= 20}
              aria-label="One more pack"
            >
              <PlusIcon className="qty__icon" />
            </button>
          </div>
        )}
        <button
          type="button"
          className="btn btn--brass buy__go"
          onClick={onGet}
          aria-haspopup={CHECKOUT_READY ? "dialog" : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
        >
          Get now
        </button>
      </div>

      <p id={`${id}-note`} className="buy__note" aria-live="polite">
        {note === "not-ready" && (
          <span key={attempt} className="buy__note-text">
            Online ordering opens soon. Leave your email and we&rsquo;ll tell you the day it does.
          </span>
        )}
      </p>
      {note === "not-ready" && (
        <div className="buy__later">
          <NotifyForm
            source="checkout"
            interest={product.slug}
            tone="dark"
            autoFocus
            fields={{ pack: pack.id, qty: String(full ? qty : 1) }}
            doneText={`We'll email you the day you can order ${product.name.toLowerCase()} online.`}
          />
        </div>
      )}
      {checkoutOpen && (
        <CheckoutDialog
          key={checkoutRun}
          item={{
            product: product.slug,
            productName: product.name,
            packId: pack.id,
            packLabel: pack.label,
            quantity: full ? qty : 1,
            unitPrice: pack.price,
          }}
          onClose={closeCheckout}
        />
      )}
    </div>
  );
}
