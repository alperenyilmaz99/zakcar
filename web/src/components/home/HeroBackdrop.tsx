"use client";

import { useEffect, useRef } from "react";
import { HERO_BACKDROP } from "@/lib/promo";

export function HeroBackdrop({ src }: { src: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const node = frame.current;
    const image = photo.current;
    if (!node || !image) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      if (reduced) {
        image.style.transform = "";
        return;
      }
      const box = node.getBoundingClientRect();
      if (box.height < 10) {
        image.style.transform = "";
        return;
      }
      const percent = Math.min(1, Math.max(0, -box.top / box.height));
      const scale = 1.08 + percent * 0.12;
      image.style.transform = `scale(${scale})`;
    };
    const onScroll = () => {
      if (frameId) return;
      frameId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [src]);

  return (
    <div ref={frame} className="pointer-events-none absolute inset-0 hidden overflow-hidden lg:block">
      <img
        ref={photo}
        src={src || HERO_BACKDROP}
        alt=""
        className="h-full w-full origin-center object-cover object-[center_72%] will-change-transform"
      />
    </div>
  );
}
