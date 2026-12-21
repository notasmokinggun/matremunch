"use client";

import { useEffect, useState } from "react";
import { fmtDay } from "@/components/admin/format";
import { products } from "@/config/site";
import { errorText, getSignups, type Signup } from "@/lib/admin";

const NAMES = new Map<string, string>(products.map((p) => [p.slug, p.name]));
const PACKS = new Map<string, string>(products.flatMap((p) => p.packs.map((k) => [k.id, k.label] as const)));
const snacks = (s: Signup) => s.interests.map((i) => NAMES.get(i) ?? i).join(", ");
const wanted = (s: Signup) => (s.wants ? `${s.wants.quantity} × ${PACKS.get(s.wants.pack) ?? s.wants.pack}` : "");

/** Quoted, and with a leading apostrophe where a spreadsheet would run the text as a formula. */
const cell = (v: string) => `"${v.replace(/^[=+\-@\t\r]/, "'$&").replace(/"/g, '""')}"`;

export function SignupsView() {
  const [list, setList] = useState<Signup[]>();
  const [error, setError] = useState("");
  const [run, setRun] = useState(0);

  useEffect(() => {
    let live = true;
    getSignups().then(
      (r) => live && (setList(r.signups), setError("")),
      (err) => {
        console.error("[admin] signups did not load", err);
        if (live) setError(errorText(err));
      },
    );
    return () => {
      live = false;
    };
  }, [run]);

  const download = () => {
    const rows = [["Email", "Interested in", "Wanted to order", "Signed up"], ...(list ?? []).map((s) => [s.email, snacks(s), wanted(s), fmtDay(s.created_at)])];
    const url = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "matre-munch-signups.csv" });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <div className="desk__head">
        <div>
          <h1 className="desk__title">Signups</h1>
          <p className="desk__sum">
            {list ? `${list.length} ${list.length === 1 ? "person" : "people"} waiting to hear from you` : "\u00a0"}
          </p>
        </div>
        {list && list.length > 0 && <button type="button" className="desk-btn" onClick={download}>Download as CSV</button>}
      </div>
      {error ? (
        <div className="desk__empty" role="alert">
          <h2>The signups didn&rsquo;t load</h2>
          <p>{error}</p>
          <button type="button" className="desk-btn" onClick={() => { setError(""); setRun((n) => n + 1); }}>Try again</button>
        </div>
      ) : !list ? (
        <div className="desk__skeleton" role="status">
          <span className="sr-only">Loading signups…</span>
          {Array.from({ length: 6 }, (_, i) => <span key={i} />)}
        </div>
      ) : list.length === 0 ? (
        <div className="desk__empty" role="status">
          <h2>No signups yet</h2>
          <p>Emails left on the shop&rsquo;s &ldquo;Get notified&rdquo; form appear here.</p>
        </div>
      ) : (
        <table className="orders orders--signups">
          <thead>
            <tr>
              <th scope="col">Email</th>
              <th scope="col">Interested in</th>
              <th scope="col">Wanted to order</th>
              <th scope="col">Signed up</th>
            </tr>
          </thead>
          <tbody>
            {list.map((s) => (
              <tr key={s.email}>
                <td className="orders__id"><a className="link" href={`mailto:${s.email}`}>{s.email}</a></td>
                <td>{snacks(s)}</td>
                <td>{wanted(s) || "–"}</td>
                <td>{fmtDay(s.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
