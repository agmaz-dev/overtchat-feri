"use client";

import { useEffect, useRef } from "react";

export type LiveVoicePhase = "listening" | "thinking" | "speaking";

interface Point3D {
  bx: number;
  by: number;
  zC: number;
  zO: number;
  lC: number;
  lO: number;
  faceMask: number;
  phase: number;
}

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function MatrixVoiceAvatar({
  phase,
  audioLevelRef,
  size = 168,
}: {
  phase: LiveVoicePhase;
  audioLevelRef: React.MutableRefObject<number>;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let raf = 0;
    let t = 0;
    let emerge = 0.05;
    let smoothMouth = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let points: Point3D[] = [];

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      dragRotY = Math.max(-0.55, Math.min(0.55, dragRotY + (e.clientX - lastX) * 0.01));
      dragRotX = Math.max(-0.35, Math.min(0.35, dragRotX + (e.clientY - lastY) * 0.01));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);

    const loop = () => {
      if (cancelled) return;
      t += 0.028;
      emerge += (1 - emerge) * 0.06;

      const currentPhase = phaseRef.current;
      const targetMouth =
        currentPhase === "speaking"
          ? Math.min(1, Math.max(0, audioLevelRef.current * 4.2))
          : 0;
      smoothMouth += (targetMouth - smoothMouth) * 0.32;

      if (!dragging) {
        dragRotY *= 0.92;
        dragRotX *= 0.92;
      }
      const ry = Math.abs(dragRotY) < 0.001 ? 0 : dragRotY;
      const rx = Math.abs(dragRotX) < 0.001 ? 0 : dragRotX;
      const isRotated = ry !== 0 || rx !== 0;

      const W = canvas.width;
      const H = canvas.height;
      const scaleFactor = W / 200;
      ctx.fillStyle = "#040b07";
      ctx.fillRect(0, 0, W, H);

      const focal = 195 * scaleFactor;

      // Fast path (calm front-facing head): points are pre-sorted by zC once at load — zero per-frame sort = locked 60 FPS!
      if (!isRotated) {
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          const ripple = Math.sin(t * 1.1 + p.phase) * (0.9 * (1 - p.faceMask));
          const zBase = p.zC + (p.zO - p.zC) * smoothMouth;
          const lum = p.lC + (p.lO - p.lC) * smoothMouth;

          const x0 = p.bx * scaleFactor;
          const y0 = p.by * scaleFactor;
          const z2 = (zBase * emerge + ripple - 10 * emerge) * scaleFactor;
          const scale = focal / (focal - z2);
          const sx = W / 2 + x0 * scale;
          const sy = H / 2 + y0 * scale;
          if (sx < -4 || sx > W + 4 || sy < -4 || sy > H + 4) continue;

          const depthBoost = Math.max(0.45, Math.min(1.48, (z2 / scaleFactor + 44) / 56));
          const b = Math.min(1, Math.pow(lum, 0.82) * depthBoost);
          const hi = Math.max(0, b - 0.58) * 2.38;
          const r = Math.round(16 + b * 112 + hi * 118);
          const g = Math.round(78 + b * 177);
          const bl = Math.round(32 + b * 102 + hi * 108);
          const tile = Math.max(1.2, (1.7 + b * 1.6) * scale * scaleFactor);
          ctx.fillStyle = `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, bl)})`;
          ctx.fillRect(sx - tile * 0.5, sy - tile * 0.5, tile, tile);
        }
        raf = requestAnimationFrame(loop);
        return;
      }

      const projected = new Array<{
        sx: number;
        sy: number;
        z: number;
        scale: number;
        lum: number;
      }>(points.length);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const w = Math.min(1, p.faceMask * 1.35);
        const localRy = ry * w;
        const localRx = rx * w;
        const cosY = Math.cos(localRy);
        const sinY = Math.sin(localRy);
        const cosX = Math.cos(localRx);
        const sinX = Math.sin(localRx);

        const ripple = Math.sin(t * 1.1 + p.phase) * (0.9 * (1 - p.faceMask));
        const zBase = p.zC + (p.zO - p.zC) * smoothMouth;
        const lum = p.lC + (p.lO - p.lC) * smoothMouth;

        const x0 = p.bx * scaleFactor;
        const y0 = p.by * scaleFactor;
        const z0 = (zBase * emerge + ripple - 10 * emerge) * scaleFactor;

        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = y0 * cosX - z1 * sinX;
        const z2 = y0 * sinX + z1 * cosX;

        const scale = focal / (focal - z2);
        projected[i] = {
          sx: W / 2 + x1 * scale,
          sy: H / 2 + y2 * scale,
          z: z2,
          scale,
          lum,
        };
      }

      projected.sort((a, b) => a.z - b.z);

      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        if (pt.sx < -4 || pt.sx > W + 4 || pt.sy < -4 || pt.sy > H + 4) continue;
        const depthBoost = Math.max(0.45, Math.min(1.48, (pt.z / scaleFactor + 44) / 56));
        const b = Math.min(1, Math.pow(pt.lum, 0.82) * depthBoost);
        const hi = Math.max(0, b - 0.58) * 2.38;
        const r = Math.round(16 + b * 112 + hi * 118);
        const g = Math.round(78 + b * 177);
        const bl = Math.round(32 + b * 102 + hi * 108);
        const tile = Math.max(1.2, (1.7 + b * 1.6) * pt.scale * scaleFactor);
        ctx.fillStyle = `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, bl)})`;
        ctx.fillRect(pt.sx - tile * 0.5, pt.sy - tile * 0.5, tile, tile);
      }

      raf = requestAnimationFrame(loop);
    };

    void Promise.all([
      loadImg("/feri/matrix-closed.jpg"),
      loadImg("/feri/matrix-open.jpg"),
    ])
      .then(([imgC, imgO]) => {
        if (cancelled) return;
        const N = 66;
        const off = document.createElement("canvas");
        off.width = N;
        off.height = N;
        const octx = off.getContext("2d");
        if (!octx) return;

        octx.drawImage(imgC, 0, 0, N, N);
        const dataC = octx.getImageData(0, 0, N, N).data;
        octx.clearRect(0, 0, N, N);
        octx.drawImage(imgO, 0, 0, N, N);
        const dataO = octx.getImageData(0, 0, N, N).data;

        const list: Point3D[] = [];
        for (let gy = 0; gy < N; gy++) {
          for (let gx = 0; gx < N; gx++) {
            const idx = (gy * N + gx) * 4;
            const lumC = (dataC[idx] * 0.25 + dataC[idx + 1] * 0.65 + dataC[idx + 2] * 0.1) / 255;
            const lumO = (dataO[idx] * 0.25 + dataO[idx + 1] * 0.65 + dataO[idx + 2] * 0.1) / 255;

            const nx = (gx / (N - 1) - 0.5) * 2;
            const ny = (gy / (N - 1) - 0.5) * 2;
            const faceMask = Math.exp(-(nx * nx) / 0.28 - ((ny + 0.02) * (ny + 0.02)) / 0.46);
            const edgeFloor = (0.14 + 0.05 * Math.sin(gx * 0.9 + gy * 1.1)) * Math.max(0, 1 - faceMask * 1.4);
            const fLumC = Math.max(edgeFloor, lumC);
            const fLumO = Math.max(edgeFloor, lumO);
            const absX = Math.abs(nx);

            const earShape = Math.exp(-((absX - 0.53) ** 2) / 0.0055 - ((ny - 0.05) ** 2) / 0.028);
            const earRim = Math.exp(-((absX - 0.56) ** 2) / 0.0028 - ((ny - 0.03) ** 2) / 0.022);
            const earHollow = Math.exp(-((absX - 0.50) ** 2) / 0.0022 - ((ny - 0.06) ** 2) / 0.012);
            const earBoost = Math.max(0, earShape * 0.34 + earRim * 0.28 - earHollow * 0.18);

            const noseDamp = 1 - 0.52 * Math.exp(-(nx * nx) / 0.032 - ((ny - 0.03) * (ny - 0.03)) / 0.055);
            const cheekChinBoost =
              1 +
              0.22 * Math.exp(-((absX - 0.28) ** 2) / 0.04 - ((ny - 0.14) ** 2) / 0.06) +
              0.26 * Math.exp(-(nx * nx) / 0.06 - ((ny - 0.48) ** 2) / 0.05);
            const mouthCavity = Math.exp(-(nx * nx) / 0.028 - ((ny - 0.355) ** 2) / 0.0045);
            const underChinShadow = 1 - 0.52 * Math.exp(-(nx * nx) / 0.14 - ((ny - 0.66) ** 2) / 0.012);

            const effC = Math.min(1, fLumC * cheekChinBoost * underChinShadow + earBoost);
            const effO = Math.max(0.02, Math.min(1, fLumO * cheekChinBoost * underChinShadow * (1 - 0.88 * mouthCavity) + earBoost));
            const zClosed = Math.min(0.85, Math.pow(lumC, 0.75)) * noseDamp * (0.14 + faceMask * 0.95) + earBoost * 0.48;
            const zOpen = Math.max(0, Math.min(0.85, Math.pow(lumO, 0.75)) * noseDamp * (0.14 + faceMask * 0.95) * (1 - 0.75 * mouthCavity) + earBoost * 0.48);

            list.push({
              bx: nx * 106,
              by: ny * 106 - 7,
              zC: zClosed * 26,
              zO: zOpen * 26,
              lC: effC,
              lO: effO,
              faceMask: Math.max(faceMask, earShape * 0.75),
              phase: gx * 0.31 + gy * 0.27,
            });
          }
        }
        list.sort((a, b) => a.zC - b.zC);
        points = list;
        raf = requestAnimationFrame(loop);
      })
      .catch(() => undefined);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
    };
  }, [audioLevelRef]);

  return (
    <div
      className="relative shrink-0 overflow-hidden rounded-2xl border bg-[#040b07] shadow-xl cursor-grab active:cursor-grabbing"
      style={{
        width: size,
        height: size,
        borderColor: "rgba(16, 185, 129, 0.5)",
        boxShadow: "0 0 28px rgba(16, 185, 129, 0.24)",
      }}
    >
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="block size-full"
      />
    </div>
  );
}
