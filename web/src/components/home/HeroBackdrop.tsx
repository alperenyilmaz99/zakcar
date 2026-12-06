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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frameId = 0;
    const update = () => {
      frameId = 0;
      const box = node.getBoundingClientRect();
      if (box.height < 10) {
        image.style.transform = "";
        return;
      }
      const percent = Math.min(1, Math.max(0, -box.top / box.height));
      const shift = percent * 12;
      const scale = 1 + percent * 0.28;
      image.style.transform = `translateY(-${shift}%) scale(${scale})`;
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
    <div ref={frame} className="pointer-events-none hidden w-full overflow-hidden lg:block">
      <img
        ref={photo}
        src={src || HERO_BACKDROP}
        alt=""
        className="block h-auto w-full origin-bottom will-change-transform"
      />
    </div>
  );
}
