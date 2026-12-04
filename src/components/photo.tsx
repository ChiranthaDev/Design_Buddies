import Image from "next/image";

/** Cropped photo. Give it a size or aspect ratio through className. */
export function Photo({
  src,
  alt,
  sizes,
  className = "",
  badge,
  eager = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  badge?: string;
  eager?: boolean;
}) {
  return (
    <div className={`relative overflow-hidden rounded-card bg-linen ${className}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        className="object-cover"
      />
      {badge && (
        <span className="absolute bottom-3 left-3 rounded-full bg-forest/90 px-3 py-1 text-[0.8125rem] font-semibold text-white">
          {badge}
        </span>
      )}
    </div>
  );
}
