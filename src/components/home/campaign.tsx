import Link from "next/link";
import { PhotoFill } from "@/components/photo-fill";
import { campaign } from "@/lib/sample-data";

export function Campaign() {
  return (
    <section className="relative mt-6 flex aspect-4/5 max-h-[56rem] w-full items-end justify-center overflow-hidden md:aspect-video">
      <PhotoFill photo={campaign.photo} sizes="100vw" />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-3/4 bg-linear-to-t from-black/85 via-black/60 to-transparent md:h-1/2 md:from-black/70 md:via-black/35"
      />
      <div className="relative px-gutter pb-12 text-center text-white lg:pb-16">
        <h2 className="section-title">{campaign.title}</h2>
        <p className="mt-2 text-base">{campaign.description}</p>
        <Link
          href={campaign.href}
          prefetch={false}
          className="button button-outline mt-6"
        >
          Explore
        </Link>
      </div>
    </section>
  );
}
