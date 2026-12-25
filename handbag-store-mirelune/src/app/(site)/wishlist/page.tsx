"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Heart } from "lucide-react";

import { ProductCard } from "@/components/product/product-card";
import { buttonClasses } from "@/components/ui/primitives";
import { getProduct, needsSize } from "@/lib/products";
import { useCart, useUI, useWishlist } from "@/lib/store";

export default function WishlistPage() {
  const hydrated = useUI((s) => s.hydrated);
  const slugs = useWishlist((s) => s.slugs);
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  const items = slugs.map((s) => getProduct(s)).filter((p) => p !== undefined);

  if (!hydrated) return <div className="min-h-[70vh]" aria-busy="true" />;

  const ready = items.filter((p) => p.stock > 0 && !needsSize(p));

  return (
    <div className="mx-auto max-w-[1400px] px-5 pb-28 pt-12 sm:px-10 sm:pt-16">
      <div className="flex flex-col gap-6 border-b border-ink/10 pb-10 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-h1">Wishlist</h1>
          <p className="mt-4 text-ink-2">{items.length ? `${items.length} saved ${items.length === 1 ? "piece" : "pieces"}, kept in this browser.` : "Pieces you save will appear here."}</p>
          {items.some(needsSize) && <p className="mt-1 text-ink-2">Clothes and boots need a size, so open them to choose one.</p>}
        </div>
        {ready.length > 0 && (
          <button
            type="button"
            onClick={() => {
              ready.forEach((p) => add(p.slug, p.options[0].id));
              openCart(true);
            }}
            className={buttonClasses()}
          >
            {ready.length === items.length ? "Add all to bag" : `Add ${ready.length} to bag`} <ArrowRight size={16} />
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mx-auto max-w-md py-24 text-center">
          <div className="mx-auto grid size-20 place-items-center rounded-full bg-paper-2">
            <Heart size={28} className="text-ink-3" />
          </div>
          <p className="mt-6 font-display text-3xl">Nothing saved yet</p>
          <p className="mt-2 text-ink-2">Tap the heart on anything to keep it for later.</p>
          <Link href="/shop/" className={buttonClasses({ size: "lg", className: "mt-8" })}>
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {items.map((p) => (
              <motion.li key={p.slug} layout exit={{ opacity: 0, scale: 0.95 }}>
                <ProductCard product={p} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
