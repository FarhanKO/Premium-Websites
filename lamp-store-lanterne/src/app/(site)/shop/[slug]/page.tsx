import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductView } from "@/components/product/product-view";
import { publicUrl } from "@/lib/public-url";
import { getCategory, getProduct } from "@/lib/products";
import { site } from "@/lib/site";
import { loadLive } from "@/server/live";
import { publishedReviews } from "@/server/reviews";

const shareImage = (src: string) => (src.startsWith("/") ? `${publicUrl}${src}` : `${src}?w=1200&q=75&auto=format&fit=crop`);

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await loadLive();
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) return {};
  return {
    title: product.name,
    alternates: { canonical: `shop/${product.slug}/` },
    description: `${product.tagline}. ${product.description}`,
    openGraph: {
      title: `${product.name} · ${site.name}`,
      description: product.tagline,
      images: [{ url: shareImage(product.images[0]) }],
    },
  };
}

export default async function ProductPage({ params }: Props) {
  await loadLive();
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();
  const reviews = await publishedReviews(product.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    image: product.images.map(shareImage),
    category: getCategory(product.category).name,
    brand: { "@type": "Brand", name: site.name },
    ...(product.reviewCount > 0 && { aggregateRating: { "@type": "AggregateRating", ratingValue: product.rating, reviewCount: product.reviewCount } }),
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <>
      {/* Escape "<" so no product text can ever close the script tag early. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ProductView slug={product.slug} reviews={reviews} />
    </>
  );
}
