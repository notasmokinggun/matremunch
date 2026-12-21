import Image from "next/image";
import Link from "next/link";
import { NotifyForm } from "@/components/NotifyForm";
import { PackArt } from "@/components/PackArt";
import { ProductCard } from "@/components/ProductCard";
import { SiteFooter } from "@/components/SiteFooter";
import { getProduct, packStyle, rupees, upcoming, type ProductSlug } from "@/config/site";

/** The page for a snack that is not on sale yet. */
export function ComingSoon({ slug }: { slug: ProductSlug }) {
  const product = getProduct(slug);
  const biscuits = getProduct("atta-biscuits");
  // The atta biscuits close the page, so the range shows the other snacks still to come.
  const others = upcoming.filter((p) => p.slug !== slug);
  const lower = product.name.toLowerCase();
  const plural = lower.endsWith("s");

  return (
    <>
      <main id="main">
        {/* 1. The snack, and the signup for the day it goes on sale */}
        <section
          className="screen hero hero--photo hero--detail hero--soon"
          aria-labelledby="product-title"
          style={packStyle(product)}
        >
          <Image
            src={product.photo.src}
            alt={product.photo.alt}
            width={product.photo.width}
            height={product.photo.height}
            priority
            sizes="(max-aspect-ratio: 3/2) 150vh, 100vw"
            style={{ objectPosition: product.photo.focus }}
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
                Matre Munch <span className="product__name">{product.name}</span>
              </h1>
              <p className="soon__status">Coming soon</p>
              <p className="hero__lede">{product.line}</p>
              <p className="soon__also">
                <Link href="/atta-biscuits">Matre Munch atta biscuits</Link> are on sale now, from{" "}
                {rupees(biscuits.packs[0].price)}.
              </p>
              <p className="soon__ask">Hear the day {plural ? "they go" : "it goes"} on sale</p>
              <NotifyForm
                source={slug}
                interest={slug}
                tone="dark"
                doneText={`We'll email you the day Matre Munch ${lower} go${plural ? "" : "es"} on sale.`}
              />
            </div>
          </div>
        </section>

        {/* 2. The pack it will come in */}
        <section className="screen section section--parchment" aria-labelledby="pack-title">
          <div className="wrap">
            <h2 id="pack-title" className="h2">
              The {lower} pack
            </h2>
            <div className="split pack-feature" style={packStyle(product)}>
              <div className="pack-feature__copy">
                <p className="section__lede">
                  {product.name} will come in the Matre Munch pouch: dark, with a cream label and its
                  own colour along the foot.
                </p>
                <p className="pack-feature__promise">
                  Printed on every pack, and true of every Matre Munch snack: no maida, no palm oil,
                  no preservatives.
                </p>
                <Link href="/atta-biscuits" className="btn btn--roast">
                  Try the atta biscuits now
                </Link>
              </div>
              <div className="pack-feature__art">
                <PackArt product={product} className="pack-feature__svg" />
              </div>
            </div>
          </div>
        </section>

        {/* 3. The other snacks on their way */}
        <section className="screen section section--ivory" aria-labelledby="range-title">
          <div className="wrap">
            <div className="section__head">
              <h2 id="range-title" className="h2">
                More snacks on the way
              </h2>
            </div>
            <div className="cards cards--two">
              {others.map((p) => (
                <ProductCard key={p.slug} product={p} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter close="buy" />
    </>
  );
}
