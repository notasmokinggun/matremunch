"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CloseIcon } from "@/components/Icons";
import { rupees } from "@/config/site";
import { placeOrder, type CheckoutItem, type Customer } from "@/lib/checkout";

const STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu",
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
];

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** What each field needs, and what to say when it's missing. Order is the form's order. */
const RULES: [keyof Customer, (v: string) => boolean, string][] = [
  ["name", (v) => v.length >= 2, "Enter the name the parcel goes to."],
  ["phone", (v) => /^[6-9]\d{9}$/.test(v), "Enter a 10-digit mobile number."],
  ["email", (v) => EMAIL.test(v), "Enter an email address, like name@gmail.com."],
  ["address", (v) => v.length >= 8, "Enter the house number, street and area."],
  ["city", (v) => v.length >= 2, "Enter the town or city."],
  ["pincode", (v) => /^[1-9]\d{5}$/.test(v), "Enter the 6-digit pincode."],
  ["state", (v) => v.length > 0, "Choose the state."],
];

function readCustomer(form: HTMLFormElement): Customer {
  const get = (k: string) => String(new FormData(form).get(k) ?? "").replace(/\s+/g, " ").trim();
  return {
    name: get("name"),
    // Accept "+91 98765 43210", "098765 43210" and the like.
    phone: get("phone").replace(/\D/g, "").replace(/^(?:91|0)(?=\d{10}$)/, ""),
    email: get("email").toLowerCase(),
    address: get("address"),
    city: get("city"),
    pincode: get("pincode").replace(/\D/g, ""),
    state: get("state"),
  };
}

type Phase = "form" | "sending" | "paying" | "done";

type Props = {
  item: CheckoutItem;
  /** Called once the dialog has closed for good. */
  onClose: () => void;
};

export function CheckoutDialog({ item, onClose }: Props) {
  const id = useId();
  const ref = useRef<HTMLDialogElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const payRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const [phase, setPhase] = useState<Phase>("form");
  // Read in the close handler, which must not end checkout while Razorpay's window is up.
  const phaseRef = useRef<Phase>("form");
  const [errors, setErrors] = useState<Partial<Record<keyof Customer, string>>>({});
  const [notice, setNotice] = useState("");
  const [done, setDone] = useState<{ orderId: string; customer: Customer }>();
  const total = item.unitPrice * item.quantity;

  const go = (next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  };

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    // showModal focuses the first button (Close); start in the first field instead.
    nameRef.current?.focus();
    const onDialogClose = () => {
      if (phaseRef.current !== "paying") onClose();
    };
    dialog.addEventListener("close", onDialogClose);
    return () => dialog.removeEventListener("close", onDialogClose);
  }, [onClose]);

  useEffect(() => {
    if (phase === "done") doneRef.current?.focus();
  }, [phase]);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (phaseRef.current !== "form") return;
    const form = e.currentTarget;
    const customer = readCustomer(form);

    const found: Partial<Record<keyof Customer, string>> = {};
    for (const [key, ok, message] of RULES) if (!ok(customer[key])) found[key] = message;
    setErrors(found);
    const first = RULES.find(([key]) => found[key]);
    if (first) {
      setNotice("");
      (form.elements.namedItem(first[0]) as HTMLElement | null)?.focus();
      return;
    }

    setNotice("");
    go("sending");
    const res = await placeOrder(item, customer, () => {
      // Razorpay draws its own window; a modal dialog would sit on top of it and block it.
      go("paying");
      ref.current?.close();
    });

    if (!ref.current?.open) ref.current?.showModal();
    if (res.ok) {
      setDone({ orderId: res.orderId, customer });
      go("done");
      return;
    }
    go("form");
    payRef.current?.focus();
    setNotice(
      res.reason === "dismissed"
        ? "The payment window closed before paying, so nothing was charged. Pay when you're ready."
        : res.message,
    );
  };

  const field = (key: keyof Customer) => ({
    id: `${id}-${key}`,
    name: key,
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `${id}-${key}-error` : undefined,
    className: "field__input",
  });
  const error = (key: keyof Customer) =>
    errors[key] ? (
      <p id={`${id}-${key}-error`} className="field__error">
        {errors[key]}
      </p>
    ) : null;

  const busy = phase === "sending" || phase === "paying";

  return (
    <dialog ref={ref} className="checkout" aria-labelledby={`${id}-title`}>
      <div className="checkout__head">
        <h2 id={`${id}-title`} className="checkout__title">
          {phase === "done" ? "Order placed" : "Your order"}
        </h2>
        <button
          type="button"
          className="checkout__close"
          onClick={() => ref.current?.close()}
          aria-label="Close"
        >
          <CloseIcon className="checkout__close-icon" />
        </button>
      </div>

      <p className="checkout__line">
        <span>
          {item.quantity} × {item.productName}, {item.packLabel}
        </span>
        <span className="checkout__total">{rupees(total)}</span>
      </p>

      {phase === "done" && done ? (
        <div className="checkout__done" role="status">
          <p className="checkout__done-lede">
            Thank you, {done.customer.name.split(" ")[0]}. Your payment went through.
          </p>
          <dl className="checkout__facts">
            <div>
              <dt>Order number</dt>
              <dd className="checkout__ref">{done.orderId.replace(/^order_/, "")}</dd>
            </div>
            <div>
              <dt>Delivering to</dt>
              <dd>
                {done.customer.address}, {done.customer.city} {done.customer.pincode}, {done.customer.state}
              </dd>
            </div>
          </dl>
          <button type="button" className="btn btn--roast checkout__pay" onClick={() => ref.current?.close()} ref={doneRef}>
            Back to the shop
          </button>
        </div>
      ) : (
        <form className="checkout__form" onSubmit={onSubmit} noValidate>
          <fieldset className="checkout__fields" disabled={busy}>
            <legend className="checkout__legend">Delivery details</legend>

            <div className="field">
              <label htmlFor={`${id}-name`} className="field__label">Full name</label>
              <input {...field("name")} ref={nameRef} type="text" autoComplete="name" required />
              {error("name")}
            </div>
            <div className="field">
              <label htmlFor={`${id}-phone`} className="field__label">Mobile number</label>
              <input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel-national" required />
              {error("phone")}
            </div>
            <div className="field">
              <label htmlFor={`${id}-email`} className="field__label">Email</label>
              <input {...field("email")} type="email" inputMode="email" autoComplete="email" required />
              {error("email")}
            </div>
            <div className="field">
              <label htmlFor={`${id}-address`} className="field__label">House, street and area</label>
              <input {...field("address")} type="text" autoComplete="street-address" required />
              {error("address")}
            </div>
            <div className="field__pair">
              <div className="field">
                <label htmlFor={`${id}-city`} className="field__label">City</label>
                <input {...field("city")} type="text" autoComplete="address-level2" required />
                {error("city")}
              </div>
              <div className="field">
                <label htmlFor={`${id}-pincode`} className="field__label">Pincode</label>
                <input {...field("pincode")} type="text" inputMode="numeric" autoComplete="postal-code" maxLength={7} required />
                {error("pincode")}
              </div>
            </div>
            <div className="field">
              <label htmlFor={`${id}-state`} className="field__label">State</label>
              <select {...field("state")} autoComplete="address-level1" required defaultValue="">
                <option value="" disabled>
                  Choose a state
                </option>
                {STATES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              {error("state")}
            </div>
          </fieldset>

          <p className="checkout__notice" aria-live="polite">
            {notice}
          </p>

          <button
            ref={payRef}
            type="submit"
            className="btn btn--brass checkout__pay"
            aria-disabled={busy || undefined}
            data-pending={busy ? "" : undefined}
          >
            <span className="swap">
              <span className="swap__idle" aria-hidden={busy || undefined}>
                Pay {rupees(total)}
              </span>
              <span className="swap__busy" aria-hidden={!busy || undefined}>
                Opening payment…
              </span>
            </span>
          </button>
          <p className="checkout__small">You pay on Razorpay: UPI, cards or netbanking.</p>
        </form>
      )}
    </dialog>
  );
}
