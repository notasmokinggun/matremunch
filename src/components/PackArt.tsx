import { seal, wordmark } from "@/components/logo-paths";
import { packStyle, type Product } from "@/config/site";

/**
 * The Matre Munch pack: a roast stand-up pouch with an ivory label,
 * the product's own colour band and the promise along the foot.
 * This is the packaging direction, drawn; it is not a photograph of a pack.
 */
export function PackArt({
  product,
  className,
  decorative = false,
}: {
  product: Product;
  className?: string;
  /** Hide from screen readers when the product is already named beside the pack. */
  decorative?: boolean;
}) {
  const weight = product.packs[0]?.label;
  const wm = wordmark.viewBox.split(" ").map(Number);
  const wmScale = 150 / wm[2];
  const words = product.name.split(" ");
  return (
    <svg
      viewBox="0 0 300 430"
      className={className}
      {...(decorative
        ? { "aria-hidden": true }
        : { role: "img", "aria-label": `Matre Munch ${product.name} pack design` })}
      style={packStyle(product)}
    >
      <defs>
        <linearGradient id={`sheen-${product.slug}`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.07" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.82" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.22" />
        </linearGradient>
        <clipPath id={`body-${product.slug}`}>
          <path d="M22 26h256l6 384a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" />
        </clipPath>
      </defs>
      {/* pouch body */}
      <path d="M22 26h256l6 384a8 8 0 0 1-8 8H24a8 8 0 0 1-8-8z" fill="var(--roast)" />
      <g clipPath={`url(#body-${product.slug})`}>
        {/* colour band */}
        <rect x="0" y="352" width="300" height="70" fill="var(--pack)" />
        {/* label */}
        <rect x="44" y="92" width="212" height="230" fill="var(--ivory)" />
        <rect x="52" y="100" width="196" height="214" fill="none" stroke="var(--brass)" strokeWidth="1" />
        <rect x="0" y="0" width="300" height="430" fill={`url(#sheen-${product.slug})`} />
      </g>
      {/* crimped top seal */}
      <path d="M22 26h256v14H22z" fill="var(--roast-2)" />
      {Array.from({ length: 31 }, (_, i) => (
        <path key={i} d={`M${26 + i * 8} 28v10`} stroke="var(--brass)" strokeOpacity="0.45" strokeWidth="1" />
      ))}
      <circle cx="150" cy="56" r="5" fill="none" stroke="var(--brass)" strokeOpacity="0.6" />
      {/* wordmark on the label */}
      <g transform={`translate(${150 - 75} 116) scale(${wmScale})`} fill="var(--roast)">
        <path d={wordmark.d} />
      </g>
      <path d="M96 146h108" stroke="var(--brass)" strokeWidth="1" />
      {/* product name */}
      <text
        x="150"
        y={words.length > 1 ? 196 : 214}
        textAnchor="middle"
        fill="var(--pack-text)"
        style={{ font: "600 40px var(--font-display-stack)", fontVariationSettings: "var(--display-axes)", letterSpacing: "-0.01em" }}
      >
        {words.map((w, i) => (
          <tspan key={w} x="150" dy={i ? 42 : 0}>
            {w}
          </tspan>
        ))}
      </text>
      <text
        x="150"
        y="282"
        textAnchor="middle"
        fill="var(--muted)"
        style={{ font: "600 9px var(--font-text-stack)", letterSpacing: "0.16em" }}
      >
        {weight ? `NET WT. ${weight.toUpperCase()}` : "COMING SOON"}
      </text>
      {/* seal, small */}
      <g transform="translate(222 300) scale(0.2)" fill="var(--brass)">
        <circle cx="120" cy="120" r="120" fill="var(--roast)" />
        <path d={seal.rings} fillRule="evenodd" />
        <path d={seal.d} />
      </g>
      {/* promise on the band */}
      <text
        x="150"
        y="392"
        textAnchor="middle"
        fill="var(--pack-ink)"
        style={{ font: "600 8px var(--font-text-stack)", letterSpacing: "0.1em" }}
      >
        NO MAIDA · NO PALM OIL · NO PRESERVATIVES
      </text>
    </svg>
  );
}
