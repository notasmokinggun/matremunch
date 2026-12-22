import type { Metadata } from "next";
import Image from "next/image";
import {
  AlmondIcon,
  GheeIcon,
  JaggeryIcon,
  NoMaidaIcon,
  NoPalmOilIcon,
  NoPreservativesIcon,
  WheatIcon,
} from "@/components/Icons";
import { Lockup, Seal, Wordmark } from "@/components/Logo";
import { PackArt } from "@/components/PackArt";
import { SiteFooter } from "@/components/SiteFooter";
import { photos, products, promise } from "@/config/site";
import "./brand.css";

export const metadata: Metadata = {
  title: "Brand guidelines | Matre Munch",
  description: "The Matre Munch identity: logo, colour, type, voice, photography and packaging.",
  robots: { index: false },
};

const chapters = [
  ["brand", "The brand"],
  ["logo", "Logo"],
  ["colour", "Colour"],
  ["type", "Type"],
  ["voice", "Voice"],
  ["photography", "Photography"],
  ["packaging", "Packaging"],
  ["icons", "Icons"],
  ["web", "On the website"],
] as const;

const traits = [
  { name: "Assured", is: "Calm and certain. States the facts and lets them work.", not: "Loud, pushy or full of exclamation marks." },
  { name: "Warm", is: "Speaks like someone who cooks: chai, tiffin, gud, atta.", not: "Cute, jokey or babyish." },
  { name: "Plain-spoken", is: "Short sentences. Says what is in the pack and what is not.", not: "Preachy, clinical or full of health talk." },
  { name: "Classic", is: "Looks established: serif type, dark roast, brass.", not: "Dated or fussy. No fake vintage, no distressing." },
];

const core = [
  { name: "Roast", hex: "#1B140F", rgb: "27 20 15", role: "Text on light, dark grounds, the pack", ink: "light" },
  { name: "Ivory", hex: "#FBF8F2", rgb: "251 248 242", role: "The page, text on dark, the pack label", ink: "dark" },
  { name: "Parchment", hex: "#F2EBDD", rgb: "242 235 221", role: "Second light ground, quiet panels", ink: "dark" },
  { name: "Brass", hex: "#C29A5F", rgb: "194 154 95", role: "Buttons, rules, the seal. Never as text on light", ink: "dark" },
  { name: "Brass deep", hex: "#86622F", rgb: "134 98 47", role: "Brass for text and icons on light grounds", ink: "light" },
  { name: "Honey", hex: "#E8C48A", rgb: "232 196 138", role: "Highlight text on dark: italics, labels", ink: "dark" },
];

const rangeColours = [
  { name: "Jaggery", hex: "#9A5B26", product: "Atta Biscuits", ink: "light" },
  { name: "Ragi", hex: "#7A3A2B", product: "Ragi Chips", ink: "light" },
  { name: "Lotus", hex: "#56684E", product: "Makhana", ink: "light" },
  { name: "Haldi", hex: "#C28A1C", product: "Namkeen", ink: "dark" },
];

const voice = [
  { do: "Sweetened with gud.", dont: "Naturally sweet goodness, totally guilt-free!" },
  { do: "No maida, no palm oil, no preservatives.", dont: "100% healthy. Zero junk. Pure goodness." },
  { do: "Ragi chips are coming. Leave your email and we'll tell you the day they go on sale.", dont: "Something BIG is coming!!! Stay tuned" },
  { do: "450 g for ₹235.", dont: "Grab yours at an unbeatable price!!" },
];

const photoRules = [
  ["Surface", "Dark, worn wood or stone. The same surface across the range."],
  ["Light", "One warm window light from the side. Deep shadows are welcome."],
  ["Framing", "Close. The snack fills the frame; crumbs stay in."],
  ["Props", "Steel and brass from an Indian kitchen: katori, tumbler, thali, a glass of chai. Never plastic."],
  ["People", "Hands only, doing something real. No posed faces."],
  ["Never", "White backgrounds, heavy filters, fake steam, cartoon props."],
];

const shotList = [
  ["Hero", "One piece in front, the rest stacked or heaped behind it."],
  ["Texture", "A macro of the surface: the crosshatch, the crunch, the seasoning."],
  ["Ingredient", "What it is made from: atta, ghee, almonds and gud, ragi, makhana, the spices."],
  ["Moment", "On the chai-time plate, in a tiffin box, on a steel thali."],
];

const anatomy = [
  "A roast stand-up pouch, crimped at the top.",
  "An ivory label inside a brass hairline frame.",
  "The wordmark at the head of the label, over a brass rule.",
  "The product name in Fraunces, in the product's own colour.",
  "The net weight in small capitals.",
  "The seal on the label's corner.",
  "A band in the product colour along the foot, carrying the promise.",
];

const iconSet = [
  { Icon: WheatIcon, name: "Whole wheat atta" },
  { Icon: GheeIcon, name: "Desi ghee" },
  { Icon: AlmondIcon, name: "Almonds" },
  { Icon: JaggeryIcon, name: "Gud (jaggery)" },
  { Icon: NoMaidaIcon, name: "No maida" },
  { Icon: NoPalmOilIcon, name: "No palm oil" },
  { Icon: NoPreservativesIcon, name: "No preservatives" },
];

const downloads = [
  ["Lockup, roast", "/brand/matre-munch-lockup.svg"],
  ["Lockup, ivory", "/brand/matre-munch-lockup-ivory.svg"],
  ["Wordmark, roast", "/brand/matre-munch-wordmark.svg"],
  ["Wordmark, ivory", "/brand/matre-munch-wordmark-ivory.svg"],
  ["Seal, brass on roast", "/brand/matre-munch-seal.svg"],
  ["Seal, one colour", "/brand/matre-munch-seal-line.svg"],
];

export default function BrandBook() {
  return (
    <>
    <main id="main" className="bb">
      <header className="bb-cover">
        <div className="wrap bb-cover__inner">
          <Lockup className="bb-cover__lockup" />
          <h1 className="h1 bb-cover__title">Brand guidelines</h1>
          <p className="bb-cover__meta">Version 1.0 · December 2026</p>
          <nav aria-label="Chapters" className="bb-toc">
            {chapters.map(([id, name]) => (
              <a key={id} href={`#${id}`}>
                {name}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* The brand */}
      <section id="brand" className="bb-sec">
        <div className="wrap">
          <h2 className="h2">The brand</h2>
          <div className="bb-two">
            <div>
              <p className="bb-big">
                Matre Munch makes everyday Indian snacks without maida, palm oil or preservatives,
                and says so plainly on every pack.
              </p>
              <p className="bb-p">
                It is for households who read the back of the pack: parents buying for chai time
                and tiffin boxes, who trust a brand that looks established and talks straight.
              </p>
            </div>
            <dl className="bb-facts">
              <div>
                <dt>Out now</dt>
                <dd>Atta Biscuits</dd>
              </div>
              <div>
                <dt>Coming soon</dt>
                <dd>Ragi Chips, Makhana, Namkeen</dd>
              </div>
              <div>
                <dt>The promise</dt>
                <dd>{promise.join(". ")}.</dd>
              </div>
            </dl>
          </div>
          <h3 className="h3 bb-sub">Personality</h3>
          <div className="bb-traits">
            {traits.map((t) => (
              <div key={t.name} className="bb-trait">
                <p className="bb-trait__name">{t.name}</p>
                <p>
                  <strong>Is:</strong> {t.is}
                </p>
                <p className="bb-muted">
                  <strong>Is not:</strong> {t.not}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Logo */}
      <section id="logo" className="bb-sec bb-sec--parchment">
        <div className="wrap">
          <h2 className="h2">Logo</h2>
          <p className="bb-p bb-lede">
            Three marks, one family. All three are drawn from Fraunces and Libre Franklin outlines,
            so they never depend on a font being installed.
          </p>
          <div className="bb-logos">
            <figure className="bb-logo bb-logo--wide">
              <div className="bb-logo__stage">
                <Lockup className="bb-logo__lockup" />
              </div>
              <figcaption>
                <strong>Lockup.</strong> The primary mark: packs, the footer, print, anywhere with
                room.
              </figcaption>
            </figure>
            <figure className="bb-logo">
              <div className="bb-logo__stage bb-logo__stage--dark">
                <Wordmark className="bb-logo__word" />
              </div>
              <figcaption>
                <strong>Wordmark.</strong> Tight spaces: the site header, the pack label.
              </figcaption>
            </figure>
            <figure className="bb-logo">
              <div className="bb-logo__stage bb-logo__stage--dark">
                <Seal className="bb-logo__seal" />
              </div>
              <figcaption>
                <strong>Seal.</strong> Favicon, social profile, stamps, the corner of a pack.
              </figcaption>
            </figure>
          </div>

          <div className="bb-rules">
            <div>
              <h3 className="h3">Clear space</h3>
              <p className="bb-p">
                Keep a margin the height of the capital M on every side. Nothing enters it.
              </p>
            </div>
            <div>
              <h3 className="h3">Smallest size</h3>
              <p className="bb-p">
                Wordmark: 96 px wide on screen, 22 mm in print. Seal: 32 px, 12 mm. Below that,
                use the seal&rsquo;s MM alone.
              </p>
            </div>
            <div>
              <h3 className="h3">Colours</h3>
              <p className="bb-p">
                Roast on light grounds, ivory on dark, brass for the seal and the rule. Nothing else.
              </p>
            </div>
          </div>

          <h3 className="h3 bb-sub">Don&rsquo;t</h3>
          <div className="bb-donts">
            <figure className="bb-dont">
              <div className="bb-dont__stage">
                <Wordmark className="bb-dont__word bb-dont__word--stretch" />
              </div>
              <figcaption>Stretch or squash it.</figcaption>
            </figure>
            <figure className="bb-dont">
              <div className="bb-dont__stage">
                <Wordmark className="bb-dont__word bb-dont__word--recolour" />
              </div>
              <figcaption>Recolour it outside the palette.</figcaption>
            </figure>
            <figure className="bb-dont">
              <div className="bb-dont__stage">
                <Wordmark className="bb-dont__word bb-dont__word--shadow" />
              </div>
              <figcaption>Add shadows, glows or outlines.</figcaption>
            </figure>
            <figure className="bb-dont">
              <div className="bb-dont__stage bb-dont__stage--busy">
                <Wordmark className="bb-dont__word bb-dont__word--onphoto" />
              </div>
              <figcaption>Set it on a busy photo without a dark shade.</figcaption>
            </figure>
            <figure className="bb-dont">
              <div className="bb-dont__stage">
                <span className="bb-dont__retype">Matre Munch</span>
              </div>
              <figcaption>Retype it in another font.</figcaption>
            </figure>
            <figure className="bb-dont">
              <div className="bb-dont__stage">
                <Wordmark className="bb-dont__word bb-dont__word--tilt" />
              </div>
              <figcaption>Rotate or tilt it.</figcaption>
            </figure>
          </div>

          <div className="bb-downloads">
            <h3 className="h3">Logo files</h3>
            <ul>
              {downloads.map(([label, href]) => (
                <li key={href}>
                  <a href={href} download className="link">
                    {label}
                  </a>
                  <span className="bb-muted"> SVG</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Colour */}
      <section id="colour" className="bb-sec">
        <div className="wrap">
          <h2 className="h2">Colour</h2>
          <p className="bb-p bb-lede">
            Dark roast, warm ivory and brass, the colours of a well-kept kitchen shelf. Each product
            adds one colour of its own, taken from what it is made of.
          </p>
          <h3 className="h3 bb-sub">Core</h3>
          <div className="bb-swatches">
            {core.map((c) => (
              <div key={c.name} className="bb-swatch">
                <div className={`bb-swatch__chip bb-swatch__chip--${c.ink}`} style={{ background: c.hex }}>
                  <span>{c.name}</span>
                </div>
                <p className="bb-swatch__codes">
                  {c.hex}
                  <br />
                  RGB {c.rgb}
                </p>
                <p className="bb-muted">{c.role}</p>
              </div>
            ))}
          </div>
          <h3 className="h3 bb-sub">One colour per product</h3>
          <div className="bb-swatches bb-swatches--range">
            {rangeColours.map((c) => (
              <div key={c.name} className="bb-swatch">
                <div className={`bb-swatch__chip bb-swatch__chip--${c.ink}`} style={{ background: c.hex }}>
                  <span>{c.name}</span>
                </div>
                <p className="bb-swatch__codes">{c.hex}</p>
                <p className="bb-muted">{c.product}</p>
              </div>
            ))}
          </div>
          <h3 className="h3 bb-sub">In proportion</h3>
          <div className="bb-ratio" role="img" aria-label="About 55% ivory and parchment, 30% roast, 10% brass and honey, 5% product colour">
            <span style={{ flex: 55, background: "var(--ivory)" }}>Ivory &amp; parchment 55%</span>
            <span style={{ flex: 30, background: "var(--roast)", color: "var(--ivory)" }}>Roast 30%</span>
            <span style={{ flex: 10, background: "var(--brass)" }}>Brass 10%</span>
            <span style={{ flex: 5, background: "var(--c-atta)" }} aria-hidden="true" />
          </div>
          <p className="bb-p bb-note">
            Brass is too light for text on ivory: use Brass deep there. Haldi takes roast text, never
            ivory. Every text pairing on the site meets 4.5:1.
          </p>
        </div>
      </section>

      {/* Type */}
      <section id="type" className="bb-sec bb-sec--roast">
        <div className="wrap">
          <h2 className="h2">Type</h2>
          <div className="bb-type">
            <div className="bb-type__face">
              <p className="bb-type__name">Fraunces, semibold, half soft</p>
              <p className="bb-type__sample bb-type__sample--serif">
                Atta biscuits, sweetened with <em>jaggery.</em>
              </p>
              <p className="bb-p">
                Headlines, product names and prices. A warm old-style serif that redraws itself
                for its size: finer for big headlines, sturdier for small ones. Italic for a single
                word worth lingering on, in brass or honey.
              </p>
            </div>
            <div className="bb-type__face">
              <p className="bb-type__name">Libre Franklin</p>
              <p className="bb-type__sample bb-type__sample--sans">
                Whole wheat atta, desi ghee, almonds and gud. No maida, no palm oil, no preservatives.
              </p>
              <p className="bb-p">
                Everything else: body text, buttons, labels. A plain, newspaper-classic sans. Body
                text is never smaller than 17 px; our readers should not have to reach for their
                glasses.
              </p>
            </div>
          </div>
          <div className="bb-scale">
            <p className="bb-scale__row">
              <span className="bb-scale__tag">Display</span>
              <span className="bb-scale__h1">76 / 1.02, −0.025em</span>
            </p>
            <p className="bb-scale__row">
              <span className="bb-scale__tag">Heading</span>
              <span className="bb-scale__h2">52 / 1.08, −0.02em</span>
            </p>
            <p className="bb-scale__row">
              <span className="bb-scale__tag">Subhead</span>
              <span className="bb-scale__h3">24 / 1.2, −0.01em</span>
            </p>
            <p className="bb-scale__row">
              <span className="bb-scale__tag">Body</span>
              <span className="bb-scale__body">17 / 1.6, Libre Franklin regular</span>
            </p>
            <p className="bb-scale__row">
              <span className="bb-scale__tag">Label</span>
              <span className="bb-scale__label">14, Libre Franklin semibold, capitals, 0.1em</span>
            </p>
          </div>
          <p className="bb-p bb-note">
            Headlines are in sentence case; capitals are for short labels only. Letter spacing
            tightens as type grows and opens up on small capitals. Both faces carry their own ₹, and
            prices use even-width figures so they don&rsquo;t shift when the quantity changes.
          </p>
        </div>
      </section>

      {/* Voice */}
      <section id="voice" className="bb-sec">
        <div className="wrap">
          <h2 className="h2">Voice</h2>
          <p className="bb-p bb-lede">
            Say what is in the pack and what is not, in short sentences, in the words an Indian
            kitchen uses: atta, ghee, gud, chai, tiffin. Make no health claims; the ingredients speak for
            themselves.
          </p>
          <div className="bb-voice">
            {voice.map((v) => (
              <div key={v.do} className="bb-voice__row">
                <p className="bb-voice__do">
                  <span>Say</span>
                  {v.do}
                </p>
                <p className="bb-voice__dont">
                  <span>Not</span>
                  {v.dont}
                </p>
              </div>
            ))}
          </div>
          <div className="bb-words">
            <div>
              <h3 className="h3">Words we use</h3>
              <p className="bb-p">atta, desi ghee, gud, jaggery, chai time, tiffin, crisp, pack, made with</p>
            </div>
            <div>
              <h3 className="h3">Words we leave out</h3>
              <p className="bb-p">
                healthy, guilt-free, superfood, clean, natural (unless proven), yummy, exclamation
                marks, emoji in product copy
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Photography */}
      <section id="photography" className="bb-sec bb-sec--parchment">
        <div className="wrap">
          <h2 className="h2">Photography</h2>
          <div className="bb-photo">
            <Image
              src={photos.attaBiscuit.src}
              alt={photos.attaBiscuit.alt}
              width={photos.attaBiscuit.width}
              height={photos.attaBiscuit.height}
              sizes="(max-width: 860px) 100vw, 55vw"
              className="bb-photo__img"
            />
            <dl className="bb-photo__rules">
              {photoRules.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <h3 className="h3 bb-sub">Four shots for every product</h3>
          <div className="bb-shots">
            {shotList.map(([k, v]) => (
              <div key={k} className="bb-shot">
                <p className="bb-shot__name">{k}</p>
                <p className="bb-muted">{v}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Packaging */}
      <section id="packaging" className="bb-sec bb-sec--parchment">
        <div className="wrap">
          <h2 className="h2">Packaging</h2>
          <p className="bb-p bb-lede">
            One pack for the whole range. The roast pouch and ivory label stay the same; the
            product name and the band at the foot take the product&rsquo;s colour.
          </p>
          <div className="bb-packs">
            {products.map((p) => (
              <PackArt key={p.slug} product={p} className="bb-packs__art" />
            ))}
          </div>
          <ol className="bb-anatomy">
            {anatomy.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ol>
        </div>
      </section>

      {/* Icons */}
      <section id="icons" className="bb-sec">
        <div className="wrap">
          <h2 className="h2">Icons</h2>
          <p className="bb-p bb-lede">
            Drawn on a 24 px grid with a 1.6 px stroke and round ends. Anything left out of the pack
            gets the same diagonal strike.
          </p>
          <div className="bb-icons">
            {iconSet.map(({ Icon, name }) => (
              <div key={name} className="bb-icon">
                <Icon className="bb-icon__svg" />
                <p>{name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Web */}
      <section id="web" className="bb-sec bb-sec--parchment">
        <div className="wrap">
          <h2 className="h2">On the website</h2>
          <div className="bb-web">
            <div className="bb-web__panel bb-web__panel--dark">
              <p className="bb-web__label">On dark</p>
              <span className="btn btn--brass">Get now</span>
            </div>
            <div className="bb-web__panel">
              <p className="bb-web__label">On light</p>
              <span className="btn btn--roast">Get notified</span>
            </div>
            <div className="bb-web__panel">
              <p className="bb-web__label">Links</p>
              <span className="link">See the atta biscuits</span>
            </div>
          </div>
          <div className="bb-rules">
            <div>
              <h3 className="h3">Buttons</h3>
              <p className="bb-p">
                A verb and a thing: Get now, Get notified. Brass on dark, roast on light. Square
                corners, capitals.
              </p>
            </div>
            <div>
              <h3 className="h3">Motion</h3>
              <p className="bb-p">
                Quiet and quick: 200 ms, easing out. Buttons press in to 97%, cards lift 2 px,
                photos ease in 3%. Nothing moves just because the page scrolled.
              </p>
            </div>
            <div>
              <h3 className="h3">Layout</h3>
              <p className="bb-p">
                Generous margins, one idea per section, the product photo big. Dark sections and
                light sections take turns.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
    <SiteFooter />
    </>
  );
}
