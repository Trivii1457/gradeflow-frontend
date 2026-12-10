"use client";
import { useEffect, useRef } from "react";

// Tramado ordenado (Bayer 4×4): umbral por posición, así 4 grises bastan para un degradado.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const LEVELS = [9, 30, 66, 140]; // el primero es el fondo (--color-base)
const CELL = 4; // px por punto
const FRAME_MS = 50; // 20 fps: suficiente para un movimiento lento

/** Intensidad de luz 0..1 en (x, y) normalizados; `a` es el ancho/alto del lienzo. */
function light(x: number, y: number, a: number, t: number) {
  const X = x * a;
  let v = 0;
  // Haces diagonales que barren despacio, como una pasada de evaluación.
  for (let k = 0; k < 3; k++) {
    const angle = 0.75 + k * 0.55 + 0.12 * Math.sin(t * 0.11 + k * 2);
    const cx = a * (0.25 + 0.3 * k) + 0.25 * Math.sin(t * 0.09 + k);
    const d = (X - cx) * Math.sin(angle) - (y - 0.5) * Math.cos(angle);
    v += (0.55 - k * 0.12) * Math.exp(-d * d * 26);
  }
  const gx = a * (0.6 + 0.15 * Math.sin(t * 0.17)), gy = 0.35 + 0.12 * Math.cos(t * 0.13);
  v += 0.75 * Math.exp(-((X - gx) ** 2 + (y - gy) ** 2) * 4);
  v *= 0.85 + 0.15 * Math.sin(X * 7 + y * 5 - t * 0.6);
  // Curva: sombras más hondas y luces concentradas, para que el texto encima se lea.
  return Math.min(1, Math.max(0, v * (1.05 - 0.55 * y))) ** 1.6;
}

/** Campo de luz tramado de fondo. Decorativo; quieto con prefers-reduced-motion. */
export default function Dither({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const box = canvas.parentElement!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0, h = 0, img: ImageData | null = null, raf = 0, last = 0, visible = true;
    const t0 = performance.now() - 40000; // arranca a mitad de recorrido, no en la pose inicial

    function draw(now: number) {
      if (!img) return;
      const t = (now - t0) / 1000, a = w / h, d = img.data;
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const q = light(x / w, y / h, a, t) * (LEVELS.length - 1);
          const base = Math.floor(q);
          const g = LEVELS[Math.min(LEVELS.length - 1, base + (q - base > BAYER[(y & 3) * 4 + (x & 3)] ? 1 : 0))];
          const i = (y * w + x) * 4;
          d[i] = g; d[i + 1] = g; d[i + 2] = g + 2; d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    }
    function resize() {
      w = Math.max(1, Math.ceil(box.clientWidth / CELL));
      h = Math.max(1, Math.ceil(box.clientHeight / CELL));
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * CELL}px`; // celdas exactas: la rejilla de encima coincide
      canvas.style.height = `${h * CELL}px`;
      img = ctx.createImageData(w, h);
      draw(performance.now());
    }
    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden || now - last < FRAME_MS) return;
      last = now;
      draw(now);
    }

    const sized = new ResizeObserver(resize);
    sized.observe(box);
    const seen = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    seen.observe(box);
    if (!still) raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      sized.disconnect();
      seen.disconnect();
    };
  }, []);

  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <canvas ref={ref} className="absolute top-0 left-0 [image-rendering:pixelated]" />
      {/* Rejilla de 1 px entre puntos: el aspecto de trama impresa. */}
      <div className="absolute inset-0 bg-[linear-gradient(var(--color-base)_1px,transparent_1px),linear-gradient(90deg,var(--color-base)_1px,transparent_1px)] bg-size-[4px_4px]" />
    </div>
  );
}
