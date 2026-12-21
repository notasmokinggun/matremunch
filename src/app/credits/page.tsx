import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/SiteFooter";
import { photos } from "@/config/site";

export const metadata: Metadata = {
  title: "Photo credits | Matre Munch",
  robots: { index: false },
};

export default function Credits() {
  const credited = Object.values(photos).filter((p) => "credit" in p && p.credit);
  return (
    <>
    <main id="main">
    <section className="section section--ivory page-plain">
      <div className="wrap prose">
        <h1 className="h2">Photo credits</h1>
        <p>Some photographs on this site come from Unsplash and are used under the Unsplash licence.</p>
        <ul className="prose__list">
          {credited.map((p) => (
            <li key={p.src}>
              <a href={"credit" in p ? p.credit : undefined} className="link" rel="noopener" target="_blank">
                {p.alt}
              </a>
            </li>
          ))}
        </ul>
        <p>
          <Link href="/" className="link">
            Back to Matre Munch
          </Link>
        </p>
      </div>
    </section>
    </main>
    <SiteFooter />
    </>
  );
}
