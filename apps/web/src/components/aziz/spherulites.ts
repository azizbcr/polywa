/**
 * The wallpaper: isotactic PP spherulites seen between crossed polarisers, drawn in code.
 *
 * Physics kept on purpose, because the boot sequence *is* the crystallisation:
 *  - nuclei appear at random times and grow radially at one speed, so neighbours meet on straight or
 *    hyperbolic borders (the arrival-time construction used for Avrami / Johnson-Mehl tessellations);
 *  - the isotropic melt is dark under crossed polarisers, a spherulite is bright except along the
 *    polariser directions (the Maltese cross, intensity ∝ sin²2φ);
 *  - the fraction that has crystallised is the boot progress bar.
 * Everything else (fibril texture, banding, tint) is look. It is a representative image, and the
 * "About this desktop" panel says so.
 */

export interface Crystal {
  /** Jump to the fully crystallised picture. */
  finish(): void;
  destroy(): void;
}

interface Options {
  /** Animate growth (boot) or draw the final picture as soon as it is computed. */
  grow: boolean;
  durationMs: number;
  onProgress?: (fraction: number) => void;
  onDone?: () => void;
}

type Seed = { x: number; y: number; t0: number; b: number; band: number; bp: number; p1: number; p2: number; p3: number };

const MELT = pack(11, 11, 10);

function pack(r: number, g: number, b: number) {
  // ImageData is RGBA in memory; on little-endian machines that is ABGR as a uint32.
  return (255 << 24) | (b << 16) | (g << 8) | r;
}

export function crystallise(canvas: HTMLCanvasElement, opts: Options): Crystal {
  const vw = Math.max(320, window.innerWidth);
  const vh = Math.max(320, window.innerHeight);
  // A micrograph is soft anyway: compute at about half the viewport (capped) and let CSS scale it.
  // Cost grows with area × nuclei, so this one number decides how fast the boot is on a slow phone.
  const scale = Math.min(0.52, 820 / vw);
  const W = Math.round(vw * scale);
  const H = Math.round(vh * scale);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { finish() {}, destroy() {} };
  const img = ctx.createImageData(W, H);
  const out = new Uint32Array(img.data.buffer);

  const N = Math.max(18, Math.round((W * H) / 8500));
  const seeds: Seed[] = [];
  for (let i = 0; i < N; i++) {
    seeds.push({
      x: Math.random() * W,
      y: Math.random() * H,
      t0: Math.random() ** 1.6 * 0.42,
      b: 0.78 + Math.random() * 0.3,
      band: Math.random() < 0.35 ? 6 + Math.random() * 5 : 0,
      bp: Math.random() * 6.28,
      p1: Math.random() * 6.28,
      p2: Math.random() * 6.28,
      p3: Math.random() * 6.28,
    });
  }
  const v = (1.35 * Math.sqrt((W * H) / N)) / 0.6; // px per time unit: the sheet is full near t ≈ 1

  const arrival = new Float32Array(W * H);
  const final = new Uint32Array(W * H);
  let row = 0;
  let raf = 0;
  let dead = false;
  let tEnd = 0;

  const shade = (px: number, py: number, idx: number) => {
    let best = Infinity, second = Infinity, bi = 0;
    for (let i = 0; i < N; i++) {
      const s = seeds[i]!;
      const dx = px - s.x, dy = py - s.y;
      const t = s.t0 + Math.sqrt(dx * dx + dy * dy) / v;
      if (t < best) { second = best; best = t; bi = i; } else if (t < second) second = t;
    }
    const s = seeds[bi]!;
    const dx = px - s.x, dy = py - s.y;
    const r = Math.sqrt(dx * dx + dy * dy);
    const phi = Math.atan2(dy, dx);
    const cross = Math.sin(2 * phi) ** 2;
    // Integer angular frequencies keep the fibril texture continuous across φ = ±π.
    const fib = 0.7 + 0.16 * Math.sin(phi * 23 + s.p1) + 0.09 * Math.sin(phi * 61 + s.p2 + r * 0.02) + 0.05 * Math.sin(phi * 149 + s.p3);
    const band = s.band ? 0.8 + 0.2 * Math.cos((r / s.band) * 6.283 + s.bp) : 1;
    const edge = (second - best) * v < 1.3 ? 0.3 : 1;
    const core = r < 1.6 ? 1.6 : 1;
    let I = Math.min(1, cross * fib * band * s.b * edge * core);
    I = I * (0.94 + Math.random() * 0.12);
    I = Math.max(0, Math.min(1, I));
    const k = I ** 0.85;
    const warm = I ** 3 * 0.22; // a trace of signal orange in the brightest fibrils
    const R = 11 + (232 - 11) * k + (242 - 232) * warm;
    const G = 11 + (222 - 11) * k - 60 * warm;
    const B = 10 + (204 - 10) * k - 110 * warm;
    final[idx] = pack(R | 0, G | 0, B | 0);
    arrival[idx] = best;
    if (best > tEnd) tEnd = best;
  };

  const draw = (t: number) => {
    let n = 0;
    for (let i = 0; i < out.length; i++) {
      if (arrival[i]! <= t) { out[i] = final[i]!; n++; } else out[i] = MELT;
    }
    ctx.putImageData(img, 0, 0);
    return n / out.length;
  };

  const finish = () => {
    if (dead) return;
    // If the sheet is still being computed, finish it in one go.
    while (row < H) computeRow();
    cancelAnimationFrame(raf);
    out.set(final);
    ctx.putImageData(img, 0, 0);
    opts.onProgress?.(1);
    dead = true;
    opts.onDone?.();
  };

  const computeRow = () => {
    for (let x = 0; x < W; x++) shade(x + 0.5, row + 0.5, row * W + x);
    row++;
  };

  const animate = () => {
    const start = performance.now();
    const frame = (now: number) => {
      if (dead) return;
      const p = Math.min(1, (now - start) / opts.durationMs);
      // Ease out: crystallisation slows as the sheet fills (impingement), the eye reads that as physical.
      const t = tEnd * (1 - (1 - p) ** 1.6);
      opts.onProgress?.(draw(t));
      if (p < 1) raf = requestAnimationFrame(frame);
      else finish();
    };
    raf = requestAnimationFrame(frame);
  };

  // Compute in slices of ~8 ms so the main thread never blocks (Lighthouse TBT).
  const compute = () => {
    if (dead) return;
    const until = performance.now() + 8;
    while (row < H && performance.now() < until) computeRow();
    if (row < H) { raf = requestAnimationFrame(compute); return; }
    if (opts.grow) animate();
    else finish();
  };
  raf = requestAnimationFrame(compute);

  return {
    finish,
    destroy() { dead = true; cancelAnimationFrame(raf); },
  };
}
