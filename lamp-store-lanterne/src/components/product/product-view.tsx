"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Box, Check, Package, RotateCcw, ShieldCheck, Truck } from "lucide-react";

import { ProductBadge, ProductCard } from "@/components/product/product-card";
import { LampViewer } from "@/components/three/lamp-viewer";
import { AppleSwitch } from "@/components/unlumen-ui/apple-switch";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { buttonClasses, FinishPicker, Price, QuantityStepper, Stars, WishlistButton } from "@/components/ui/primitives";
import { getCategory, getProduct, relatedProducts } from "@/lib/products";
import { messageOf, post } from "@/lib/api";
import { shippingMethods, site, type ShippingMethod } from "@/lib/site";
import type { PublicReview } from "@/server/reviews";
import { useCart, useUI } from "@/lib/store";
import { addBusinessDays, cn, formatDate, formatPrice } from "@/lib/utils";

export function ProductView({ slug, reviews }: { slug: string; reviews: PublicReview[] }) {
  const product = getProduct(slug)!;
  const [finishId, setFinishId] = React.useState(product.finishes[0].id);
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const finish = product.finishes.find((f) => f.id === finishId)!;
  const soldOut = product.stock === 0;
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  const hydrated = useUI((s) => s.hydrated);
  const ctaRef = React.useRef<HTMLDivElement>(null);
  const ctaVisible = useInView(ctaRef);
  const category = getCategory(product.category);

  const onAdd = () => {
    add(product.slug, finish.id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
    openCart(true);
  };

  const standard: ShippingMethod | undefined = shippingMethods[0];
  const eta = hydrated && standard
    ? `${formatDate(addBusinessDays(new Date(), standard.minDays))} – ${formatDate(addBusinessDays(new Date(), standard.maxDays))}`
    : null;

  return (
    <>
      <div className="mx-auto max-w-[1600px] px-4 pb-24 pt-8 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-3">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span className="mx-1.5">/</span>
          <Link href={`/shop/?category=${product.category}`} className="hover:text-ink">{category.plural}</Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Gallery slug={slug} finishId={finishId} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div className="flex items-center gap-3">
                <ProductBadge product={product} className="border border-ink/10" />
                <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-3">{category.name} · by {product.designer}</span>
              </div>
              <h1 className="mt-4 font-display text-[clamp(2.6rem,4.4vw,4.2rem)] leading-[0.95] tracking-[-0.035em]">{product.name}</h1>
              <p className="mt-2 text-lg text-ink-2">{product.tagline}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Price price={product.price} compareAt={product.compareAt} className="font-display text-3xl" />
                <a href="#reviews" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink">
                  <Stars rating={product.rating} /> {product.reviewCount ? `${product.rating.toFixed(1)} · ${product.reviewCount} ${product.reviewCount === 1 ? "review" : "reviews"}` : "No reviews yet"}
                </a>
              </div>

              <p className="mt-6 leading-relaxed text-ink-2">{product.description}</p>

              <div className="mt-8">
                <p className="mb-3 text-sm">
                  Finish — <span className="text-ink-2">{finish.name}</span>
                </p>
                <FinishPicker finishes={product.finishes} value={finishId} onChange={setFinishId} />
              </div>

              <div ref={ctaRef} className="mt-8 flex gap-3">
                {soldOut ? (
                  <NotifyMe slug={slug} />
                ) : (
                  <>
                    <QuantityStepper value={qty} onChange={setQty} max={Math.min(10, product.stock)} />
                    <button type="button" onClick={onAdd} className={buttonClasses({ size: "lg", className: "h-12 flex-1 px-5" })}>
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.span
                          key={added ? "added" : "add"}
                          initial={{ y: 14, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={{ y: -14, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="inline-flex items-center gap-2"
                        >
                          {added ? (
                            <>
                              <Check size={18} /> Added to bag
                            </>
                          ) : (
                            <span className="whitespace-nowrap">
                              Add to bag<span className="hidden sm:inline"> — {formatPrice(product.price * qty)}</span>
                            </span>
                          )}
                        </motion.span>
                      </AnimatePresence>
                    </button>
                  </>
                )}
                <WishlistButton slug={product.slug} className="size-12 shrink-0 border border-ink/15" />
              </div>

              <p className="mt-4 flex items-center gap-2 text-sm">
                <span className={cn("size-2 rounded-full", soldOut ? "bg-danger" : product.stock <= 8 ? "bg-ember animate-pulse" : "bg-moss")} />
                {soldOut ? "Sold out — back early next year" : product.stock <= 8 ? `Only ${product.stock} left in this batch` : "In stock, ships in 1–2 business days"}
              </p>

              {!soldOut && (
                <div className="mt-6 rounded-2xl bg-paper-2 p-4 text-sm">
                  <p className="flex items-center gap-2">
                    <Truck size={16} className="text-ember" />
                    Order today, arrives <strong className="font-medium">{eta ?? "in 4–6 business days"}</strong>
                  </p>
                  <p className="mt-1 pl-6 text-ink-3">
                    {product.price >= site.freeShippingThreshold ? "Free standard shipping on this piece." : `Free standard shipping on orders over ${formatPrice(site.freeShippingThreshold)}.`}
                  </p>
                </div>
              )}

              <ul className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-ink-2">
                {[
                  { icon: RotateCcw, label: "30-day free returns" },
                  { icon: ShieldCheck, label: "5-year warranty" },
                  { icon: Package, label: "Plastic-free packaging" },
                ].map(({ icon: Icon, label }) => (
                  <li key={label} className="flex flex-col items-center gap-2 rounded-2xl border border-ink/10 px-2 py-3">
                    <Icon size={18} className="text-ink-3" />
                    {label}
                  </li>
                ))}
              </ul>

              <ul className="mt-8 space-y-2">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-center gap-2.5 text-sm">
                    <Check size={15} className="text-ember" /> {h}
                  </li>
                ))}
              </ul>

              <MotionAccordion
                className="mt-6 [&>div]:p-0 [&_button]:px-5 [&_button]:py-3 [&_p]:text-base [&_p]:leading-7 [&_[role=region]>div]:px-5"
                gap={8}
                items={[
                  {
                    question: "Dimensions & materials",
                    answer: (
                      <span className="block space-y-1">
                        <span className="block"><strong className="font-medium text-ink">Size:</strong> {product.dimensions}</span>
                        <span className="block"><strong className="font-medium text-ink">Materials:</strong> {product.materials}</span>
                        <span className="block"><strong className="font-medium text-ink">Bulb:</strong> {product.bulb}</span>
                        <span className="block"><strong className="font-medium text-ink">Designer:</strong> {product.designer}</span>
                      </span>
                    ),
                  },
                  {
                    question: "Shipping & returns",
                    answer: `${shippingMethods.map((m) => `${m.name}: ${formatPrice(m.price)}`).join(". ")}. Standard shipping is free over ${formatPrice(site.freeShippingThreshold)}. Return any unused piece within 30 days.`,
                  },
                  {
                    question: "Care",
                    answer: "Dust with a dry, soft cloth. Brass is left unlacquered and will gently darken; restore the shine with a little brass polish if you prefer it bright.",
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      <ReviewsBlock slug={slug} reviews={reviews} />

      <section className="mx-auto max-w-[1600px] px-4 py-24 sm:px-8">
        <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] leading-none tracking-[-0.03em]">You may also like</h2>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {relatedProducts(product).map((p) => (
            <ProductCard key={p.slug} product={p} />
          ))}
        </div>
      </section>

      <AnimatePresence>
        {!ctaVisible && !soldOut && (
          <motion.div
            initial={{ y: "120%" }}
            animate={{ y: 0 }}
            exit={{ y: "120%" }}
            transition={{ type: "spring", stiffness: 300, damping: 32 }}
            className="fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-2xl bg-night p-2.5 pl-3 text-paper shadow-2xl lg:hidden"
          >
            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl">
              <Image src={product.images[0]} alt="" fill sizes="44px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-xs text-paper/60">
                {finish.name} · {formatPrice(product.price)}
              </p>
            </div>
            <button type="button" onClick={onAdd} className={buttonClasses({ variant: "ember", size: "sm" })}>
              Add
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Gallery({ slug, finishId }: { slug: string; finishId: string }) {
  const product = getProduct(slug)!;
  const finish = product.finishes.find((f) => f.id === finishId)!;
  const views = [...(product.model ? ["3d"] : []), ...product.images];
  const [active, setActive] = React.useState(0);
  const [lit, setLit] = React.useState(true);
  const [zoom, setZoom] = React.useState<{ x: number; y: number } | null>(null);
  const current = views[active];

  return (
    <div className="flex flex-col-reverse gap-4 md:flex-row">
      {views.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col" role="tablist" aria-label="Product views">
          {views.map((v, i) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={i === active}
              aria-label={v === "3d" ? "Interactive 3D view" : `Photo ${product.model ? i : i + 1}`}
              onClick={() => setActive(i)}
              className={cn("relative aspect-square w-20 shrink-0 overflow-hidden rounded-xl bg-paper-2 ring-offset-2 ring-offset-paper transition", i === active ? "ring-2 ring-ink" : "opacity-70 hover:opacity-100")}
            >
              {v === "3d" ? (
                <span className="grid h-full w-full place-items-center bg-night text-ember-2">
                  <Box size={22} />
                  <span className="absolute bottom-1.5 font-mono text-[9px] uppercase tracking-widest">3D</span>
                </span>
              ) : (
                <Image src={v} alt="" fill sizes="80px" className="object-cover" />
              )}
            </button>
          ))}
        </div>
      )}

      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-[28px] bg-paper-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={current} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            {current === "3d" ? (
              <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_35%,#4a3e33,#1c1814_70%,#100e0c)]">
                <LampViewer className="h-full w-full" profile={product.model!} color={finish.hex} metal={finish.metal} on={lit} />
                <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl bg-night-2/70 px-4 py-3 text-paper backdrop-blur">
                  <p className="text-sm">
                    {finish.name} <span className="text-paper/55">· drag to rotate</span>
                  </p>
                  <div className="flex items-center gap-2 text-xs text-paper/60">
                    {lit ? "On" : "Off"}
                    <AppleSwitch tone="ember" size="sm" checked={lit} onCheckedChange={setLit} aria-label="Toggle light" />
                  </div>
                </div>
              </div>
            ) : (
              <div
                className="absolute inset-0 cursor-zoom-in"
                onPointerMove={(e) => {
                  if (e.pointerType !== "mouse") return;
                  const r = e.currentTarget.getBoundingClientRect();
                  setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
                }}
                onPointerLeave={() => setZoom(null)}
              >
                <Image
                  src={current}
                  alt={`${product.name} in ${finish.name}`}
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover transition-transform duration-300 ease-out"
                  style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function NotifyMe({ slug }: { slug: string }) {
  const [email, setEmail] = React.useState("");
  const [done, setDone] = React.useState(false);
  const [error, setError] = React.useState("");
  if (done)
    return (
      <p className="flex h-12 flex-1 items-center gap-2 rounded-full bg-paper-2 px-5 text-sm">
        <Check size={16} className="text-moss" /> We&apos;ve saved your address for when it&apos;s back.
      </p>
    );
  return (
    <form
      className="flex flex-1 flex-col gap-1"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return setError("Please enter a valid email.");
        try {
          await post("subscribe", { email, item: slug });
          setDone(true);
        } catch (err) {
          setError(messageOf(err));
        }
      }}
    >
      <div className="flex h-12 items-center rounded-full border border-ink/15 pl-5 pr-1">
        <label htmlFor="notify-email" className="sr-only">Email for restock alert</label>
        <input id="notify-email" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="Email me when it's back" className="min-w-0 flex-1 bg-transparent text-sm outline-none" aria-invalid={!!error} />
        <button type="submit" className={buttonClasses({ size: "sm" })}>Notify me</button>
      </div>
      {error && <p className="pl-5 text-xs text-danger">{error}</p>}
    </form>
  );
}

function ReviewsBlock({ slug, reviews }: { slug: string; reviews: PublicReview[] }) {
  const product = getProduct(slug)!;
  const [writing, setWriting] = React.useState(false);
  const [sent, setSent] = React.useState(false);
  const breakdown = [5, 4, 3, 2, 1].map((stars) => {
    const count = reviews.filter((r) => r.rating === stars).length;
    return { stars, count, pct: reviews.length ? (count / reviews.length) * 100 : 0 };
  });

  return (
    <section id="reviews" className="scroll-mt-24 bg-paper-2 py-24">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-4 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-[clamp(2.2rem,4vw,3.6rem)] leading-none tracking-[-0.03em]">Reviews</h2>
          {reviews.length > 0 ? (
            <>
              <div className="mt-8 flex items-end gap-4">
                <p className="font-display text-7xl leading-none tracking-tight">{product.rating.toFixed(1)}</p>
                <div className="pb-1">
                  <Stars rating={product.rating} size={18} />
                  <p className="mt-1 text-sm text-ink-2">{product.reviewCount} {product.reviewCount === 1 ? "review" : "reviews"}</p>
                </div>
              </div>
              <ul className="mt-8 space-y-2">
                {breakdown.map((b) => (
                  <li key={b.stars} className="flex items-center gap-3 text-sm">
                    <span className="w-10 tabular-nums text-ink-2">{b.stars} ★</span>
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
                      <motion.span
                        className="block h-full rounded-full bg-ember"
                        initial={{ width: 0 }}
                        whileInView={{ width: `${b.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </span>
                    <span className="w-10 text-right tabular-nums text-ink-2">{b.count}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="mt-6 text-ink-2">No reviews yet. Own this one? Tell others what it&apos;s like.</p>
          )}
          <button type="button" onClick={() => {
              setWriting((w) => !w);
              setSent(false);
            }} className={buttonClasses({ variant: "outline", className: "mt-8" })}>
            {writing ? "Cancel" : "Write a review"}
          </button>
        </div>

        <div className="lg:col-span-8">
          <AnimatePresence initial={false}>
            {writing && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                <ReviewForm
                  slug={slug}
                  finishes={product.finishes.map((f) => f.name)}
                  onSent={() => {
                    setWriting(false);
                    setSent(true);
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
          {sent && <p role="status" className="mb-6 rounded-2xl bg-moss/10 px-5 py-4">Thank you. We read every review before it&apos;s published.</p>}
          <ul className="divide-y divide-ink/10">
            {reviews.map((r) => (
              <motion.li key={r.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-4 py-7 sm:grid-cols-[180px_1fr]">
                <div className="text-sm">
                  <p className="font-medium">{r.author}</p>
                  {r.verified && (
                    <p className="mt-2 inline-flex items-center gap-1 text-xs text-moss">
                      <Check size={12} /> Bought it here
                    </p>
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-3">
                    <Stars rating={r.rating} />
                    <span className="text-xs text-ink-3">{r.date}</span>
                  </div>
                  <p className="mt-2 font-display text-xl tracking-tight">{r.title}</p>
                  <p className="mt-1.5 leading-relaxed text-ink-2">{r.body}</p>
                  {r.detail && <p className="mt-3 text-xs text-ink-3">Finish: {r.detail}</p>}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ slug, finishes, onSent }: { slug: string; finishes: string[]; onSent: () => void }) {
  const [rating, setRating] = React.useState(5);
  const [hover, setHover] = React.useState<number | null>(null);
  const [form, setForm] = React.useState({ author: "", title: "", body: "", finish: finishes[0], order: "" });
  const [problem, setProblem] = React.useState("");
  const [sending, setSending] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!form.author.trim()) next.author = "Add your name";
    if (form.title.trim().length < 3) next.title = "Add a short headline";
    if (form.body.trim().length < 20) next.body = "Tell us a little more (20+ characters)";
    setErrors(next);
    if (Object.keys(next).length) return;
    setSending(true);
    setProblem("");
    try {
      await post("reviews", { ...form, item: slug, detail: form.finish, rating });
      onSent();
    } catch (err) {
      setProblem(messageOf(err));
      setSending(false);
    }
  };

  const field = "mt-1.5 w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 outline-none transition focus:border-ink";
  return (
    <form onSubmit={submit} noValidate className="mb-8 grid gap-4 rounded-3xl bg-surface p-6 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <p className="text-sm">Your rating</p>
        <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label="Rating">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              role="radio"
              aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? "s" : ""}`}
              onMouseEnter={() => setHover(n)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setRating(n)}
              className={cn("text-3xl leading-none transition-transform hover:scale-110", n <= (hover ?? rating) ? "text-ember" : "text-ink/15")}
            >
              ★
            </button>
          ))}
        </div>
      </div>
      <label className="text-sm">
        Name
        <input className={field} value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} aria-invalid={!!errors.author} />
        {errors.author && <span className="mt-1 block text-xs text-danger">{errors.author}</span>}
      </label>
      <label className="text-sm">
        Finish
        <select className={field} value={form.finish} onChange={(e) => setForm({ ...form, finish: e.target.value })}>
          {finishes.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
      </label>
      <label className="text-sm sm:col-span-2">
        Headline
        <input className={field} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} aria-invalid={!!errors.title} />
        {errors.title && <span className="mt-1 block text-xs text-danger">{errors.title}</span>}
      </label>
      <label className="text-sm sm:col-span-2">
        Review
        <textarea rows={4} className={field} value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} aria-invalid={!!errors.body} />
        {errors.body && <span className="mt-1 block text-xs text-danger">{errors.body}</span>}
      </label>
      <div className="sm:col-span-2">
        <label className="mb-4 block text-sm">
          Order number (optional, shows you bought it here)
          <input className={field} value={form.order} onChange={(e) => setForm({ ...form, order: e.target.value.toUpperCase() })} />
        </label>
        <button type="submit" disabled={sending} className={buttonClasses()}>{sending ? "Sending…" : "Send review"}</button>
        {problem && <p role="alert" className="mt-3 text-sm text-danger">{problem}</p>}
      </div>
    </form>
  );
}
