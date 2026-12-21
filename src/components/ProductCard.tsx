import Image from "next/image";
import Link from "next/link";
import { ArrowIcon } from "@/components/Icons";
import { fromPrice, rupees, type Product, packStyle } from "@/config/site";

export function ProductCard({ product }: { product: Product }) {
  const available = product.status === "available";
  const from = fromPrice(product);
  return (
    <Link
      href={`/${product.slug}`}
      className="card"
      style={packStyle(product)}
    >
      <span className="card__media">
        <Image
          src={product.photo.src}
          alt=""
          width={product.photo.width}
          height={product.photo.height}
          sizes="(max-width: 1023px) 70vw, 45vw"
          style={{ objectPosition: product.photo.focus }}
          className="card__img"
        />
      </span>
      <span className="card__body">
        <span className={`card__status${available ? " card__status--on" : ""}`}>
          {available ? "Available now" : "Coming soon"}
        </span>
        <span className="card__name">{product.name}</span>
        <span className="card__line">{product.line}</span>
        <span className="card__foot">
          <span>{available && from ? `From ${rupees(from)}` : "Get notified"}</span>
          <ArrowIcon className="card__arrow" />
        </span>
      </span>
    </Link>
  );
}
