"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import { Check, Hand, Package, ShieldCheck, Truck } from "lucide-react";

import { ProductBadge, ProductCard } from "@/components/product/product-card";
import { MotionAccordion } from "@/components/unlumen-ui/motion-faqs-accordion";
import { buttonClasses, OptionPicker, Price, QuantityStepper, Stars, WishlistButton } from "@/components/ui/primitives";
import { completeTheLook, getCategory, getOccasion, getProduct, needsSize } from "@/lib/products";
import { messageOf, post } from "@/lib/api";
import { shippingMethods, site, type ShippingMethod } from "@/lib/site";
import type { PublicReview } from "@/server/reviews";
import { useCart, useUI } from "@/lib/store";
import { addBusinessDays, cn, formatDate, formatPrice } from "@/lib/utils";

export function ProductView({ slug, reviews }: { slug: string; reviews: PublicReview[] }) {
  const product = getProduct(slug)!;
  const [optionId, setOptionId] = React.useState(needsSize(product) ? "" : product.options[0].id);
  const [askSize, setAskSize] = React.useState(false);
  const pickerRef = React.useRef<HTMLDivElement>(null);
  const [qty, setQty] = React.useState(1);
  const [added, setAdded] = React.useState(false);
  const option = product.options.find((f) => f.id === optionId);
  const soldOut = product.stock === 0;
  const add = useCart((s) => s.add);
  const openCart = useUI((s) => s.setCartOpen);
  const hydrated = useUI((s) => s.hydrated);
  const ctaRef = React.useRef<HTMLDivElement>(null);
  const ctaVisible = useInView(ctaRef);
  const category = getCategory(product.category);

  const onAdd = () => {
    if (!option) {
      setAskSize(true);
      pickerRef.current?.scrollIntoView({ block: "center" });
      pickerRef.current?.querySelector("button")?.focus({ preventScroll: true });
      return;
    }
    add(product.slug, option.id, qty);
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
      <div className="mx-auto max-w-[1400px] px-5 pb-24 pt-6 sm:px-10">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-3">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span className="mx-1.5">/</span>
          <Link href={`/shop/?category=${product.category}`} className="hover:text-ink">{category.plural}</Link>
          <span className="mx-1.5">/</span>
          <span className="text-ink">{product.name}</span>
        </nav>

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <Gallery slug={slug} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div className="flex items-center gap-3">
                <ProductBadge product={product} className="border border-ink/15" />
                <span className="text-sm text-ink-3">{product.size}</span>
              </div>
              <h1 className="mt-4 font-display text-h1">{product.name}</h1>
              <p className="mt-2 text-lg text-ink-2">{product.tagline}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Price price={product.price} compareAt={product.compareAt} className="font-display text-3xl" />
                <a href="#reviews" className="inline-flex items-center gap-2 text-sm text-ink-2 hover:text-ink">
                  <Stars rating={product.rating} /> {product.reviewCount ? `${product.rating.toFixed(1)} · ${product.reviewCount} ${product.reviewCount === 1 ? "review" : "reviews"}` : "No reviews yet"}
                </a>
              </div>

              <p className="mt-6 leading-[1.8] text-ink-2">{product.description}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="text-ink-3">Good for:</span>
                {product.occasions.map((id) => (
                  <Link key={id} href={`/shop/?for=${id}`} className="border-b border-ink/30 pb-0.5 hover:border-wine hover:text-wine">
                    {getOccasion(id).name}
                  </Link>
                ))}
              </p>

              <div ref={pickerRef} className="mt-8">
                <p className="mb-3 text-sm">
                  {product.options[0].group}: <span className="text-ink-2">{option?.name ?? "choose yours"}</span>
                </p>
                <OptionPicker
                  options={product.options}
                  value={optionId}
                  onChange={(id) => {
                    setOptionId(id);
                    setAskSize(false);
                  }}
                />
                {askSize && <p role="alert" className="mt-3 text-sm font-medium text-danger">Please choose a size first.</p>}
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
                <WishlistButton slug={product.slug} className="size-12 shrink-0 rounded-lg border border-ink/20" />
              </div>

              <p className="mt-4 flex items-center gap-2 text-sm">
                <span className={cn("size-2 rounded-full", soldOut ? "bg-danger" : product.stock <= 8 ? "bg-clay animate-pulse" : "bg-moss")} />
                {soldOut ? "Sold out for now. Leave your email and we’ll tell you when it’s back." : product.stock <= 8 ? `Only ${product.stock} left` : "In stock, ships in 1–2 business days"}
              </p>

              {!soldOut && (
                <div className="mt-6 rounded-2xl bg-paper-2 p-4 text-sm">
                  <p className="flex items-center gap-2">
                    <Truck size={16} className="text-clay" />
                    <span>Order today, arrives <strong className="font-medium">{eta ?? "in 2–3 business days"}</strong></span>
                  </p>
                  <p className="mt-1 pl-6 text-ink-3">
                    {product.price >= site.freeShippingThreshold ? "Free standard shipping on this one." : `Free standard shipping on orders over ${formatPrice(site.freeShippingThreshold)}.`}
                  </p>
                </div>
              )}

              <ul className="mt-6 grid grid-cols-3 gap-3 text-center text-xs text-ink-2">
                {[
                  { icon: Hand, label: "Finished by hand" },
                  { icon: ShieldCheck, label: "Checked before it leaves" },
                  { icon: Package, label: product.category === "bags" ? "Comes in a dust bag" : "Packed with care" },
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
                    <Check size={15} className="text-clay" /> {h}
                  </li>
                ))}
              </ul>

              <MotionAccordion
                className="mt-6 [&>div]:p-0"
                gap={8}
                items={[
                  { question: product.category === "bags" ? "Size and what it holds" : "Size and fit", answer: `${product.size}. ${product.fit}${product.fit.endsWith(".") ? "" : "."}` },
                  { question: "Materials", answer: product.materials },
                  { question: "Care", answer: product.care },
                  {
                    question: "Shipping and returns",
                    answer: `${shippingMethods.map((m) => `${m.name}: ${formatPrice(m.price)}`).join(". ")}. Standard and international shipping are free over ${formatPrice(site.freeShippingThreshold)}. In Bangladesh you can return an unworn piece within 6 days.`,
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>

      <ReviewsBlock slug={slug} reviews={reviews} />

      <section className="mx-auto max-w-[1400px] px-5 py-20 sm:px-10 sm:py-28">
        <h2 className="font-display text-h1">Complete the look</h2>
        <p className="mt-3 text-lg text-ink-2">Pieces that go with the {product.name}.</p>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-4">
          {completeTheLook(product).map((p) => (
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
            className="fixed inset-x-3 bottom-3 z-30 flex items-center gap-3 rounded-2xl bg-wine p-2.5 pl-3 text-paper shadow-2xl lg:hidden"
          >
            <div className="relative size-11 shrink-0 overflow-hidden rounded-xl">
              <Image src={product.images[0]} alt="" fill sizes="44px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{product.name}</p>
              <p className="text-xs text-paper/60">
                {option ? `${option.name} · ` : ""}{formatPrice(product.price)}
              </p>
            </div>
            <button type="button" onClick={onAdd} className={buttonClasses({ variant: "clay", size: "sm" })}>
              Add
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Gallery({ slug }: { slug: string }) {
  const product = getProduct(slug)!;
  const [active, setActive] = React.useState(0);
  const [zoom, setZoom] = React.useState<{ x: number; y: number } | null>(null);
  const current = product.images[active];

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      {product.images.length > 1 && (
        <div className="no-scrollbar flex gap-3 overflow-x-auto md:w-20 md:flex-col" role="group" aria-label="Product photos">
          {product.images.map((v, i) => (
            <button
              key={v}
              type="button"
              aria-pressed={i === active}
              aria-label={`Photo ${i + 1}`}
              onClick={() => setActive(i)}
              className={cn("relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-lg border bg-paper-2 transition", i === active ? "border-ink" : "border-transparent opacity-70 hover:opacity-100")}
            >
              <Image src={v} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
      <div className="relative aspect-[4/5] flex-1 overflow-hidden rounded-lg bg-paper-2">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current}
            className="absolute inset-0 cursor-zoom-in"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onPointerMove={(e) => {
              if (e.pointerType !== "mouse") return;
              const r = e.currentTarget.getBoundingClientRect();
              setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
            }}
            onPointerLeave={() => setZoom(null)}
          >
            <Image
              src={current}
              alt={product.name}
              fill
              priority
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover transition-transform duration-300 ease-out"
              style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
            />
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
      <p className="flex h-12 flex-1 items-center gap-2 rounded-lg bg-paper-2 px-5 text-sm">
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
      <div className="flex h-12 items-center rounded-lg border border-ink/15 pl-5 pr-1">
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
      <div className="mx-auto grid max-w-[1400px] gap-12 px-5 sm:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 className="font-display text-h1">Reviews</h2>
          {reviews.length > 0 ? (
            <>
              <div className="mt-8 flex items-end gap-4">
                <p className="font-display text-6xl leading-none">{product.rating.toFixed(1)}</p>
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
                        className="block h-full rounded-full bg-clay"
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
            <p className="mt-6 text-ink-2">No reviews yet. Do you own this one? Tell others what it&apos;s like.</p>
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
                  options={product.options.map((f) => f.name)}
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
                  <p className="mt-2 font-display text-xl">{r.title}</p>
                  <p className="mt-1.5 leading-relaxed text-ink-2">{r.body}</p>
                  {r.detail && <p className="mt-3 text-xs text-ink-3">Chosen: {r.detail}</p>}
                </div>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ReviewForm({ slug, options, onSent }: { slug: string; options: string[]; onSent: () => void }) {
  const [rating, setRating] = React.useState(5);
  const [hover, setHover] = React.useState<number | null>(null);
  const [form, setForm] = React.useState({ author: "", title: "", body: "", option: options[0], order: "" });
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
      await post("reviews", { ...form, item: slug, detail: form.option, rating });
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
              className={cn("text-3xl leading-none transition-transform hover:scale-110", n <= (hover ?? rating) ? "text-clay" : "text-ink/15")}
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
        Which one did you choose?
        <select className={field} value={form.option} onChange={(e) => setForm({ ...form, option: e.target.value })}>
          {options.map((f) => (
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
