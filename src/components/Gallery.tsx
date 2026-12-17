"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { UnitImage } from "@/lib/data/types";

/**
 * Product gallery after the live page: one large photo and four thumbnails,
 * a "Photos (N)" button, and a full-screen viewer (native <dialog>) with
 * arrows, keyboard and swipe.
 */
export function Gallery({ images, title }: { images: UnitImage[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  const touchX = useRef<number | null>(null);
  const count = images.length;

  const open = useCallback((i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  }, []);
  const step = useCallback((d: number) => setIndex((i) => (i + d + count) % count), [count]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [step]);

  if (count === 0) {
    return <div className="gallery gallery--empty">Photos coming soon</div>;
  }

  const [main, ...rest] = images;
  const thumbs = rest.slice(0, 4);

  return (
    <div className={`gallery gallery--${Math.min(thumbs.length, 4)}`}>
      <button type="button" className="gallery__main" onClick={() => open(0)} aria-label={`Open photo 1 of ${count}`}>
        <Image src={main.url} alt={main.alt ?? title} width={main.width} height={main.height}
          sizes="(min-width: 990px) 48vw, 100vw" priority />
        <span className="gallery__count">Photos ({count})</span>
      </button>
      {thumbs.map((img, i) => (
        <button key={img.url} type="button" className="gallery__thumb" onClick={() => open(i + 1)}
          aria-label={`Open photo ${i + 2} of ${count}`}>
          <Image src={img.url} alt={img.alt ?? `${title}, photo ${i + 2}`} width={img.width} height={img.height}
            sizes="(min-width: 990px) 24vw, 50vw" />
        </button>
      ))}

      <dialog
        ref={dialog}
        className="viewer"
        aria-label={`${title} photos`}
        onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => {
          if (touchX.current == null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div className="viewer__bar">
          <span>{index + 1} / {count}</span>
          <button type="button" className="viewer__close" onClick={() => dialog.current?.close()} aria-label="Close">×</button>
        </div>
        <div className="viewer__stage">
          <button type="button" className="viewer__nav viewer__nav--prev" onClick={() => step(-1)} aria-label="Previous photo">‹</button>
          <Image key={images[index].url} src={images[index].url} alt={images[index].alt ?? `${title}, photo ${index + 1}`}
            width={images[index].width} height={images[index].height} sizes="100vw" />
          <button type="button" className="viewer__nav viewer__nav--next" onClick={() => step(1)} aria-label="Next photo">›</button>
        </div>
      </dialog>
    </div>
  );
}
