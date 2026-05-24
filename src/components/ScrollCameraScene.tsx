"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { useEffect, useRef, useMemo, useState, Suspense } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";

const WAYPOINTS = [
  new THREE.Vector3(0, 0, 12),
  new THREE.Vector3(4, 2, 6),
  new THREE.Vector3(-3, -1, 2),
  new THREE.Vector3(2, 3, -4),
  new THREE.Vector3(0, 0, -10),
];

const LOOK_AT = [
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(2, 0, 0),
  new THREE.Vector3(0, -1, -2),
  new THREE.Vector3(0, 1, -6),
  new THREE.Vector3(0, 0, -14),
];

function FloatingObjects() {
  const groupRef = useRef<THREE.Group>(null);

  const cubes = useMemo(() => {
    const arr: { pos: [number, number, number]; rot: [number, number, number]; scale: number; color: string }[] = [];
    for (let i = 0; i < 18; i++) {
      arr.push({
        pos: [
          (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 10,
          (Math.random() - 0.5) * 22,
        ],
        rot: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI],
        scale: 0.3 + Math.random() * 0.6,
        color: Math.random() > 0.5 ? "#06b6d4" : "#f97316",
      });
    }
    return arr;
  }, []);

  const rings = useMemo(() => {
    const arr: { pos: [number, number, number]; rot: [number, number, number] }[] = [];
    for (let i = 0; i < 6; i++) {
      arr.push({
        pos: [0, 0, -i * 4 + 2],
        rot: [Math.PI / 2, 0, (Math.random() * Math.PI) / 4],
      });
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.03;
    }
  });

  return (
    <group ref={groupRef}>
      {cubes.map((c, i) => (
        <mesh key={`c${i}`} position={c.pos} rotation={c.rot} scale={c.scale}>
          <boxGeometry args={[1, 1, 1]} />
          <meshStandardMaterial
            color={c.color}
            metalness={0.6}
            roughness={0.25}
            emissive={c.color}
            emissiveIntensity={0.15}
          />
        </mesh>
      ))}
      {rings.map((r, i) => (
        <mesh key={`r${i}`} position={r.pos} rotation={r.rot}>
          <torusGeometry args={[2.4 + i * 0.3, 0.02, 8, 100]} />
          <meshStandardMaterial
            color="#06b6d4"
            metalness={0.9}
            roughness={0.1}
            emissive="#06b6d4"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

function Particles() {
  const positions = useMemo(() => {
    const arr = new Float32Array(1500 * 3);
    for (let i = 0; i < 1500; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 20;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return arr;
  }, []);

  return (
    <Points positions={positions} stride={3}>
      <PointMaterial
        transparent
        color="#ffffff"
        size={0.025}
        sizeAttenuation
        depthWrite={false}
      />
    </Points>
  );
}

function CameraRig({ progressRef }: { progressRef: React.RefObject<number> }) {
  const { camera } = useThree();
  const curve = useMemo(
    () => new THREE.CatmullRomCurve3(WAYPOINTS, false, "catmullrom", 0.4),
    []
  );
  const lookCurve = useMemo(
    () => new THREE.CatmullRomCurve3(LOOK_AT, false, "catmullrom", 0.4),
    []
  );
  const tmpLook = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const t = Math.max(0, Math.min(1, progressRef.current));
    const pos = curve.getPointAt(t);
    camera.position.lerp(pos, 0.1);
    lookCurve.getPointAt(t, tmpLook);
    camera.lookAt(tmpLook);
  });

  return null;
}

export default function ScrollCameraScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<number>(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!sectionRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: sectionRef.current,
      start: "top top",
      end: "+=2400",
      pin: true,
      pinSpacing: true,
      scrub: 0.6,
      onUpdate: (self) => {
        progressRef.current = self.progress;
      },
    });

    return () => {
      trigger.kill();
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative h-screen w-full overflow-hidden bg-[#06060b]">
      {mounted && (
      <Canvas
        camera={{ position: [0, 0, 12], fov: 55 }}
        dpr={[1, 2]}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#06060b"]} />
        <fog attach="fog" args={["#06060b", 8, 30]} />
        <ambientLight intensity={0.4} />
        <pointLight position={[10, 10, 10]} intensity={1.4} color="#06b6d4" />
        <pointLight position={[-10, -10, -10]} intensity={0.8} color="#f97316" />
        <Suspense fallback={null}>
          <FloatingObjects />
          <Particles />
          <CameraRig progressRef={progressRef} />
        </Suspense>
      </Canvas>
      )}

      <div className="pointer-events-none absolute top-12 left-12 max-w-md">
        <div className="mono text-[11px] uppercase tracking-[0.3em] text-cyan-400/80 mb-3">
          02 · Scroll-pinned camera
        </div>
        <h2 className="display text-white text-3xl md:text-5xl font-medium">
          A camera traveling through the scene.
        </h2>
        <p className="mt-4 text-white/50 text-sm md:text-base leading-relaxed">
          GSAP ScrollTrigger pins this section while scroll progress drives a
          Catmull–Rom curve. The camera follows waypoints and looks ahead.
        </p>
      </div>

      <div className="pointer-events-none absolute bottom-12 right-12 mono text-[10px] uppercase tracking-[0.3em] text-white/30">
        Catmull-Rom · 5 waypoints · pinSpacing=true
      </div>
    </section>
  );
}
