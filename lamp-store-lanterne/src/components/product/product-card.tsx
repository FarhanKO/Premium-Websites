"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus } from "lucide-react";

import { Tilt } from "@/components/unlumen-ui/tilt";
import { Price, Swatch, WishlistButton } from "@/components/ui/primitives";
import { getCategory, type Product } from "@/lib/products";
import { useCart, useUI } from "@/lib/store";
import { cn } from "@/lib/utils";

export function ProductBadge({ product, className }: { product: Product; className?: string }) {
  const label = product.stock === 0 ? "Sold out" : product.compareAt ? "Sale" : product.badge;
  if (!label) return null;
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em]",
        label === "Sold out" && "bg-ink/80 text-paper",
        label === "Sale" && "bg-danger text-paper",
        label === "New" && "bg-paper text-ink",
        label === "Bestseller" && "bg-ember text-night",
        label === "Limited" && "bg-night text-ember-2",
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
      <Tilt rotationFactor={5} springOptions={{ stiffness: 220, damping: 22 }} className="relative">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-paper-2">
          <Link href={href} aria-label={product.name} className="absolute inset-0">
            <Image
              src={product.images[0]}
              alt={product.name}
              fill
              priority={priority}
              sizes={sizes}
              className={cn(
                "object-cover transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05]",
                product.images[1] && "group-hover:opacity-0",
                soldOut && "grayscale-[0.4]",
              )}
            />
            {product.images[1] && (
              <Image
                src={product.images[1]}
                alt=""
                fill
                sizes={sizes}
                className="scale-[1.05] object-cover opacity-0 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:opacity-100"
              />
            )}
          </Link>

          <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between">
            <ProductBadge product={product} />
            <span />
          </div>
          <WishlistButton slug={product.slug} className="absolute right-3 top-3 size-9 bg-paper/85 text-ink backdrop-blur" size={16} />

          {!soldOut && (
            <button
              type="button"
              onClick={() => {
                add(product.slug, product.finishes[0].id);
                openCart(true);
              }}
              className="absolute bottom-3 right-3 inline-flex h-10 items-center gap-1.5 rounded-full bg-ink pl-3 pr-4 text-sm font-medium text-paper shadow-lg transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:bg-ember hover:text-night md:translate-y-3 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:focus-visible:translate-y-0 md:focus-visible:opacity-100"
              aria-label={`Quick add ${product.name}, ${product.finishes[0].name}`}
            >
              <Plus size={16} /> <span className="hidden sm:inline">Quick add</span>
            </button>
          )}
        </div>
      </Tilt>

      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-medium tracking-tight">
            <Link href={href} className="hover:underline hover:underline-offset-4">
              {product.name}
            </Link>
          </h3>
          <p className="mt-0.5 truncate text-sm text-ink-3">{getCategory(product.category).name}</p>
        </div>
        <Price price={product.price} compareAt={product.compareAt} className="shrink-0 text-[15px]" />
      </div>
      <div className="mt-2.5 flex items-center gap-1.5">
        {product.finishes.map((f) => (
          <Swatch key={f.id} finish={f} size={12} />
        ))}
        {product.finishes.length > 1 && <span className="ml-1 text-xs text-ink-3">{product.finishes.length} finishes</span>}
      </div>
    </article>
  );
}
