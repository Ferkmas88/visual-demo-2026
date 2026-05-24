"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const CARDS = [
  {
    n: "01",
    title: "R3F + drei",
    body: "React-Three-Fiber lets us treat Three.js scenes as React components. drei adds primitives — Float, Environment, Points — that turn 200-line examples into 20.",
    accent: "cyan",
  },
  {
    n: "02",
    title: "Lenis + ScrollTrigger",
    body: "Lenis owns smooth-scroll. GSAP ScrollTrigger gets ticks from Lenis via the raf bridge, so pinning + scrubbing stay in lockstep with the easing.",
    accent: "orange",
  },
  {
    n: "03",
    title: "Framer Motion",
    body: "useScroll + useTransform map scroll progress to any value — opacity, y, scale, color. Three cards, three parallax speeds, zero scroll listeners by hand.",
    accent: "cyan",
  },
];

function Card({
  card,
  i,
  total,
}: {
  card: (typeof CARDS)[number];
  i: number;
  total: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [80 + i * 20, -80 - i * 20]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.25, 0.75, 1],
    [0, 1, 1, 0]
  );

  const accentClass =
    card.accent === "cyan"
      ? "border-cyan-500/30 hover:border-cyan-500/60"
      : "border-orange-500/30 hover:border-orange-500/60";
  const accentText =
    card.accent === "cyan" ? "text-cyan-400" : "text-orange-400";

  return (
    <motion.div
      ref={ref}
      style={{ y, opacity }}
      className={`relative bg-white/[0.02] backdrop-blur-sm border ${accentClass} rounded-lg p-8 md:p-10 transition-colors duration-500`}
    >
      <div
        className={`mono text-xs uppercase tracking-[0.3em] ${accentText} mb-4`}
      >
        {card.n} / {String(total).padStart(2, "0")}
      </div>
      <h3 className="display text-white text-2xl md:text-3xl font-medium mb-4">
        {card.title}
      </h3>
      <p className="text-white/55 text-sm md:text-base leading-relaxed">
        {card.body}
      </p>
    </motion.div>
  );
}

export default function ParallaxCards() {
  return (
    <section className="relative w-full bg-[#0a0a0f] py-32 md:py-48">
      <div className="max-w-6xl mx-auto px-8">
        <div className="mb-20 text-center">
          <div className="mono text-[11px] uppercase tracking-[0.3em] text-cyan-400/80 mb-3">
            04 · The stack
          </div>
          <h2 className="display text-white text-4xl md:text-6xl font-medium max-w-3xl mx-auto">
            Built with the tools film editors wish they had.
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {CARDS.map((c, i) => (
            <Card key={c.n} card={c} i={i} total={CARDS.length} />
          ))}
        </div>

        <footer className="mt-32 pt-12 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-sm">
          <div className="mono text-white/40 uppercase tracking-[0.25em] text-[11px]">
            Fernando Mastrapa · Digital AM · Louisville KY
          </div>
          <div className="mono text-white/30 text-[11px] uppercase tracking-[0.25em]">
            Next.js 16 · React 19 · 2026
          </div>
        </footer>
      </div>
    </section>
  );
}
