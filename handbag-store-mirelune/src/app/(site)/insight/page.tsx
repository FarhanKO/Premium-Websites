import type { Metadata } from "next";

import { Logo } from "@/components/site/logo";
import { ButtonLink } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Product insight",
  alternates: { canonical: "insight/" },
  description: "What we think about when we make a Mirelune piece.",
};

const paragraphs = [
  "Mirelune was created for women who carry more than just possessions. They carry ambition, responsibility and quiet strength. Every creation begins with an understanding of modern femininity: elegant, composed and deeply self-assured.",
  "We believe true elegance should feel natural, never forced. That belief guides every decision we make, from selecting genuine leather to refining clean silhouettes and thoughtful details that support real, everyday life. Our creations are designed to move effortlessly with you, adapting to your routines while keeping their refinement.",
  "Functionality is never an afterthought. Each piece is carefully structured to offer comfort, balance and reliability, so it feels as good to use as it does to carry. Over time, our creations are meant to age gracefully, becoming more personal with every moment they accompany you.",
  "Mirelune exists to celebrate confidence that doesn’t seek attention: elegance that speaks softly, yet leaves a lasting impression.",
];

export default function InsightPage() {
  return (
    <div className="grid place-items-center bg-clay-2 px-4 py-14 sm:py-24">
      <article className="w-full max-w-3xl animate-fade-up rounded-lg bg-paper px-6 py-12 text-center shadow-[0_30px_80px_-40px_rgba(44,37,33,0.5)] sm:p-16">
        <Logo mark className="h-20" />
        <h1 className="mt-8 font-display text-h1">Product insight</h1>
        <div className="mt-8 space-y-6 text-pretty text-lg leading-relaxed text-ink-2">
          {paragraphs.map((p) => (
            <p key={p.slice(0, 20)}>{p}</p>
          ))}
        </div>
        <ButtonLink href="/shop/" size="lg" className="mt-10">See the collection</ButtonLink>
      </article>
    </div>
  );
}
