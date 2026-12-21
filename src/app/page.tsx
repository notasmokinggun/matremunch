import Image from "next/image";
import Link from "next/link";
import { BuyBox } from "@/components/BuyBox";
import { ArrowIcon, JaggeryIcon, WheatIcon, promiseIcons } from "@/components/Icons";
import { Lockup, Seal } from "@/components/Logo";
import { PackArt } from "@/components/PackArt";
import { SiteFooter } from "@/components/SiteFooter";
import { fromPrice, getProduct, packStyle, photos, products, promise, rupees } from "@/config/site";

const houseRules: Record<(typeof promise)[number], string> = {
  "No maida": "Not in the biscuits, and not in anything that comes after them.",
  "No palm oil": "Not in a single pack, whatever the snack.",
  "No preservatives": "A good snack gets eaten long before it would ever need one.",
};

export default function Home() {
  const biscuits = getProduct("atta-biscuits");
  const [small, big] = biscuits.packs;

  return (
    <>
      <main id="main">
      {/* 1. Hero: the biscuit, its price and the button */}
      <section className="screen hero hero--photo" aria-labelledby="hero-title">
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
            <p className="hero__notice">
              Just launched: {small.label} and {big.label} packs
            </p>
            <h1 id="hero-title" className="h1">
              Atta biscuits, sweetened with <em>jaggery.</em>
            </h1>
            <p className="hero__lede">
              Whole wheat atta and gud. No maida, no palm oil, no preservatives.
            </p>
            <BuyBox product={biscuits} variant="hero" />
          </div>
        </div>
      </section>

      {/* 2. What goes into the biscuit */}
      <section className="screen section section--ivory" aria-labelledby="inside-title">
        <div className="wrap">
          <div className="section__head">
            <h2 id="inside-title" className="h2">
              What goes into the biscuit
            </h2>
            <p className="section__lede">
              Two ingredients make the taste. The full list is on the back of every pack.
            </p>
          </div>
          <div className="inside">
            <figure className="inside__card">
              <div className="inside__media">
                <Image
                  src={photos.atta.src}
                  alt={photos.atta.alt}
                  width={photos.atta.width}
                  height={photos.atta.height}
                  sizes="(max-width: 1023px) 70vw, 45vw"
                  style={{ objectPosition: photos.atta.focus }}
                  className="inside__img"
                />
              </div>
              <div className="inside__text">
                <WheatIcon className="inside__icon" />
                <h3 className="h3">Whole wheat atta</h3>
                <p>The flour is whole wheat atta, the same kind that makes your rotis.</p>
              </div>
            </figure>
            <figure className="inside__card">
              <div className="inside__media">
                <Image
                  src={photos.jaggery.src}
                  alt={photos.jaggery.alt}
                  width={photos.jaggery.width}
                  height={photos.jaggery.height}
                  sizes="(max-width: 1023px) 70vw, 45vw"
                  style={{ objectPosition: photos.jaggery.focus }}
                  className="inside__img"
                />
              </div>
              <div className="inside__text">
                <JaggeryIcon className="inside__icon" />
                <h3 className="h3">Gud for sweetness</h3>
                <p>Jaggery does the sweetening, the gud from every Indian kitchen.</p>
              </div>
            </figure>
          </div>
        </div>
      </section>

      {/* 3. The brand */}
      <section className="screen section section--roast brand" aria-labelledby="brand-title" data-statement>
        <div className="wrap">
          <h2 id="brand-title" className="h2">
            A snack house for the chai-time plate
          </h2>
          <div className="split brand__grid">
            <div className="brand__copy">
              <p className="brand__p">
                Matre Munch makes the snacks India already loves, for the tiffin box and the four
                o&rsquo;clock craving, and leaves out what never needed to be in them. Biscuits came
                first. Ragi chips, makhana and namkeen are next.
              </p>
              <Lockup className="brand__lockup" title="Matre Munch, Indian snacks" />
            </div>
            <div className="brand__rules">
              <div className="brand__rules-head">
                <Seal className="brand__seal" />
                <h3 className="h3">What every Matre Munch snack leaves out</h3>
              </div>
              <ol className="rules">
                {promise.map((item, i) => {
                  const Icon = promiseIcons[item];
                  return (
                    <li key={item} className="rule">
                      <span className="rule__no" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <p className="rule__name">{item}.</p>
                        <p className="rule__text">{houseRules[item]}</p>
                      </div>
                      <Icon className="rule__icon" />
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 4. The shelf: one pack, four snacks */}
      <section className="screen section section--parchment range" aria-labelledby="range-title">
        <div className="wrap">
          <div className="section__head">
            <h2 id="range-title" className="h2">
              The Matre Munch shelf
            </h2>
            <p className="section__lede">
              A dark pouch, a cream label and one colour for each snack.
            </p>
          </div>
          <ul className="shelf">
            {products.map((p) => {
              const from = fromPrice(p);
              return (
                <li key={p.slug}>
                  <Link href={`/${p.slug}`} className="shelf__item" style={packStyle(p)}>
                    <span className="shelf__art">
                      <PackArt product={p} decorative className="shelf__pack" />
                    </span>
                    <span className="shelf__name">{p.name}</span>
                    <span className="shelf__meta">
                      {p.status === "available" && from ? `From ${rupees(from)}` : "Coming soon"}
                      <ArrowIcon className="shelf__arrow" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      </main>
      <SiteFooter close="next" source="home" />
    </>
  );
}
