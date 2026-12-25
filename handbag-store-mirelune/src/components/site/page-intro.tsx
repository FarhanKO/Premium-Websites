import Image from "next/image";

/** The top of an information page: centred, with an optional wide photo. */
export function PageIntro({ title, children, image, alt = "", at }: { title: string; children?: React.ReactNode; image?: string; alt?: string; at?: string }) {
  return (
    <>
      <div className="mx-auto max-w-3xl animate-fade-up px-5 pb-12 pt-10 text-center sm:pb-16 sm:pt-16">
        <h1 className="font-display text-h1">{title}</h1>
        {children && <p className="mx-auto mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-2">{children}</p>}
      </div>
      {image && (
        <div className="relative h-[48vh] min-h-72 overflow-hidden bg-paper-2 sm:h-[62vh]">
          <Image src={image} alt={alt} fill priority sizes="100vw" className="object-cover" style={at ? { objectPosition: at } : undefined} />
        </div>
      )}
    </>
  );
}
