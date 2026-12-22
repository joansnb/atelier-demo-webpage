import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { hero } from "@/lib/sample-data";

export function Hero() {
  return (
    <section className="relative flex h-[calc(100svh-2.5rem)] min-h-[34rem] items-end justify-center bg-neutral-600 text-white">
      <PhotoFill photo={hero.photo} sizes="100vw" preload />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent via-35% to-black/60"
      />
      <div className="relative px-gutter pb-12 text-center lg:pb-16">
        <h1 className="text-3xl font-medium tracking-tight lg:text-4xl">
          {hero.title}
        </h1>
        <p className="mt-2 text-base">{hero.description}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/collections/women"
            prefetch={false}
            className="button button-white"
          >
            Shop women
          </Link>
          <Link
            href="/collections/men"
            prefetch={false}
            className="button button-white"
          >
            Shop men
          </Link>
        </div>
      </div>
    </section>
  );
}
