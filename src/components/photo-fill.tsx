import Image from "next/image";
import type { Photo } from "@/lib/sample-data";

type PhotoFillProps = {
  photo: Photo;
  sizes: string;
  className?: string;
  /** Set on the one image that is visible first. */
  preload?: boolean;
};

/** Fills its nearest positioned parent. */
export function PhotoFill({
  photo,
  sizes,
  className = "object-cover",
  preload = false,
}: PhotoFillProps) {
  return (
    <Image
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      preload={preload}
      fetchPriority={preload ? "high" : undefined}
      className={className}
      style={photo.position ? { objectPosition: photo.position } : undefined}
    />
  );
}
