import Image from "next/image";
import Link from "next/link";
import { Lockup } from "@/components/Logo";
import { NotifyForm } from "@/components/NotifyForm";
import { getProduct, products, site, upcoming } from "@/config/site";

type Props = {
  /**
   * What the page closes on. "next": the signup for the snacks still to come, beside their
   * photographs. "buy": the atta biscuits on sale now, for the pages of the snacks still to come.
   */
  close?: "next" | "buy";
  /** Where a signup from this page came from: "home", "checkout" or a product slug. */
  source?: string;
};

/** The close and the footer, one screen: the page's last ask, then the links. */
export function SiteFooter({ close = "next", source = "home" }: Props) {
  const biscuits = getProduct("atta-biscuits");
  const [small, big] = biscuits.packs;

  return (
    <footer className={`closing closing--${close} footer`} id="next" aria-labelledby="close-title">
      <div className="wrap closing__wrap">
        <div className="closing__close">
          {close === "next" ? (
            <>
              <h2 id="close-title" className="h2">
                Be first to try the next snack
              </h2>
              <p className="closing__lede">
                Ragi chips, makhana and namkeen are on their way. Leave your email and we&rsquo;ll
                tell you the day each one goes on sale.
              </p>
              <NotifyForm source={source} choose tone="dark" />
            </>
          ) : (
            <>
              <h2 id="close-title" className="h2">
                Atta biscuits are on sale now
              </h2>
              <p className="closing__lede">
                Whole wheat atta, desi ghee and almonds, sweetened with gud. In {small.label} and{" "}
                {big.label} packs.
              </p>
              <Link href="/atta-biscuits#buy" className="btn btn--brass closing__btn">
                Get now
              </Link>
            </>
          )}
        </div>

        <div className="closing__rest">
          <div className={`closing__media${close === "next" ? " wall" : ""}`}>
            {(close === "next" ? upcoming : [biscuits]).map((p) => (
              <Image
                key={p.slug}
                src={p.photo.src}
                alt={p.photo.alt}
                width={p.photo.width}
                height={p.photo.height}
                sizes={close === "next" ? "(max-width: 639px) 60vw, (max-width: 1023px) 50vw, 30vw" : "(max-width: 639px) 170vw, (max-width: 1023px) 100vw, 45vw"}
                style={{ objectPosition: p.photo.focus }}
                className="closing__img"
              />
            ))}
          </div>

          <div className="footer__links">
            <div className="footer__brand">
              <Lockup className="footer__lockup" />
              <p className="footer__legal">© {site.copyrightYear} Matre Munch</p>
            </div>
            <nav aria-label="Snacks" className="footer__col">
              <p className="footer__head">Snacks</p>
              {products.map((p) => (
                <Link key={p.slug} href={`/${p.slug}`} className="footer__link">
                  {p.name}
                  {p.status === "coming-soon" && <span className="footer__soon">
                      <span className="footer__dot" aria-hidden="true"> · </span>
                      <span className="sr-only">, </span>coming soon
                    </span>}
                </Link>
              ))}
            </nav>
            <div className="footer__col">
              <p className="footer__head">Matre Munch</p>
              {site.contactEmail && (
                <a href={`mailto:${site.contactEmail}`} className="footer__link">
                  {site.contactEmail}
                </a>
              )}
              {site.instagramUrl && (
                <a href={site.instagramUrl} className="footer__link" rel="noopener" target="_blank">
                  Instagram
                </a>
              )}
              <Link href="/credits" className="footer__link">
                Photo credits
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
