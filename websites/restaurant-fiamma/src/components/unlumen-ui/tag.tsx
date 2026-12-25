"use client";

import * as React from "react";
import { Flame, Leaf, Nut, Sprout, Star, WheatOff } from "lucide-react";
import { motion, type HTMLMotionProps } from "motion/react";

import { cn } from "@/lib/utils";

// Fiamma: the six demo variants are swapped for menu dietary labels.
export type TagVariant =
  | "vegetarian"
  | "vegan"
  | "glutenFree"
  | "spicy"
  | "nuts"
  | "signature";

// Fiamma: "xs" added for compact menu rows.
export type TagSize = "xs" | "sm" | "md" | "lg";

type TagIcon = React.ComponentType<{ className?: string }>;

type TagVariantConfig = {
  label: string;
  icon: TagIcon;
  container: string;
  text: string;
  iconColor: string;
  shadowColor: string;
};

const TAG_VARIANTS = {
  vegetarian: {
    label: "Vegetarian",
    icon: Leaf,
    container: "border-[#4f6b3a] bg-[#eef3e6]",
    text: "text-[#3d5a2c]",
    iconColor: "text-[#5f8046]",
    shadowColor: "rgba(79,107,58,0.9)",
  },
  vegan: {
    label: "Vegan",
    icon: Sprout,
    container: "border-[#2f7d5b] bg-[#e6f4ec]",
    text: "text-[#226347]",
    iconColor: "text-[#2f8f63]",
    shadowColor: "rgba(47,125,91,0.9)",
  },
  glutenFree: {
    label: "Gluten-free",
    icon: WheatOff,
    container: "border-[#c98a1c] bg-[#fdf3dd]",
    text: "text-[#8a5a0c]",
    iconColor: "text-[#d39a2a]",
    shadowColor: "rgba(201,138,28,0.9)",
  },
  spicy: {
    label: "Spicy",
    icon: Flame,
    container: "border-[#cf3a24] bg-[#fdebe6]",
    text: "text-[#b3301c]",
    iconColor: "text-[#e2533b]",
    shadowColor: "rgba(207,58,36,0.9)",
  },
  nuts: {
    label: "Contains nuts",
    icon: Nut,
    container: "border-[#8a5a35] bg-[#f6ece3]",
    text: "text-[#734a2a]",
    iconColor: "text-[#9a6a43]",
    shadowColor: "rgba(138,90,53,0.9)",
  },
  signature: {
    label: "Signature",
    icon: Star,
    container: "border-[#1e1a16] bg-[#f6f1e7]",
    text: "text-[#1e1a16]",
    iconColor: "text-[#cf3a24]",
    shadowColor: "rgba(30,26,22,0.9)",
  },
} satisfies Record<TagVariant, TagVariantConfig>;

const sizeStyles: Record<
  TagSize,
  {
    container: string;
    icon: string;
    label: string;
  }
> = {
  xs: {
    container: "gap-1 rounded-full border-[1.5px] px-2 py-0.5",
    icon: "size-3",
    label: "text-[11px] leading-4 tracking-[-0.01em]",
  },
  sm: {
    container: "gap-2 rounded-[1.35rem] border-[2px] px-3 py-2",
    icon: "size-4",
    label: "text-base",
  },
  md: {
    container: "gap-3 rounded-[1.8rem] border-[3px] px-4 py-2.5",
    icon: "size-5",
    label: "text-[2rem] leading-none",
  },
  lg: {
    container: "gap-4 rounded-[2.1rem] border-[3px] px-5 py-3",
    icon: "size-6",
    label: "text-[2.25rem] leading-none",
  },
};

export interface TagProps extends Omit<HTMLMotionProps<"div">, "style"> {
  label?: string;
  variant?: TagVariant;
  size?: TagSize;
  icon?: React.ReactNode;
  animated?: boolean;
}

export type TagGroupItem = {
  id?: string;
  label?: string;
  variant: TagVariant;
  icon?: React.ReactNode;
};

export interface TagGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  items?: TagGroupItem[];
  size?: TagSize;
  animated?: boolean;
  staggerDelay?: number;
}

export const defaultTagItems: TagGroupItem[] = [
  { variant: "vegetarian" },
  { variant: "vegan" },
  { variant: "glutenFree" },
  { variant: "spicy" },
  { variant: "nuts" },
  { variant: "signature" },
];

export const tagVariants = Object.keys(TAG_VARIANTS) as TagVariant[];

export function Tag({
  label,
  variant = "vegetarian",
  size = "md",
  icon,
  animated = true,
  className,
  ...props
}: Readonly<TagProps>) {
  const config = TAG_VARIANTS[variant];
  const sizeStyle = sizeStyles[size];
  const Icon = config.icon;
  const baseShadow = `-3px 6px 0 0 ${config.shadowColor}`;
  const hoverShadow = `-1.5px 3px 0 0 ${config.shadowColor}`;
  const pressedShadow = `0px 0px 0 0 ${config.shadowColor}`;

  return (
    <motion.div
      initial={
        animated
          ? {
              x: 0,
              y: 0,
              boxShadow: baseShadow,
            }
          : undefined
      }
      animate={
        animated
          ? {
              x: 0,
              y: 0,
              boxShadow: baseShadow,
            }
          : undefined
      }
      whileHover={
        animated
          ? {
              x: -3,
              y: 4,
              boxShadow: hoverShadow,
            }
          : undefined
      }
      whileTap={
        animated
          ? {
              x: -8,
              y: 8,
              boxShadow: pressedShadow,
            }
          : undefined
      }
      transition={{ type: "spring", stiffness: 360, damping: 24, mass: 0.6 }}
      className={cn(
        "inline-flex w-fit items-center font-medium tracking-[-0.045em]",
        "select-none border-solid backdrop-blur-sm",
        sizeStyle.container,
        config.container,
        className,
      )}
      {...props}
    >
      <motion.span
        animate={
          animated
            ? {
                rotate: [0, -4, 0],
                y: [0, -2, 0],
              }
            : undefined
        }
        transition={{ duration: 3, ease: "easeInOut", repeat: Infinity }}
        className="inline-flex shrink-0 items-center justify-center"
      >
        {icon ?? <Icon className={cn(sizeStyle.icon, config.iconColor)} />}
      </motion.span>

      <span className={cn("truncate", sizeStyle.label, config.text)}>
        {label ?? config.label}
      </span>
    </motion.div>
  );
}

export function TagGroup({
  items = defaultTagItems,
  size = "md",
  animated = true,
  staggerDelay = 0.08,
  className,
  ...props
}: Readonly<TagGroupProps>) {
  return (
    <div
      className={cn("flex w-full flex-col items-start gap-10", className)}
      {...props}
    >
      {items.map((item, index) => {
        const key = item.id ?? `${item.variant}-${item.label ?? index}`;

        return (
          <motion.div
            key={key}
            initial={animated ? { opacity: 0, x: -18, scale: 0.96 } : false}
            animate={animated ? { opacity: 1, x: 0, scale: 1 } : undefined}
            transition={{
              delay: index * staggerDelay,
              duration: 0.45,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Tag
              variant={item.variant}
              label={item.label}
              icon={item.icon}
              size={size}
              animated={animated}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
