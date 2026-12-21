"use client";

import type { User } from "firebase/auth";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { OrderPanel } from "@/components/admin/OrderPanel";
import { fmtTime, itemsLine, money, orderNo } from "@/components/admin/format";
import { SignupsView } from "@/components/admin/SignupsView";
import { Wordmark } from "@/components/Logo";
import { CONNECTED, errorText, getOrders, isPaid, signIn, signOut, STATUSES, watchUser, type Order, type Status } from "@/lib/admin";
import { BackendError } from "@/lib/backend";

type Load =
  | { state: "loading" }
  | { state: "denied" }
  | { state: "error"; message: string }
  | { state: "ready"; orders: Order[]; more: boolean };

/** The filters, in the order an order moves through them. The last three show only when needed. */
const FILTERS: Status[] = ["paid", "packing", "shipped", "delivered", "pending", "failed", "refunded", "amount_mismatch_flagged"];
const WHEN_NEEDED: Status[] = ["failed", "refunded", "amount_mismatch_flagged"];

export function AdminApp() {
  // undefined until Firebase has looked for a saved sign-in.
  const [user, setUser] = useState<User | null | undefined>(CONNECTED ? undefined : null);
  useEffect(() => (CONNECTED ? watchUser(setUser) : undefined), []);

  if (user === undefined) return <Gate title="Orders" text="Checking your sign-in…" />;
  if (!user) return <SignIn />;
  // Keyed by account, so nothing from one sign-in is left for the next.
  return <Desk key={user.uid} user={user} />;
}

function Gate({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <main id="main" className="gate">
      <div className="gate__box">
        <Wordmark className="gate__wordmark" />
        <h1 className="gate__title">{title}</h1>
        <p className="gate__text">{text}</p>
        {children}
      </div>
    </main>
  );
}

function SignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!CONNECTED) {
    return (
      <Gate title="Not connected yet" text="This page shows the orders once the Matre Munch Firebase project is set up.">
        <Link href="/" className="link">Go to the shop</Link>
      </Gate>
    );
  }

  const onClick = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await signIn();
    } catch (err) {
      const code = (err as { code?: string }).code ?? "";
      // Closing Google's window is a choice, not a fault.
      if (!/popup-closed|cancelled-popup/.test(code)) {
        console.error("[admin] sign-in failed", err);
        setError(
          code === "auth/popup-blocked"
            ? "Your browser blocked Google's window. Allow pop-ups for this site and try again."
            : code === "auth/unauthorized-domain"
              ? "This web address isn't allowed to sign in. Add it under Authentication, Settings, Authorized domains in Firebase."
              : "Sign-in didn't work. Please try again.",
        );
      }
    }
    setBusy(false);
  };

  return (
    <Gate title="Orders" text="Sign in with the Google account that has admin access.">
      <button type="button" className="btn btn--brass gate__btn" onClick={onClick} aria-disabled={busy || undefined}>
        Sign in with Google
      </button>
      <p className="gate__error" role="alert">{error}</p>
    </Gate>
  );
}

function Desk({ user }: { user: User }) {
  const [load, setLoad] = useState<Load>({ state: "loading" });
  const [refreshing, setRefreshing] = useState(false);
  const [view, setView] = useState<"orders" | "signups">("orders");

  const fetchOrders = useCallback(
    () =>
      getOrders().then(
        (r): Load => ({ state: "ready", ...r }),
        (err): Load => {
          // The function's answer is what decides who is an admin; nothing on this page does.
          if (err instanceof BackendError && err.status === "PERMISSION_DENIED") return { state: "denied" };
          console.error("[admin] orders did not load", err);
          return { state: "error", message: errorText(err) };
        },
      ),
    [],
  );

  useEffect(() => {
    let live = true;
    fetchOrders().then((next) => live && setLoad(next));
    return () => {
      live = false;
    };
  }, [fetchOrders]);

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setLoad(await fetchOrders());
    setRefreshing(false);
  };

  if (load.state === "denied") {
    return (
      <Gate title="No admin access" text={`${user.email} isn't on the admin list. Sign in with another account, or ask for this one to be added.`}>
        <button type="button" className="btn btn--brass gate__btn" onClick={() => signOut()}>Sign out</button>
      </Gate>
    );
  }

  return (
    <>
      <header className="desk-bar">
        <div className="desk-wrap desk-bar__inner">
          <Link href="/" className="desk-bar__logo" aria-label="Matre Munch, go to the shop">
            <Wordmark className="desk-bar__wordmark" />
          </Link>
          <nav className="desk-bar__nav" aria-label="Admin">
            {(["orders", "signups"] as const).map((v) => (
              <button key={v} type="button" className="desk-bar__tab" aria-current={view === v ? "page" : undefined} onClick={() => setView(v)}>
                {v === "orders" ? "Orders" : "Signups"}
              </button>
            ))}
          </nav>
          <span className="desk-bar__email">{user.email}</span>
          <button type="button" className="desk-bar__out" onClick={() => signOut()}>Sign out</button>
        </div>
      </header>
      <main id="main" className="desk desk-wrap">
        {view === "signups" ? (
          <SignupsView />
        ) : (
          <Orders
            load={load}
            refreshing={refreshing}
            onRefresh={refresh}
            onChange={(o) =>
              setLoad((l) => (l.state === "ready" ? { ...l, orders: l.orders.map((x) => (x.id === o.id ? o : x)) } : l))
            }
          />
        )}
      </main>
    </>
  );
}

function Orders({ load, refreshing, onRefresh, onChange }: { load: Load; refreshing: boolean; onRefresh: () => void; onChange: (o: Order) => void }) {
  const [filter, setFilter] = useState<Status | "">("");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState("");
  const close = useCallback(() => setOpenId(""), []);
  const orders = useMemo(() => (load.state === "ready" ? load.orders : []), [load]);

  const count = (s: Status) => orders.filter((o) => o.status === s).length;
  const sold = orders.filter((o) => isPaid(o.status));
  const sales = sold.reduce((sum, o) => sum + o.amount_paise - o.refunded_paise, 0);

  const q = query.trim().toLowerCase();
  const shown = orders.filter((o) => {
    if (filter && o.status !== filter) return false;
    if (!q) return true;
    const c = o.customer;
    return [o.id, o.payment_id, o.tracking_number, c.name, c.phone, c.email, c.city, c.pincode]
      .some((v) => v?.toLowerCase().includes(q));
  });
  const open = orders.find((o) => o.id === openId);

  return (
    <>
      <div className="desk__head">
        <div>
          <h1 className="desk__title">Orders</h1>
          <p className="desk__sum">
            {load.state === "ready"
              ? sold.length
                ? `${money(sales)} in sales from ${sold.length} paid ${sold.length === 1 ? "order" : "orders"}${load.more ? ", among the latest 500" : ""}`
                : "No paid orders yet"
              : "\u00a0"}
          </p>
        </div>
        <div className="desk__tools">
          <label className="desk__search">
            <span className="sr-only">Search orders</span>
            <input type="search" className="field__input" placeholder="Name, phone, tracking" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
          <button type="button" className="desk-btn desk__refresh" onClick={onRefresh} aria-disabled={refreshing || undefined}>
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </div>

      <div className="chips" role="group" aria-label="Show orders by status">
          <button type="button" className="chip" aria-pressed={filter === ""} onClick={() => setFilter("")}>
            All <span className="chip__n">{orders.length}</span>
          </button>
          {FILTERS.filter((s) => !WHEN_NEEDED.includes(s) || count(s) > 0 || filter === s).map((s) => (
            <button key={s} type="button" className="chip" aria-pressed={filter === s} onClick={() => setFilter(s)}>
              {STATUSES[s]} <span className="chip__n">{count(s)}</span>
            </button>
          ))}
      </div>

      {load.state === "loading" && (
        <div className="desk__skeleton" role="status">
          <span className="sr-only">Loading orders…</span>
          {Array.from({ length: 6 }, (_, i) => <span key={i} />)}
        </div>
      )}
      {load.state === "error" && (
        <div className="desk__empty" role="alert">
          <h2>The orders didn&rsquo;t load</h2>
          <p>{load.message}</p>
          <button type="button" className="desk-btn" onClick={onRefresh}>Try again</button>
        </div>
      )}
      {load.state === "ready" && shown.length === 0 && (
        <div className="desk__empty" role="status">
          <h2>{orders.length ? "No orders match" : "No orders yet"}</h2>
          <p>
            {orders.length
              ? "Try another status, or search by name, phone or order number."
              : "Each order appears here when someone goes to pay. It moves to To pack once Razorpay confirms the money."}
          </p>
          {orders.length > 0 && (
            <button type="button" className="desk-btn" onClick={() => { setFilter(""); setQuery(""); }}>Show all orders</button>
          )}
        </div>
      )}
      {shown.length > 0 && (
        <table className="orders">
          <thead>
            <tr>
              <th scope="col">Order</th>
              <th scope="col">Customer</th>
              <th scope="col">Items</th>
              <th scope="col" className="orders__num">Total</th>
              <th scope="col">Status</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.id}>
                <td className="orders__id">
                  {/* The button's hit area covers the whole row. */}
                  <button type="button" className="orders__open" onClick={() => setOpenId(o.id)}>
                    <span className="sr-only">Open order </span>
                    {orderNo(o.id)}
                  </button>
                  <span className="orders__sub">{fmtTime(o.created_at)}</span>
                </td>
                <td className="orders__who">
                  {o.customer.name || "No name"}
                  <span className="orders__sub">{o.customer.city}</span>
                </td>
                <td className="orders__items">{itemsLine(o)}</td>
                <td className="orders__num orders__total">{money(o.amount_paise)}</td>
                <td className="orders__status"><StatusTag status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {open && <OrderPanel key={open.id} order={open} onChange={onChange} onClose={close} />}
    </>
  );
}

export function StatusTag({ status }: { status: Status }) {
  return <span className={`tag tag--${status}`}>{STATUSES[status] ?? status}</span>;
}
