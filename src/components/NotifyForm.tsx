"use client";

import { useActionState, useCallback, useId, useState } from "react";
import { subscribe, type NotifyState } from "@/lib/subscribers";
import { upcoming, type ProductSlug } from "@/config/site";

const initial: NotifyState = { status: "idle" };

type Props = {
  /** Where the signup came from: "home", "checkout" or a product slug. */
  source: string;
  /** Show a tick-box per upcoming snack. Without it, the signup is for `interest`. */
  choose?: boolean;
  interest?: ProductSlug;
  tone?: "light" | "dark";
  /** What the success line promises, e.g. "We'll email you when makhana goes on sale." */
  doneText?: string;
  /** Extra hidden fields sent with the signup, e.g. the pack someone meant to buy. */
  fields?: Record<string, string>;
  /** Put the cursor in the email box as soon as the form appears. */
  autoFocus?: boolean;
};

export function NotifyForm({ source, choose, interest, tone = "light", doneText, fields, autoFocus }: Props) {
  const [state, action, pending] = useActionState(subscribe, initial);
  const id = useId();
  const emailId = `${id}-email`;
  const msgId = `${id}-msg`;
  // The thank-you keeps the form's height, so nothing below it jumps up.
  const [formHeight, setFormHeight] = useState<number>();
  // Stable, so focus moves to the thank-you once, not on every later re-render.
  const focusDone = useCallback((el: HTMLDivElement | null) => {
    el?.focus({ preventScroll: true });
  }, []);

  if (state.status === "success") {
    return (
      <div
        className={`notify notify--${tone} notify--done`}
        role="status"
        style={{ minHeight: formHeight }}
        // The form that had focus is gone: focus moves to the thank-you, not to the page.
        tabIndex={-1}
        ref={focusDone}
      >
        <p className="notify__done">You&rsquo;re on the list.</p>
        <p className="notify__done-sub">
          {doneText ?? "We'll email you the day each new Matre Munch snack goes on sale."}
        </p>
      </div>
    );
  }

  const error = state.status === "error" ? state.message : undefined;

  return (
    <form
      action={action}
      className={`notify notify--${tone}`}
      onSubmit={(e) => {
        if (pending) {
          e.preventDefault();
          return;
        }
        setFormHeight(e.currentTarget.offsetHeight);
      }}
    >
      <input type="hidden" name="source" value={source} />
      {choose && <input type="hidden" name="choose" value="1" />}
      {fields &&
        Object.entries(fields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
      {/* Honeypot: hidden from people and screen readers. */}
      <div className="notify__trap" aria-hidden="true">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {choose ? (
        <fieldset className="notify__picks">
          <legend className="notify__legend">Tell me about</legend>
          <div className="notify__pick-list">
            {upcoming.map((p) => (
              <label key={p.slug} className="pick">
                <input
                  type="checkbox"
                  name="interest"
                  value={p.slug}
                  defaultChecked={state.interests ? state.interests.includes(p.slug) : true}
                  className="pick__input"
                />
                <span className="pick__box" aria-hidden="true">
                  <svg viewBox="0 0 16 16" className="pick__tick">
                    <path d="M3.5 8.5l3 3 6-7" />
                  </svg>
                </span>
                <span>{p.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        interest && <input type="hidden" name="interest" value={interest} />
      )}

      <label htmlFor={emailId} className="notify__label">
        Email address
      </label>
      <div className="notify__row">
        <input
          id={emailId}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          autoFocus={autoFocus}
          defaultValue={state.email}
          className="notify__input"
          aria-invalid={error ? true : undefined}
          aria-describedby={msgId}
        />
        <button
          type="submit"
          className={`btn ${tone === "dark" ? "btn--brass" : "btn--roast"} notify__submit`}
          // aria-disabled, not disabled: the button keeps keyboard focus while the signup is sent.
          aria-disabled={pending || undefined}
          data-pending={pending ? "" : undefined}
        >
          {/* Both labels share one cell, so the button keeps its width. */}
          <span className="swap">
            <span className="swap__idle" aria-hidden={pending || undefined}>
              Get notified
            </span>
            <span className="swap__busy" aria-hidden={!pending || undefined}>
              Adding you…
            </span>
          </span>
        </button>
      </div>
      <p id={msgId} className={`notify__msg${error ? " notify__msg--error" : ""}`} aria-live="polite">
        {error ?? "We only use your email for Matre Munch news."}
      </p>
    </form>
  );
}
