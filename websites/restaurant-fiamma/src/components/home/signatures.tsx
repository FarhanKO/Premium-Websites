"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

import { buttonClasses } from "@/components/ui/button-classes";
import { SectionTitle } from "@/components/ui/primitives";
import { TiltCard } from "@/components/unlumen-ui/tilt-card";
import { signatureDishes } from "@/lib/menu";
import { useUI } from "@/lib/store";

/** Loader-sized image so the floating photo in TiltCard stays light. */
const thumb = (src: string) => src.startsWith("/") ? src : `${src}?w=640&q=72&auto=format&fit=crop`;

export function Signatures() {
  const openDish = useUI((s) => s.openDish);
  return (
    <section className="mx-auto max-w-[1440px] px-5 pb-28 sm:px-8 lg:px-12 lg:pb-36">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <SectionTitle
          eyebrow="Signatures"
          title="The ones people"
          accent="come back for"
          intro="The dishes our regulars order again and again. Tap one for allergens, pairings and the story behind it."
        />
        <Link href="/menu/" className={buttonClasses({ variant: "outline", className: "self-start lg:self-auto" })}>
          Full menu <ArrowRight size={16} />
        </Link>
      </div>

      <div className="mt-14 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {signatureDishes().map((dish, i) => (
          <motion.div
            key={dish.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ delay: i * 0.08, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
          >
            <TiltCard
              role="button"
              tabIndex={0}
              aria-label={`${dish.name}, $${dish.price}. View details`}
              onClick={() => openDish(dish.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openDish(dish.id);
                }
              }}
              // the warm glow below follows the cursor through CSS variables, no re-render
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
                e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
              }}
              className="!h-[400px] cursor-pointer !rounded-[26px] !bg-card !transition-[scale,box-shadow] hover:!scale-[1.03] hover:shadow-[0_30px_60px_-30px_rgba(60,40,20,0.45)]"
              title={dish.name}
              description={dish.description}
              imageSrc={thumb(dish.image!)}
              imageAlt={dish.name}
              imageClassName="!top-auto bottom-[-18px] !-right-8 !w-[78%] aspect-[4/3] object-cover !rounded-2xl shadow-[0_20px_40px_-18px_rgba(60,40,20,0.55)]"
              tiltProps={{ rotationFactor: 9 }}
              spotlight={false}
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{ background: "radial-gradient(280px circle at var(--mx, 50%) var(--my, 50%), rgba(248, 230, 192, 0.85), transparent 70%)" }}
              />
              <span className="inline-flex items-center text-sm font-medium">
                <span className={dish.badge ? "rounded-l-full bg-secondary px-2.5 py-1" : "rounded-full bg-secondary px-2.5 py-1"}>${dish.price}</span>
                {dish.badge && <span className="rounded-r-full bg-saffron-3 px-2.5 py-1 text-[#8a5a0c]">{dish.badge}</span>}
              </span>
            </TiltCard>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
