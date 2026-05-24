"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Mesh } from "three";

function Knot() {
  const ref = useRef<Mesh>(null);
  const target = useRef({ x: 0, y: 0 });

  useFrame((state, delta) => {
    if (!ref.current) return;
    const { pointer } = state;
    target.current.x += (pointer.y * 0.35 - target.current.x) * 0.05;
    target.current.y += (pointer.x * 0.35 - target.current.y) * 0.05;
    ref.current.rotation.x += delta * 0.12 + target.current.x * 0.01;
    ref.current.rotation.y += delta * 0.18 + target.current.y * 0.01;
    ref.current.rotation.x = target.current.x + ref.current.rotation.x * 0.999;
    ref.current.rotation.y = target.current.y + ref.current.rotation.y * 0.999;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.2} floatIntensity={0.6}>
      <mesh ref={ref} castShadow receiveShadow>
        <torusKnotGeometry args={[1, 0.32, 220, 32]} />
        <meshStandardMaterial
          color="#0c0c12"
          metalness={1}
          roughness={0.18}
          envMapIntensity={1.2}
        />
      </mesh>
    </Float>
  );
}

export default function HeroScene() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <section className="relative h-screen w-full overflow-hidden bg-[#0a0a0f]">
      {mounted && (
      <Canvas
        camera={{ position: [0, 0, 4.5], fov: 45 }}
        dpr={[1, 2]}
        gl={{ antialias: true, alpha: true }}
      >
        <color attach="background" args={["#0a0a0f"]} />
        <ambientLight intensity={0.25} />
        <pointLight position={[5, 5, 5]} intensity={2.5} color="#06b6d4" />
        <pointLight position={[-5, -3, -2]} intensity={1.6} color="#f97316" />
        <Suspense fallback={null}>
          <Knot />
          <Environment preset="night" />
        </Suspense>
      </Canvas>
      )}

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="mono text-[11px] uppercase tracking-[0.32em] text-cyan-400/80 mb-6">
          <span className="inline-block h-px w-8 bg-cyan-400/60 align-middle mr-3" />
          A portfolio piece · Fernando Mastrapa
        </div>
        <h1 className="display text-white text-[clamp(2.5rem,9vw,8rem)] font-medium max-w-[14ch]">
          Cinematic web demo
          <span className="text-cyan-400"> · 2026</span>
        </h1>
        <p className="mt-8 max-w-xl text-white/60 text-base md:text-lg px-6 leading-relaxed">
          R3F · ScrollTrigger · Lenis · Framer Motion. Built to feel like a
          film, not a brochure.
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3">
        <div className="mono text-[10px] uppercase tracking-[0.3em] text-white/40">
          Scroll to explore
        </div>
        <div className="h-10 w-px bg-gradient-to-b from-white/50 to-transparent animate-pulse" />
      </div>
    </section>
  );
}
