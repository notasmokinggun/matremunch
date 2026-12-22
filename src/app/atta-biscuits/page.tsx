import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BuyBox } from "@/components/BuyBox";
import { SiteFooter } from "@/components/SiteFooter";
import { getProduct, photos, rupees } from "@/config/site";

const product = getProduct("atta-biscuits");
const [small, big] = product.packs;

export const metadata: Metadata = {
  title: "Atta Biscuits | Matre Munch",
  description: `Matre Munch atta biscuits: whole wheat atta, desi ghee and almonds, sweetened with gud. No maida, no palm oil, no preservatives. ${small.label} for ${rupees(small.price)}, ${big.label} for ${rupees(big.price)}.`,
};

export default function AttaBiscuits() {
  return (
    <>
      <main id="main">
        {/* 1. The biscuit, its packs and the button */}
        <section id="buy" className="screen hero hero--photo hero--detail" aria-labelledby="product-title">
          <Image
            src={photos.attaBiscuit.src}
            alt={photos.attaBiscuit.alt}
            width={photos.attaBiscuit.width}
            height={photos.attaBiscuit.height}
            priority
            sizes={`${photos.attaBiscuit.width}px`}
            className="layer hero__photo"
          />
          <div className="wrap">
            <div className="hero__copy hero-text">
              <nav aria-label="Breadcrumb" className="crumbs">
                <Link href="/">Home</Link>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{product.name}</span>
              </nav>
              <h1 id="product-title" className="h1 product__title">
                Matre Munch <span className="product__name">Atta Biscuits</span>
              </h1>
              <p className="hero__lede">Whole wheat atta, desi ghee and almonds, sweetened with gud. Just launched.</p>
              <BuyBox product={product} variant="full" />
            </div>
          </div>
        </section>

        {/* 2. What is in it, and what is not */}
        <section className="screen section section--ivory" aria-labelledby="made-title">
          <div className="wrap">
            <h2 id="made-title" className="h2 made__title">
              Atta, ghee, almonds and gud in. Maida, palm oil and preservatives out.
            </h2>
            <div className="split made">
              <div className="made__copy">
                <ul className="made__list">
                  <li>
                    <strong>Whole wheat atta</strong> for the flour, the same kind that makes your
                    rotis.
                  </li>
                  <li>
                    <strong>Desi ghee</strong> for the richness, never palm oil.
                  </li>
                  <li>
                    <strong>Almonds</strong> baked into every biscuit.
                  </li>
                  <li>
                    <strong>Gud</strong> for the sweetness, the jaggery from every Indian kitchen.
                  </li>
                </ul>
                <p className="made__note">
                  The full ingredient list and the nutrition information are on the back of every
                  pack.
                </p>
              </div>
              <div className="made__photos">
                <Image
                  src={photos.atta.src}
                  alt={photos.atta.alt}
                  width={photos.atta.width}
                  height={photos.atta.height}
                  sizes="(max-width: 1023px) 65vw, 34vw"
                  style={{ objectPosition: photos.atta.focus }}
                  className="made__img"
                />
                <Image
                  src={photos.jaggery.src}
                  alt={photos.jaggery.alt}
                  width={photos.jaggery.width}
                  height={photos.jaggery.height}
                  sizes="(max-width: 1023px) 65vw, 34vw"
                  style={{ objectPosition: photos.jaggery.focus }}
                  className="made__img"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter close="next" source="checkout" />
    </>
  );
}
