import Image from "next/image";
import Link from "next/link";
import { BuyBox } from "@/components/BuyBox";
import {
  AlmondIcon,
  ArrowIcon,
  GheeIcon,
  JaggeryIcon,
  WheatIcon,
  promiseIcons,
} from "@/components/Icons";
import { Lockup, Seal } from "@/components/Logo";
import { PackArt } from "@/components/PackArt";
import { SiteFooter } from "@/components/SiteFooter";
import { fromPrice, getProduct, packStyle, photos, products, promise, rupees } from "@/config/site";

const houseRules: Record<(typeof promise)[number], string> = {
  "No maida": "Not in the biscuits, and not in anything that comes after them.",
  "No palm oil": "Not in a single pack, whatever the snack.",
  "No preservatives": "A good snack gets eaten long before it would ever need one.",
};

const ingredients = [
  { Icon: WheatIcon, name: "Whole wheat atta", text: "The same kind that makes your rotis." },
  { Icon: GheeIcon, name: "Desi ghee", text: "For the richness. Never palm oil." },
  { Icon: AlmondIcon, name: "Almonds", text: "Baked into every biscuit." },
  { Icon: JaggeryIcon, name: "Gud", text: "For the sweetness, the jaggery from every Indian kitchen." },
];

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
              Whole wheat atta, desi ghee, almonds and gud. No&nbsp;maida, no&nbsp;palm&nbsp;oil,
              no&nbsp;preservatives.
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
              Four ingredients make the taste. The full list is on the back of every pack.
            </p>
          </div>
          <div className="inside">
            <div className="inside__photos">
              {[photos.atta, photos.jaggery].map((photo) => (
                <div key={photo.src} className="inside__media">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    sizes="(max-width: 1023px) 70vw, 45vw"
                    style={{ objectPosition: photo.focus }}
                    className="inside__img"
                  />
                </div>
              ))}
            </div>
            <ul className="inside__list">
              {ingredients.map(({ Icon, name, text }) => (
                <li key={name} className="inside__item">
                  <Icon className="inside__icon" />
                  <div>
                    <h3 className="h3">{name}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>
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
