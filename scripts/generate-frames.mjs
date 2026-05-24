// Generate 30 SVG frames of a rotating polygon with gradient.
// Run: node scripts/generate-frames.mjs
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = resolve(__dirname, "..", "public", "sequence");
mkdirSync(outDir, { recursive: true });

const FRAMES = 30;
const SIZE = 800;
const CX = SIZE / 2;
const CY = SIZE / 2;

function polygonPath(sides, radius, rotation, cx, cy) {
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i / sides) * Math.PI * 2;
    pts.push([cx + Math.cos(a) * radius, cy + Math.sin(a) * radius]);
  }
  return "M" + pts.map((p) => `${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" L") + " Z";
}

for (let f = 0; f < FRAMES; f++) {
  const t = f / FRAMES;
  const rot = t * Math.PI * 2;
  const sides = 6;
  const r1 = 240 + Math.sin(t * Math.PI * 2) * 30;
  const r2 = 160 + Math.cos(t * Math.PI * 2) * 25;
  const r3 = 90 + Math.sin(t * Math.PI * 4) * 12;

  const hue1 = 188 + Math.sin(t * Math.PI * 2) * 20;
  const hue2 = 22 + Math.cos(t * Math.PI * 2) * 15;

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" width="${SIZE}" height="${SIZE}">
  <defs>
    <radialGradient id="bg" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="hsl(${hue1}, 85%, 18%)" stop-opacity="1"/>
      <stop offset="100%" stop-color="#06060b" stop-opacity="1"/>
    </radialGradient>
    <linearGradient id="stroke1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="hsl(${hue1}, 90%, 60%)"/>
      <stop offset="100%" stop-color="hsl(${hue2}, 90%, 60%)"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="3" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#bg)"/>
  <g filter="url(#glow)" fill="none" stroke="url(#stroke1)" stroke-width="2">
    <path d="${polygonPath(sides, r1, rot, CX, CY)}" opacity="0.85"/>
    <path d="${polygonPath(sides, r2, -rot * 1.3, CX, CY)}" opacity="0.7"/>
    <path d="${polygonPath(sides, r3, rot * 2, CX, CY)}" opacity="0.95" stroke-width="3"/>
  </g>
  <g fill="hsl(${hue1}, 90%, 70%)" opacity="0.7">
    ${Array.from({ length: 12 }, (_, i) => {
      const a = rot * 1.7 + (i / 12) * Math.PI * 2;
      const rr = 280 + Math.sin(t * Math.PI * 4 + i) * 20;
      const x = CX + Math.cos(a) * rr;
      const y = CY + Math.sin(a) * rr;
      return `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="2.5"/>`;
    }).join("")}
  </g>
  <text x="${SIZE - 30}" y="${SIZE - 30}" font-family="monospace" font-size="14" fill="rgba(255,255,255,0.4)" text-anchor="end">FRAME ${String(f + 1).padStart(3, "0")}/${FRAMES}</text>
</svg>`;

  const name = `frame-${String(f + 1).padStart(3, "0")}.svg`;
  writeFileSync(resolve(outDir, name), svg, "utf8");
}

console.log(`Generated ${FRAMES} frames in ${outDir}`);
