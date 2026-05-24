"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const FRAME_COUNT = 30;

function framePath(i: number) {
  return `/sequence/frame-${String(i + 1).padStart(3, "0")}.svg`;
}

export default function ImageSequence() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [frame, setFrame] = useState(0);
  const [loaded, setLoaded] = useState(false);

  // Preload all frames
  useEffect(() => {
    let cancelled = false;
    const imgs = Array.from({ length: FRAME_COUNT }, (_, i) => {
      const img = new Image();
      img.src = framePath(i);
      return img;
    });
    Promise.all(
      imgs.map(
        (img) =>
          new Promise<void>((resolve) => {
            if (img.complete) resolve();
            else {
              img.onload = () => resolve();
              img.onerror = () => resolve();
            }
          })
      )
    ).then(() => {
      if (!cancelled) setLoaded(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!sectionRef.current) return;
    const obj = { f: 0 };
    const tween = gsap.to(obj, {
      f: FRAME_COUNT - 1,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "+=1800",
        scrub: 0.4,
        pin: true,
      },
      onUpdate: () => {
        setFrame(Math.round(obj.f));
      },
    });
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const labels = [
    "Sequence loads · 30 frames",
    "Driven by scroll progress",
    "Pre-cached in memory",
    "requestAnimationFrame swap",
    "Cinema, but for the web",
  ];
  const labelIndex = Math.min(
    labels.length - 1,
    Math.floor((frame / FRAME_COUNT) * labels.length)
  );

  return (
    <section
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#0a0a0f] flex items-center justify-center"
    >
      <div className="absolute inset-0 grid grid-cols-1 md:grid-cols-2 items-center max-w-7xl mx-auto px-8 md:px-16 gap-8">
        <div className="order-2 md:order-1 max-w-md">
          <div className="mono text-[11px] uppercase tracking-[0.3em] text-cyan-400/80 mb-3">
            03 · Image sequence
          </div>
          <h2 className="display text-white text-3xl md:text-5xl font-medium mb-6">
            Frame-by-frame, scroll-driven.
          </h2>
          <p className="text-white/50 text-sm md:text-base leading-relaxed mb-6">
            30 SVG frames preloaded into memory, swapped on every scroll tick.
            No video, no MP4 — just pixel-perfect control over playback.
          </p>
          <div className="mono text-cyan-400 text-sm h-6">
            {loaded ? labels[labelIndex] : "Loading frames..."}
          </div>
          <div className="mt-6 mono text-[10px] uppercase tracking-[0.3em] text-white/30">
            Frame {String(frame + 1).padStart(3, "0")} / {FRAME_COUNT}
          </div>
        </div>

        <div className="order-1 md:order-2 flex items-center justify-center">
          <div className="relative w-full aspect-square max-w-md">
            <img
              ref={imgRef}
              src={framePath(frame)}
              alt={`Frame ${frame + 1}`}
              className="w-full h-full object-contain"
              draggable={false}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
