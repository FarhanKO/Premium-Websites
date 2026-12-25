"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { Price, Swatch, WishlistButton } from "@/components/ui/primitives";
import { type Product } from "@/lib/products";
import { useCart, useUI } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductBadge({ product, className }: { product: Product; className?: string }) {
  const label = product.stock === 0 ? "Sold out" : product.compareAt ? "Sale" : product.badge;
  if (!label) return null;
  return (
    <span
      className={cn(
        "px-2.5 py-1.5 text-[11px] font-medium tracking-[0.02em]",
        label === "Sold out" ? "bg-ink text-paper" : label === "Sale" ? "bg-danger text-paper" : "bg-paper text-ink",
        className,
      )}
    >
      {label}
    </span>
  );
}

export function ProductCard({ product, priority = false, sizes = "(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw" }: { product: Product; priority?: boolean; sizes?: string }) {
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  const soldOut = product.stock === 0;
  const href = `/shop/${product.slug}/`;

  return (
    <article className="group relative">
      <div className="relative aspect-[0.8] overflow-hidden bg-paper-2 sm:aspect-[0.86]">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            priority={priority}
            sizes={sizes}
            className={cn(
              "object-cover transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-[1.045]",
              product.images[1] && "group-hover:opacity-0",
              soldOut && "grayscale-[0.5]",
            )}
          />
          {product.images[1] && (
            <Image
              src={product.images[1]}
              alt=""
              fill
              sizes={sizes}
              className="scale-[1.045] object-cover opacity-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}
        </Link>
        <ProductBadge product={product} className="pointer-events-none absolute left-2.5 top-2.5 sm:left-3.5 sm:top-3.5" />
        <WishlistButton slug={product.slug} className="absolute right-2 top-2 size-9 bg-paper/95 text-ink sm:right-3 sm:top-3" size={16} />
        {!soldOut && (
          <button
            type="button"
            onClick={() => {
              add(product.slug, product.scents[0].id);
              openCart(true);
            }}
            className="absolute inset-x-2 bottom-2 flex h-11 items-center justify-between bg-paper px-4 text-[13px] font-medium transition-[opacity,transform,background-color,color] duration-300 hover:bg-forest hover:text-paper sm:inset-x-3 sm:bottom-3 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
            aria-label={`Quick add ${product.name}, ${product.scents[0].name}`}
          >
            Quick add <Plus size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h3 className="font-medium leading-snug">
          <Link href={href} className="underline-offset-4 hover:underline">
            {product.name}
          </Link>
        </h3>
        <Price price={product.price} compareAt={product.compareAt} className="shrink-0 flex-col items-end gap-0 text-sm sm:flex-row sm:items-baseline sm:gap-2" />
      </div>
      <p className="mt-1 text-[13px] leading-snug text-ink-3">{product.size}</p>
      <p className="mt-2.5 flex items-center gap-1.5 text-xs text-ink-3">
        {product.scents.map((f) => (
          <Swatch key={f.id} scent={f} size={12} />
        ))}
        <span className="ml-1">{product.scents.length > 1 ? `${product.scents.length} scents` : product.scents[0]?.name}</span>
      </p>
    </article>
  );
}
