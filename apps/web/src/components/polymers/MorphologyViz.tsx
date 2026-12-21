'use client';

import { useEffect, useRef, useState } from 'react';

export type MorphKind = 'semi' | 'amorph' | 'thermoset' | 'elastomer' | 'tpe';
export type MorphLabels = {
  title: string;
  lead: string;
  a: string;
  b: string;
  captionA: string;
  captionB: string;
  follow?: string;
  /** Slider name ("Temperature" / "Stretch"). */
  slider?: string;
  /** What the chains are doing below, around and above the transition (semi-crystalline and amorphous only). */
  phases?: [string, string, string];
};

/*
 * "A look inside": a small bead-spring simulation of polymer chains drawn on a canvas.
 * Each chain is a string of beads joined by fixed-length bonds (position-based dynamics), kicked by random thermal
 * motion. What changes between materials is only what holds the beads:
 *  - semi-crystalline: chains fold into lamellae (anchored stems); heating melts stems from the lamella edges inward,
 *    the freed segments coil up, cooling folds them back;
 *  - amorphous: a glass anchors every bead where it froze; above Tg the anchors let go and the coils wriggle and
 *    drift, cooling freezes them wherever they are;
 *  - thermoset: a dense network of crosslinked strands that only vibrates harder when hot;
 *  - elastomer: loosely crosslinked coils; stretching moves the crosslinks affinely, the strands between them
 *    straighten and align, release lets thermal motion pull them back into coils;
 *  - TPE: like the elastomer but the ties are small rigid hard domains.
 * Schematic: no length or time scale is implied.
 */

const W = 600;
const H = 260;
const L = 7; // bond length
const DEG = Math.PI / 180;

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const gauss = (r: () => number) => (r() + r() + r() - 1.5) * 2;

type P = [number, number];
type Chain = { idx: number[]; z: number; hl?: boolean };
type Model = {
  n: number;
  X: Float32Array;
  Y: Float32Array;
  PX: Float32Array;
  PY: Float32Array;
  AX: Float32Array;
  AY: Float32Array;
  AK: Float32Array;
  /** Chain of each bead (-2 = a junction shared by several strands). */
  C: Int32Array;
  cell: Int32Array;
  bonds: number[];
  rest: number[];
  chains: Chain[];
  /** Sets anchors for progress p (0 cold / at rest, 1 hot / stretched). */
  hook: (m: Model, p: number) => void;
  sigma: (p: number) => number;
  under?: (c: CanvasRenderingContext2D, m: Model, p: number) => void;
  over?: (c: CanvasRenderingContext2D, m: Model, p: number) => void;
};

/** Collects beads and bonds while a model is being laid out. */
class Builder {
  xs: number[] = [];
  ys: number[] = [];
  bonds: number[] = [];
  rest: number[] = [];
  chains: Chain[] = [];
  cur: number[] = [];
  bead(x: number, y: number) {
    const i = this.xs.length;
    this.xs.push(x);
    this.ys.push(y);
    if (this.cur.length) this.bond(this.cur[this.cur.length - 1]!, i, L);
    this.cur.push(i);
    return i;
  }
  bond(i: number, j: number, r: number) {
    this.bonds.push(i, j);
    this.rest.push(r);
  }
  /** Continues the current chain through an existing bead (a shared junction). */
  join(i: number) {
    if (this.cur.length) this.bond(this.cur[this.cur.length - 1]!, i, L);
    this.cur.push(i);
  }
  end(z: number, hl = false) {
    if (this.cur.length > 1) this.chains.push({ idx: this.cur, z, hl });
    this.cur = [];
  }
  last(): P {
    const i = this.cur[this.cur.length - 1]!;
    return [this.xs[i]!, this.ys[i]!];
  }
  /** Brownian bridge from the last bead to q (q itself not added): a slack random path that lands on q. */
  bridge(q: P, r: () => number, slack = 1.7) {
    const p = this.last();
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n = Math.max(2, Math.round((d / L) * slack));
    const sx = (q[0] - p[0]) / n;
    const sy = (q[1] - p[1]) / n;
    const s = Math.sqrt(Math.max(L * L - (sx * sx + sy * sy), 6) / 2);
    const wx = [0];
    const wy = [0];
    for (let k = 1; k <= n; k++) {
      wx.push(wx[k - 1]! + gauss(r) * s);
      wy.push(wy[k - 1]! + gauss(r) * s);
    }
    for (let k = 1; k < n; k++) {
      const t = k / n;
      this.bead(clampX(p[0] + sx * k + wx[k]! - t * wx[n]!), clampY(p[1] + sy * k + wy[k]! - t * wy[n]!));
    }
  }
  /** Persistent random walk of n beads heading roughly along angle a. */
  walk(n: number, a: number, r: () => number, turn = 1.1) {
    let [x, y] = this.last();
    for (let k = 0; k < n; k++) {
      a += (r() - 0.5) * turn;
      x += Math.cos(a) * L;
      y += Math.sin(a) * L;
      if (x < 12 || x > W - 12) a = Math.PI - a;
      if (y < 12 || y > H - 12) a = -a;
      this.bead(clampX(x), clampY(y));
    }
  }
  model(rest: Omit<Model, 'n' | 'X' | 'Y' | 'PX' | 'PY' | 'AX' | 'AY' | 'AK' | 'C' | 'cell' | 'bonds' | 'rest' | 'chains'>): Model {
    const n = this.xs.length;
    const X = Float32Array.from(this.xs);
    const Y = Float32Array.from(this.ys);
    const C = new Int32Array(n).fill(-1);
    const uses = new Uint8Array(n);
    this.chains.forEach((ch, k) => ch.idx.forEach((i) => ((uses[i]! += 1), (C[i] = uses[i]! > 1 ? -2 : k))));
    return { n, X, Y, PX: X.slice(), PY: Y.slice(), AX: X.slice(), AY: Y.slice(), AK: new Float32Array(n), C, cell: new Int32Array(n), bonds: this.bonds, rest: this.rest, chains: this.chains, ...rest };
  }
}
const clampX = (x: number) => Math.min(W - 6, Math.max(6, x));
const clampY = (y: number) => Math.min(H - 6, Math.max(6, y));

/* ---------- semi-crystalline: lamellar stacks with folds, ties, cilia ---------- */

function buildSemi(): Model {
  const r = rng(11);
  const b = new Builder();
  const M = 7; // beads per stem
  const h = ((M - 1) * L) / 2;
  const FOLD = Math.sqrt(L * L - (L / 2) ** 2);
  const th: number[] = []; // melt threshold per bead (-1 = amorphous)
  type Lam = { c: P; u: P; w: P; n: number; deco: { c: P; a: number; w: number; h: number; beads: number[] } };
  const lam = (cx: number, cy: number, a: number, n: number): Lam => ({
    c: [cx, cy],
    u: [-Math.sin(a * DEG), Math.cos(a * DEG)],
    w: [Math.cos(a * DEG), Math.sin(a * DEG)],
    n,
    deco: { c: [cx, cy], a, w: n * L + 6, h: 2 * h + 16, beads: [] },
  });
  const stack = (cx: number, cy: number, a: number, n: number) => {
    const u: P = [-Math.sin(a * DEG), Math.cos(a * DEG)];
    const off = h + 23;
    return [lam(cx - u[0] * off, cy - u[1] * off, a, n), lam(cx + u[0] * off, cy + u[1] * off, a, n)] as const;
  };
  const s1 = stack(150, 130, -12, 16);
  const s2 = stack(452, 130, 24, 16);
  const lone = [lam(300, 50, 86, 8), lam(300, 210, -82, 8)];
  const lams = [...s1, ...s2, ...lone];

  const pos = (l: Lam, off: number, t: number): P => [l.c[0] + l.w[0] * off + l.u[0] * t, l.c[1] + l.w[1] * off + l.u[1] * t];
  const stemOff = (l: Lam, j: number) => (j - (l.n - 1) / 2) * L;
  const stemTh = (l: Lam, j: number) => {
    const e = Math.abs(j - (l.n - 1) / 2) / ((l.n - 1) / 2);
    return 0.3 + 0.5 * (1 - e) + (r() - 0.5) * 0.16;
  };
  const add = (x: number, y: number, t: number, l?: Lam) => {
    const i = b.bead(x, y);
    th[i] = t;
    if (l) l.deco.beads.push(i);
    return i;
  };
  const blocks = (l: Lam) => {
    const out: [number, number][] = [];
    let j = 0;
    while (j < l.n) {
      const k = Math.min(l.n - j, 2 + Math.floor(r() * 3));
      out.push([j, k]);
      j += k;
    }
    return out;
  };
  /** Lays a folded block of `count` stems starting at stem j0 entering from side a; returns exit side. */
  const block = (l: Lam, j0: number, count: number, a: number) => {
    for (let s = 0; s < count; s++) {
      const j = j0 + s;
      const dir = a * (s % 2 === 0 ? 1 : -1);
      const t0 = stemTh(l, j);
      for (let k = 0; k < M; k++) {
        const [x, y] = pos(l, stemOff(l, j), dir * (h - k * L));
        add(x, y, t0, l);
      }
      if (s < count - 1) {
        const [x, y] = pos(l, stemOff(l, j) + L / 2, -dir * (h + FOLD));
        add(x, y, Math.min(t0, stemTh(l, j + 1)), l);
      }
    }
    return count % 2 === 0 ? a : -a;
  };
  const amorph = () => -1;
  const step = (l: Lam, side: number) => {
    const [x, y] = b.last();
    add(x + l.u[0] * side * L, y + l.u[1] * side * L, amorph());
  };
  const tail = (l: Lam, side: number, n: number) => {
    step(l, side);
    const a = Math.atan2(l.u[1] * side, l.u[0] * side);
    const before = b.xs.length;
    b.walk(n, a, r, 1.4);
    for (let i = before; i < b.xs.length; i++) th[i] = -1;
  };
  const startTail = (l: Lam, j: number, side: number, n: number) => {
    // a cilium: walk out from the entry point, then reverse it so the chain starts at its free end
    const [ex, ey] = pos(l, stemOff(l, j), side * (h + L));
    const a = Math.atan2(l.u[1] * side, l.u[0] * side);
    const pts: P[] = [[ex, ey]];
    let x = ex;
    let y = ey;
    let ang = a;
    for (let k = 0; k < n; k++) {
      ang += (r() - 0.5) * 1.4;
      x = clampX(x + Math.cos(ang) * L);
      y = clampY(y + Math.sin(ang) * L);
      pts.push([x, y]);
    }
    pts.reverse().forEach(([px, py]) => add(px, py, -1));
  };

  let z = 0;
  const zz = () => ((z = (z * 7 + 3) % 10), 0.2 + z / 12);
  let hlDone = false;
  for (const [L1, L2] of [s1, s2]) {
    const b1 = blocks(L1);
    const b2 = blocks(L2);
    const used2 = new Set<number>();
    b1.forEach(([j0, cnt], i) => {
      const tie = i < b2.length && (r() < 0.55 || (!hlDone && i === 2));
      const a1 = tie ? (cnt % 2 === 0 ? 1 : -1) : r() < 0.5 ? 1 : -1;
      startTail(L1, j0, a1, 3 + Math.floor(r() * 7));
      const out = block(L1, j0, cnt, a1);
      if (tie) {
        const [j2, c2] = b2[i]!;
        used2.add(i);
        step(L1, out);
        const entry = pos(L2, stemOff(L2, j2), -(h + L));
        const before = b.xs.length;
        b.bridge(entry, r, 1.9);
        for (let k = before; k < b.xs.length; k++) th[k] = -1;
        add(entry[0], entry[1], -1);
        const out2 = block(L2, j2, c2, -1);
        tail(L2, out2, 3 + Math.floor(r() * 8));
        const hl = !hlDone && i === 2;
        if (hl) hlDone = true;
        b.end(hl ? 1 : zz(), hl);
      } else {
        tail(L1, out, 3 + Math.floor(r() * 8));
        b.end(zz());
      }
    });
    b2.forEach(([j0, cnt], i) => {
      if (used2.has(i)) return;
      const a = r() < 0.5 ? 1 : -1;
      startTail(L2, j0, a, 3 + Math.floor(r() * 7));
      tail(L2, block(L2, j0, cnt, a), 3 + Math.floor(r() * 8));
      b.end(zz());
    });
  }
  for (const l of lone) {
    for (const [j0, cnt] of blocks(l)) {
      const a = r() < 0.5 ? 1 : -1;
      startTail(l, j0, a, 2 + Math.floor(r() * 6));
      tail(l, block(l, j0, cnt, a), 3 + Math.floor(r() * 6));
      b.end(zz());
    }
  }
  // free amorphous chains in the gaps between stacks
  for (const [x, y, a] of [[300, 130, 0], [250, 120, 2], [350, 140, 4], [40, 40, 1], [560, 230, 3], [40, 225, -1], [565, 35, 2], [300, 105, 3], [240, 160, 5], [360, 100, 1], [40, 130, 0], [565, 130, 3], [220, 30, 0], [380, 235, 3]] as const) {
    add(x, y, -1);
    const before = b.xs.length;
    b.walk(18 + Math.floor(r() * 10), a, r, 1.3);
    for (let i = before; i < b.xs.length; i++) th[i] = -1;
    b.end(zz());
  }

  const TH = Float32Array.from(th);
  return b.model({
    hook(m, p) {
      for (let i = 0; i < m.n; i++) {
        const t = TH[i]!;
        m.AK[i] = t < 0 ? 0 : 0.35 * Math.min(1, Math.max(0, (t - p) / 0.07));
      }
    },
    sigma: (p) => 0.1 + 0.75 * p,
    under(c, m) {
      for (const l of lams) {
        const d = l.deco;
        let k = 0;
        for (const i of d.beads) k += m.AK[i]!;
        const order = k / (d.beads.length * 0.35);
        if (order < 0.02) continue;
        c.save();
        c.translate(d.c[0], d.c[1]);
        c.rotate(d.a * DEG);
        c.globalAlpha = order;
        c.fillStyle = 'rgba(247,120,42,0.10)';
        c.strokeStyle = 'rgba(247,120,42,0.28)';
        c.lineWidth = 1;
        roundRect(c, -d.w / 2, -d.h / 2, d.w, d.h, 5);
        c.fill();
        c.stroke();
        c.restore();
      }
    },
  });
}

/* ---------- amorphous: entangled coils frozen in a glass ---------- */

function buildAmorph(): Model {
  const r = rng(29);
  const b = new Builder();
  const starts: P[] = [];
  for (let i = 0; i < 5; i++) for (let j = 0; j < 8; j++) starts.push([36 + j * 75 + (r() - 0.5) * 40, 28 + i * 51 + (r() - 0.5) * 30]);
  starts.forEach(([x, y], k) => {
    b.bead(x, y);
    b.walk(24 + Math.floor(r() * 12), r() * Math.PI * 2, r, 1.6);
    b.end(k === 11 ? 1 : 0.15 + r() * 0.8, k === 11);
  });
  const m = b.model({
    hook(m, p) {
      const k = 0.3 * Math.min(1, Math.max(0, (0.5 - p) / 0.12)); // the glass gives way over a short span below Tg
      const follow = 1 - k / 0.3;
      for (let i = 0; i < m.n; i++) {
        m.AK[i] = k;
        // while soft the glass "remembers" nothing: anchors trail the beads, so cooling freezes them where they are
        m.AX[i]! += (m.X[i]! - m.AX[i]!) * follow * 0.2;
        m.AY[i]! += (m.Y[i]! - m.AY[i]!) * follow * 0.2;
      }
    },
    sigma: (p) => 0.06 + 0.8 * p,
  });
  // relax the raw walks a little as a melt, then freeze that state as the glass
  settle(m, 1, 320);
  m.AX.set(m.X);
  m.AY.set(m.Y);
  return m;
}

/* ---------- networks: irregular junctions joined by strands ---------- */

/** Dart-throwing (Poisson-disk-like) points in a rectangle, at least dmin apart. */
function scatter(x0: number, y0: number, x1: number, y1: number, dmin: number, r: () => number): P[] {
  const pts: P[] = [];
  for (let t = 0; t < 4000; t++) {
    const p: P = [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0)];
    if (pts.every((q) => (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 > dmin * dmin)) pts.push(p);
  }
  return pts;
}

/** Joins each point to its nearest neighbours (no more than maxDeg strands per junction). */
function link(pts: P[], k: number, maxDeg: number, dmax: number) {
  const deg = pts.map(() => 0);
  const seen = new Set<string>();
  const edges: [number, number][] = [];
  const cand: [number, number, number][] = [];
  pts.forEach((p, i) => {
    pts
      .map((q, j) => [j, (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2] as const)
      .filter(([j, d]) => j !== i && d < dmax * dmax)
      .sort((a, b) => a[1] - b[1])
      .slice(0, k)
      .forEach(([j, d]) => cand.push([Math.min(i, j), Math.max(i, j), d]));
  });
  cand.sort((a, b) => a[2] - b[2]);
  for (const [i, j] of cand) {
    const key = `${i}-${j}`;
    if (seen.has(key) || deg[i]! >= maxDeg || deg[j]! >= maxDeg) continue;
    seen.add(key);
    deg[i]!++;
    deg[j]!++;
    edges.push([i, j]);
  }
  return { edges, deg };
}

/** Edges along a left-to-right path through the network: the strands of the one chain we highlight. */
function pathAcross(pts: P[], edges: [number, number][]) {
  const adj = pts.map(() => [] as [number, number][]);
  edges.forEach(([a, b], e) => {
    adj[a]!.push([b, e]);
    adj[b]!.push([a, e]);
  });
  const mid = (Math.min(...pts.map((p) => p[1])) + Math.max(...pts.map((p) => p[1]))) / 2;
  let cur = pts.reduce((best, p, i) => (p[0] - Math.abs(p[1] - mid) * 0.5 < pts[best]![0] - Math.abs(pts[best]![1] - mid) * 0.5 ? i : best), 0);
  const out = new Set<number>();
  for (let s = 0; s < 20; s++) {
    const next = adj[cur]!.filter(([j]) => pts[j]![0] > pts[cur]![0] + 10).sort((a, b) => Math.abs(pts[a[0]]![1] - mid) - Math.abs(pts[b[0]]![1] - mid))[0];
    if (!next) break;
    out.add(next[1]);
    cur = next[0];
  }
  return out;
}

const affine = (x: number, y: number, p: number): P => {
  const lx = 1 + 0.62 * p;
  const ly = 1 / Math.sqrt(lx);
  return [300 + (x - 300) * lx, 130 + (y - 130) * ly];
};

function buildNet(kind: 'thermoset' | 'elastomer'): Model {
  const rub = kind === 'elastomer';
  const r = rng(rub ? 17 : 5);
  const b = new Builder();
  const pts = rub ? scatter(150, 52, 450, 208, 44, r) : scatter(14, 14, 586, 246, 34, r);
  const { edges, deg } = rub ? link(pts, 4, 4, 90) : link(pts, 4, 4, 70);
  const hl = pathAcross(pts, edges);
  const node = pts.map(([x, y]) => {
    b.cur = [];
    return b.bead(x, y);
  });
  b.cur = [];
  edges.forEach(([i, j], e) => {
    b.join(node[i]!);
    b.bridge(pts[j]!, r, rub ? 2 : 1.35);
    b.join(node[j]!);
    b.end(hl.has(e) ? 1 : 0.15 + r() * 0.75, hl.has(e));
  });
  // dangling chain ends on poorly connected junctions, and a few free chains caught in the rubber
  pts.forEach((p, i) => {
    if (deg[i]! >= 3) return;
    b.join(node[i]!);
    b.walk(rub ? 6 + Math.floor(r() * 6) : 2 + Math.floor(r() * 3), r() * Math.PI * 2, r, 1.2);
    b.end(0.15 + r() * 0.75);
  });
  if (rub)
    for (let k = 0; k < 4; k++) {
      b.bead(170 + r() * 260, 70 + r() * 120);
      b.walk(14 + Math.floor(r() * 8), r() * Math.PI * 2, r, 1.3);
      b.end(0.15 + r() * 0.6);
    }
  const m = b.model({
    hook(m, p) {
      node.forEach((i, k) => {
        const [x, y] = rub ? affine(pts[k]![0], pts[k]![1], p) : pts[k]!;
        m.AX[i] = x;
        m.AY[i] = y;
        m.AK[i] = rub ? 0.14 : 0.04;
      });
    },
    sigma: rub ? () => 0.42 : (p) => 0.08 + 0.3 * p,
    over(c, m) {
      for (const i of node) {
        c.beginPath();
        c.arc(m.X[i]!, m.Y[i]!, rub ? 3.4 : 2.8, 0, Math.PI * 2);
        c.fillStyle = '#FFD166';
        c.fill();
        c.lineWidth = 1.2;
        c.strokeStyle = '#16191D';
        c.stroke();
      }
    },
    under: rub ? sampleOutline(130, 40, 470, 220) : undefined,
  });
  settle(m, 0, 220);
  return m;
}

/* ---------- TPE: soft segments running between rigid hard domains ---------- */

function buildTpe(): Model {
  const r = rng(41);
  const b = new Builder();
  const pts = scatter(158, 58, 442, 202, 50, r);
  const { edges, deg } = link(pts, 4, 4, 100);
  const hl = pathAcross(pts, edges);
  const ang = pts.map(() => (r() - 0.5) * 80 * DEG);
  type Dom = { c: P; a: number; lanes: number; used: number; beads: [number, number, number][] };
  const doms: Dom[] = pts.map((c, i) => ({ c, a: ang[i]!, lanes: Math.max(deg[i]!, 2) + 1, used: 0, beads: [] }));
  const STEM = 3;
  const GAP = 4.4;
  /** Lays one hard block in the next free lane of domain d, oriented so it ends (or starts) nearest `toward`. */
  const stem = (d: Dom, toward: P, leaving: boolean) => {
    const ux = Math.cos(d.a);
    const uy = Math.sin(d.a);
    const lane = (d.used++ - (d.lanes - 1) / 2) * GAP;
    const half = ((STEM - 1) * L) / 2;
    const side = Math.sign((toward[0] - d.c[0]) * ux + (toward[1] - d.c[1]) * uy) || 1;
    for (let k = 0; k < STEM; k++) {
      const t = (leaving ? -side * half + side * k * L : side * half - side * k * L);
      const ox = ux * t - uy * lane;
      const oy = uy * t + ux * lane;
      if (k === 0 && b.cur.length) b.bridge([d.c[0] + ox, d.c[1] + oy], r, 2);
      d.beads.push([b.bead(d.c[0] + ox, d.c[1] + oy), ox, oy]);
    }
  };
  edges.forEach(([i, j], e) => {
    stem(doms[i]!, pts[j]!, true);
    stem(doms[j]!, pts[i]!, false);
    b.end(hl.has(e) ? 1 : 0.15 + r() * 0.75, hl.has(e));
  });
  // every domain also holds a chain end or two that dangles into the soft phase
  doms.forEach((d) => {
    while (d.used < d.lanes) {
      const a = r() * Math.PI * 2;
      stem(d, [d.c[0] + Math.cos(a) * 40, d.c[1] + Math.sin(a) * 40], true);
      b.walk(5 + Math.floor(r() * 6), a, r, 1.2);
      b.end(0.15 + r() * 0.75);
    }
  });
  const m = b.model({
    hook(m, p) {
      for (const d of doms) {
        const [cx, cy] = affine(d.c[0], d.c[1], p);
        for (const [i, ox, oy] of d.beads) {
          m.AX[i] = cx + ox;
          m.AY[i] = cy + oy;
          m.AK[i] = 0.3;
        }
      }
    },
    sigma: () => 0.42,
    under(c, m, p) {
      sampleOutline(130, 40, 470, 220)(c, m, p);
      for (const d of doms) {
        let x = 0;
        let y = 0;
        for (const [i] of d.beads) {
          x += m.X[i]!;
          y += m.Y[i]!;
        }
        const hh = (d.lanes - 1) * GAP + 10;
        c.save();
        c.translate(x / d.beads.length, y / d.beads.length);
        c.rotate(d.a);
        c.fillStyle = 'rgba(240,160,48,0.20)';
        c.strokeStyle = 'rgba(240,160,48,0.65)';
        c.lineWidth = 1.2;
        roundRect(c, -((STEM - 1) * L) / 2 - 6, -hh / 2, (STEM - 1) * L + 12, hh, 4);
        c.fill();
        c.stroke();
        c.restore();
      }
    },
  });
  settle(m, 0, 220);
  return m;
}

/** The test piece's outline and grips, deformed with the same affine stretch as the network. */
function sampleOutline(x0: number, y0: number, x1: number, y1: number) {
  return (c: CanvasRenderingContext2D, _m: Model, p: number) => {
    const [ax, ay] = affine(x0, y0, p);
    const [bx, by] = affine(x1, y1, p);
    c.save();
    c.setLineDash([4, 5]);
    c.strokeStyle = 'rgba(255,255,255,0.16)';
    c.lineWidth = 1;
    c.strokeRect(ax, ay, bx - ax, by - ay);
    c.setLineDash([]);
    c.fillStyle = '#2A3038';
    c.strokeStyle = 'rgba(255,255,255,0.18)';
    for (const gx of [ax - 14, bx]) {
      roundRect(c, gx, ay - 8, 14, by - ay + 16, 3);
      c.fill();
      c.stroke();
    }
    c.restore();
  };
}

function roundRect(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* ---------- dynamics ---------- */

const rand = Math.random;
const DAMP = 0.86;

function step(m: Model, p: number) {
  m.hook(m, p);
  const s = m.sigma(p);
  const { X, Y, PX, PY, AX, AY, AK, n } = m;
  for (let i = 0; i < n; i++) {
    const vx = (X[i]! - PX[i]!) * DAMP;
    const vy = (Y[i]! - PY[i]!) * DAMP;
    PX[i] = X[i]!;
    PY[i] = Y[i]!;
    let x = X[i]! + vx + gauss(rand) * s;
    let y = Y[i]! + vy + gauss(rand) * s;
    const k = AK[i]!;
    if (k > 0) {
      x += (AX[i]! - x) * k;
      y += (AY[i]! - y) * k;
    }
    X[i] = x;
    Y[i] = y;
  }
  const { bonds, rest, chains } = m;
  for (let it = 0; it < 4; it++) {
    for (let q = 0; q < rest.length; q++) {
      const a = bonds[2 * q]!;
      const c = bonds[2 * q + 1]!;
      const dx = X[c]! - X[a]!;
      const dy = Y[c]! - Y[a]!;
      const d = Math.sqrt(dx * dx + dy * dy) || 1e-6;
      const f = ((d - rest[q]!) / d) * 0.5;
      X[a]! += dx * f;
      Y[a]! += dy * f;
      X[c]! -= dx * f;
      Y[c]! -= dy * f;
    }
    // mild stiffness: next-nearest beads keep a minimum distance unless the middle bead sits in a crystal or domain
    for (const ch of chains) {
        const ix = ch.idx;
        for (let k = 1; k < ix.length - 1; k++) {
          const mid = ix[k]!;
          if (AK[mid]! > 0.05) continue;
          const a = ix[k - 1]!;
          const c = ix[k + 1]!;
          const dx = X[c]! - X[a]!;
          const dy = Y[c]! - Y[a]!;
          const d = Math.sqrt(dx * dx + dy * dy) || 1e-6;
          const min = 1.7 * L;
          if (d < min) {
            const f = ((min - d) / d) * 0.3;
            X[a]! -= dx * f;
            Y[a]! -= dy * f;
            X[c]! += dx * f;
            Y[c]! += dy * f;
          }
        }
      }
  }
  repel(m);
  for (let i = 0; i < n; i++) {
    X[i] = clampX(X[i]!);
    Y[i] = clampY(Y[i]!);
  }
}

/*
 * Excluded volume through a spatial hash. Beads of one chain keep SELF apart (so a coil can't collapse into tight
 * curls); beads of different chains only keep OTHER apart, a small value: the picture is a projection of a 3D
 * tangle, so chains may cross.
 */
const CELL = 8;
const GX = Math.ceil(W / CELL);
const GY = Math.ceil(H / CELL);
const head = new Int32Array(GX * GY);
const SELF = 5.6;
const OTHER = 3.2;
function repel(m: Model) {
  const { X, Y, C, cell: next, n, AK } = m;
  head.fill(-1);
  for (let i = 0; i < n; i++) {
    const g = Math.min(GY - 1, Math.max(0, (Y[i]! / CELL) | 0)) * GX + Math.min(GX - 1, Math.max(0, (X[i]! / CELL) | 0));
    next[i] = head[g]!;
    head[g] = i;
  }
  for (let i = 0; i < n; i++) {
    const cx = (X[i]! / CELL) | 0;
    const cy = (Y[i]! / CELL) | 0;
    for (let gy = Math.max(0, cy - 1); gy <= Math.min(GY - 1, cy + 1); gy++)
      for (let gx = Math.max(0, cx - 1); gx <= Math.min(GX - 1, cx + 1); gx++)
        for (let j = head[gy * GX + gx]!; j !== -1; j = next[j]!) {
          if (j <= i) continue;
          const same = C[i] === C[j] && C[i]! >= 0;
          if (same && Math.abs(i - j) < 3) continue;
          const min = same ? SELF : OTHER;
          const dx = X[j]! - X[i]!;
          const dy = Y[j]! - Y[i]!;
          const d2 = dx * dx + dy * dy;
          if (d2 >= min * min || d2 < 1e-6) continue;
          if (AK[i]! > 0.05 && AK[j]! > 0.05) continue; // crystal or domain packing is set by the anchors
          const d = Math.sqrt(d2);
          const f = ((min - d) / d) * 0.25;
          X[i]! -= dx * f;
          Y[i]! -= dy * f;
          X[j]! += dx * f;
          Y[j]! += dy * f;
        }
  }
}

function settle(m: Model, p: number, steps: number) {
  for (let k = 0; k < steps; k++) step(m, p);
  m.PX.set(m.X);
  m.PY.set(m.Y);
}

const PALETTE = ['#8FB3D1', '#7FA2C2', '#A3BDD3', '#6F8FAE', '#B4C8DA', '#86A9C6'];

function draw(c: CanvasRenderingContext2D, m: Model, p: number, heat: boolean) {
  c.fillStyle = '#16191D';
  c.fillRect(0, 0, W, H);
  if (heat && p > 0) {
    const g = c.createRadialGradient(W / 2, H + 40, 20, W / 2, H + 40, W * 0.7);
    g.addColorStop(0, `rgba(255,106,26,${0.16 * p})`);
    g.addColorStop(1, 'rgba(255,106,26,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }
  m.under?.(c, m, p);
  const order = [...m.chains].sort((a, b) => a.z - b.z);
  c.lineCap = 'round';
  c.lineJoin = 'round';
  order.forEach((ch, k) => {
    const w = ch.hl ? 3.2 : 1.5 + ch.z * 1.3;
    trace(c, m, ch.idx);
    c.strokeStyle = '#16191D';
    c.globalAlpha = 1;
    c.lineWidth = w + 2.4;
    c.stroke();
    c.strokeStyle = ch.hl ? '#F7782A' : PALETTE[k % PALETTE.length]!;
    c.globalAlpha = ch.hl ? 1 : 0.5 + ch.z * 0.45;
    c.lineWidth = w;
    c.stroke();
    // a thin highlight along the tube
    c.globalAlpha = ch.hl ? 0.55 : 0.18 + ch.z * 0.2;
    c.strokeStyle = ch.hl ? '#FFD2B0' : '#FFFFFF';
    c.lineWidth = Math.max(0.6, w * 0.3);
    c.save();
    c.translate(-w * 0.18, -w * 0.18);
    c.stroke();
    c.restore();
  });
  c.globalAlpha = 1;
  m.over?.(c, m, p);
}

function trace(c: CanvasRenderingContext2D, m: Model, ix: number[]) {
  const { X, Y } = m;
  c.beginPath();
  c.moveTo(X[ix[0]!]!, Y[ix[0]!]!);
  for (let k = 1; k < ix.length - 1; k++) {
    const a = ix[k]!;
    const b = ix[k + 1]!;
    c.quadraticCurveTo(X[a]!, Y[a]!, (X[a]! + X[b]!) / 2, (Y[a]! + Y[b]!) / 2);
  }
  const e = ix[ix.length - 1]!;
  c.lineTo(X[e]!, Y[e]!);
}

function build(kind: MorphKind): Model {
  if (kind === 'semi') return buildSemi();
  if (kind === 'amorph') return buildAmorph();
  if (kind === 'tpe') return buildTpe();
  return buildNet(kind);
}

/**
 * Where the transition sits on the slider: the band is where the simulation changes (lamellae melting from
 * the edges, or the glass letting go) and `at` is the marked temperature. Schematic, no scale.
 */
const MARKS: Partial<Record<MorphKind, { label: string; at: number; band: [number, number] }>> = {
  semi: { label: 'Tm', at: 0.55, band: [0.3, 0.8] },
  amorph: { label: 'Tg', at: 0.5, band: [0.38, 0.5] },
};

/**
 * How the chains of this polymer sit, and what heating (or, for rubbers, stretching) does to them, as a live
 * bead-spring simulation. A slider sets the temperature (or stretch); crossing Tg / Tm changes what the chains do.
 * The orange chain is one molecule to follow.
 */
export function MorphologyViz({ kind, labels }: { kind: MorphKind; labels: MorphLabels }) {
  const [target, setTarget] = useState(0);
  const stretchy = kind === 'elastomer' || kind === 'tpe';
  const mark = MARKS[kind];
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const goal = useRef(0);
  goal.current = target;
  // 0 below the band, 1 inside it, 2 past it; follows the simulated value, not the slider, so it flips as the chains do
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const m = build(kind);
    let p = 0;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let settledAt = -1;
    let ph = 0;
    const heat = !stretchy;
    const rate = stretchy ? 0.9 : 0.35; // progress per second: heating takes a while, a pull is quick

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const wpx = cv.clientWidth;
      cv.width = Math.round(wpx * dpr);
      cv.height = Math.round(((wpx * H) / W) * dpr);
      ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
      draw(ctx, m, p, heat);
    };
    const calm = () => document.documentElement.classList.contains('calm-motion');
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible) return;
      const t = goal.current;
      if (calm()) {
        // no motion: jump to the chosen state and hold a still picture
        if (settledAt !== t) {
          p = t;
          settle(m, p, 260);
          draw(ctx, m, p, heat);
          settledAt = t;
        }
      } else {
        settledAt = -1;
        p += Math.sign(t - p) * Math.min(Math.abs(t - p), rate * dt);
        step(m, p);
        step(m, p);
        draw(ctx, m, p, heat);
      }
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      if (mark) {
        const next = p < mark.band[0] ? 0 : p < mark.band[1] ? 1 : 2;
        if (next !== ph) setPhase((ph = next));
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting;
      last = performance.now();
    });
    io.observe(cv);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [kind, stretchy, mark]);

  // caption: before/after the transition for heated kinds, rest/stretched for rubbers
  const after = mark ? phase === 2 : target >= 0.5;
  const pct = (v: number) => `${v * 100}%`;
  const chip = mark && labels.phases ? labels.phases[phase] : undefined;
  return (
    <figure className="mv overflow-hidden rounded-2xl border border-white/10 bg-[#16191D]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <p className="font-display text-lg font-bold text-white">{labels.title}</p>
        <div className="flex gap-1.5" role="group" aria-label={labels.title}>
          {[0, 1].map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={target === v}
              onClick={() => setTarget(v)}
              className={`rounded-sm border px-3 py-1 text-sm transition ${target === v ? (v ? 'border-[#F0A030] bg-[#F0A030]/15 text-[#F5B544]' : 'border-teal bg-teal/15 text-teal') : 'border-white/10 text-white/70 hover:border-white/30 hover:text-white'}`}
            >
              {v ? labels.b : labels.a}
            </button>
          ))}
        </div>
      </div>
      <div className="relative">
        <canvas ref={canvas} role="img" aria-label={`${labels.title}: ${after ? labels.captionB : labels.captionA}`} className="block aspect-[600/260] w-full" />
        {chip && (
          <p
            key={phase}
            aria-live="polite"
            className={`mv-cap pointer-events-none absolute left-3 top-3 rounded-sm border px-2 py-1 font-mono text-[11px] sm:text-xs ${phase === 0 ? 'border-teal/50 bg-[#16191D]/85 text-teal' : phase === 1 ? 'border-[#F0A030]/60 bg-[#16191D]/85 text-[#F5B544]' : 'border-[#FF6A1A]/70 bg-[#FF6A1A]/15 text-[#FFB27A]'}`}
          >
            {chip}
          </p>
        )}
      </div>
      <div className="border-t border-white/10 px-4 pb-2 pt-3 sm:px-5">
        <div className="relative h-7">
          {/* track: band where the change happens, the marked temperature, and how far the material has got */}
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-white/10" aria-hidden="true">
            {mark && <div className="absolute inset-y-0 bg-white/15" style={{ left: pct(mark.band[0]), width: pct(mark.band[1] - mark.band[0]) }} />}
            <div ref={bar} className={`absolute inset-0 origin-left ${stretchy ? 'bg-teal/80' : 'bg-gradient-to-r from-[#F0A030] to-[#FF6A1A]'}`} style={{ transform: 'scaleX(0)' }} />
          </div>
          {mark && (
            <span className="absolute top-0 h-full w-px bg-white/70" style={{ left: pct(mark.at) }} aria-hidden="true">
              <span className={`absolute -top-0.5 left-1.5 font-mono text-[11px] ${phase === 2 ? 'text-[#FFB27A]' : 'text-white/60'}`}>{mark.label}</span>
            </span>
          )}
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={target}
            onChange={(e) => setTarget(Number(e.target.value))}
            aria-label={labels.slider ?? labels.title}
            aria-valuetext={chip ?? (after ? labels.b : labels.a)}
            className="mv-range absolute inset-0 h-full w-full cursor-pointer"
          />
        </div>
        <div className="flex justify-between font-mono text-[11px] text-white/45" aria-hidden="true">
          <span>{labels.a}</span>
          {labels.slider && <span>{labels.slider} →</span>}
        </div>
      </div>
      <figcaption className="border-t border-white/10 bg-[#16191D]/80 p-4 sm:p-5">
        <p key={String(after)} className="mv-cap max-w-[56ch] text-base leading-relaxed text-white/85">
          {after ? labels.captionB : labels.captionA}
        </p>
        <p className="mt-2 text-xs text-white/45">
          {labels.follow && (
            <>
              <span className="mr-1.5 inline-block h-[3px] w-4 translate-y-[-2px] rounded-full bg-[#F7782A] align-middle" />
              {labels.follow}{' '}
            </>
          )}
          {labels.lead}
        </p>
      </figcaption>
      <style>{CSS}</style>
    </figure>
  );
}

const CSS = `
.mv .mv-cap{animation:mv-cap .35s ease-out}
@keyframes mv-cap{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}
html.calm-motion .mv .mv-cap{animation:none}
.mv .mv-range{-webkit-appearance:none;appearance:none;background:transparent;margin:0}
.mv .mv-range::-webkit-slider-runnable-track{background:transparent;height:100%}
.mv .mv-range::-moz-range-track{background:transparent}
.mv .mv-range::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:4px;border-radius:50%;background:#fff;border:3px solid #F0A030;box-shadow:0 1px 6px rgba(0,0,0,.5)}
.mv .mv-range::-moz-range-thumb{width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #F0A030;box-shadow:0 1px 6px rgba(0,0,0,.5)}
.mv .mv-range:focus-visible{outline:2px solid #F0A030;outline-offset:2px;border-radius:4px}
`;
