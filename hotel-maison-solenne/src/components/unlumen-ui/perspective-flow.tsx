"use client";

import { useRef, type CSSProperties, type RefObject } from "react";
import {
  motion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react"; // Solenne: framer-motion ships today as motion; the GSAP engine was dropped
import { cn } from "@/lib/utils";

export interface PerspectiveFlowImage {
  src: string;
  alt?: string;
}

export interface PerspectiveFlowProps {
  /** Array of image sources to display in the grid. */
  images: PerspectiveFlowImage[];
  /** Perspective depth in pixels applied to each card. @default 1000 */
  perspective?: number;
  /** Max grid width. @default "900px" */
  maxWidth?: string;
  /** Gap between grid items. Accepts px number or CSS string. @default "1.5rem" */
  gap?: number | string;
  /** Vertical gap between grid rows. Defaults to `gap` when not provided. */
  verticalGap?: number | string;
  /** Minimum card width used by auto-fit responsive columns. @default 240 */
  minItemWidth?: number;
  /** Optional scrollable container element used as the animation scroller. */
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /** Additional class name on the root element. */
  className?: string;
}

const DEFAULT_PERSPECTIVE = 1000;
const DEFAULT_MIN_ITEM_WIDTH = 240;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function toCssLength(value: number | string | undefined, fallback: string) {
  if (typeof value === "number") return `${value}px`;
  return value ?? fallback;
}

function useFilterTransform(
  blur: MotionValue<number>,
  brightness: MotionValue<number>,
  contrast: MotionValue<number>,
) {
  return useTransform(
    [blur, brightness, contrast],
    ([b, br, c]: number[]) => `blur(${b}px) brightness(${br}%) contrast(${c}%)`,
  );
}

function MotionCard({
  src,
  alt,
  isLeft,
  perspective,
  dynamicsScale,
  scrollContainerRef,
}: {
  src: string;
  alt: string;
  isLeft: boolean;
  perspective: number;
  dynamicsScale: number;
  scrollContainerRef?: RefObject<HTMLElement | null>;
}) {
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    container: scrollContainerRef,
    offset: ["start end", "end start"],
  });

  const tiltScale = 0.6 + dynamicsScale * 0.4;
  const pct = (value: number) => `${value * dynamicsScale}%`;

  const rotateX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [70 * tiltScale, 0, -50 * tiltScale],
  );
  const rotateZ = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    isLeft
      ? [5 * tiltScale, 0, -1 * tiltScale]
      : [-5 * tiltScale, 0, 1 * tiltScale],
  );
  const x = useTransform(
    scrollYProgress,
    [0, 0.5, 0.7, 1],
    isLeft ? [pct(-60), "0%", "0%", pct(-10)] : [pct(40), "0%", "0%", pct(10)],
  );
  const skewX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    isLeft
      ? [-5 * tiltScale, 0, 5 * tiltScale]
      : [5 * tiltScale, 0, -5 * tiltScale],
  );
  const y = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [pct(40), "0%", pct(-10)],
  );

  // Solenne: on an ivory page the cards wash out to light instead of falling to black.
  const blur = useTransform(scrollYProgress, [0, 0.5, 1], [7, 0, 4]);
  const brightness = useTransform(scrollYProgress, [0, 0.5, 1], [160, 100, 140]);
  const contrast = useTransform(scrollYProgress, [0, 0.5, 1], [55, 100, 65]);
  const opacity = useTransform(scrollYProgress, [0, 0.35, 0.5, 0.8, 1], [0, 0.85, 1, 0.9, 0.2]);
  const scaleY = useTransform(scrollYProgress, [0, 0.5, 1], [1.8, 1, 1.1]);

  const filter = useFilterTransform(blur, brightness, contrast);

  return (
    <motion.figure
      ref={ref}
      className="relative z-10 m-0"
      style={
        {
          perspective: `${perspective}px`,
          willChange: "transform",
        } as CSSProperties
      }
    >
      <motion.div
        className="relative aspect-[1/1.2] w-full overflow-hidden rounded-xs"
        style={{ y, x, rotateX, rotateZ, skewX, filter, scaleY, opacity }}
      >
        <motion.div
          className="absolute inset-0 h-full w-full bg-cover bg-center"
          style={{ backgroundImage: `url(${src})` }}
          role="img"
          aria-label={alt}
        />
      </motion.div>
    </motion.figure>
  );
}

function MotionGrid({
  images,
  perspective = DEFAULT_PERSPECTIVE,
  maxWidth = "900px",
  gap = "1.5rem",
  verticalGap,
  minItemWidth = DEFAULT_MIN_ITEM_WIDTH,
  scrollContainerRef,
  className,
}: PerspectiveFlowProps) {
  const dynamicsScale = clamp(perspective / DEFAULT_PERSPECTIVE, 0.35, 1.2);
  const spacingScale = clamp(1 / dynamicsScale, 0.85, 1.8);
  const maxWidthCss = toCssLength(maxWidth, "900px");
  const columnGap = toCssLength(gap, "1.5rem");
  const rowGap = toCssLength(verticalGap, columnGap);
  const effectiveColumnGap = `calc(${columnGap} * ${spacingScale})`;
  const effectiveRowGap = `calc(${rowGap} * ${spacingScale})`;
  const constrainedMaxWidth = `min(${maxWidthCss}, calc(${minItemWidth * 2}px + ${effectiveColumnGap}))`;

  return (
    <div className={cn("relative w-full overflow-hidden", className)}>
      <div className="relative w-full overflow-hidden">
        <section className="relative grid w-full place-items-center">
          <div
            className="relative mb-[10vh] grid w-full py-[20vh]"
            style={{
              maxWidth: constrainedMaxWidth,
              columnGap: effectiveColumnGap,
              rowGap: effectiveRowGap,
              gridTemplateColumns: `repeat(auto-fit, minmax(${minItemWidth}px, 1fr))`,
            }}
          >
            {images.map((img, i) => {
              const isLeft = i % 2 === 0;
              return (
                <MotionCard
                  key={i}
                  src={img.src}
                  alt={img.alt ?? `Image ${i + 1}`}
                  isLeft={isLeft}
                  perspective={perspective}
                  dynamicsScale={dynamicsScale}
                  scrollContainerRef={scrollContainerRef}
                />
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function PerspectiveFlow(props: PerspectiveFlowProps) {
  return <MotionGrid {...props} />;
}

export default PerspectiveFlow;
