import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'motion/react';

// ─────────────────────────────────────────────────────────────────────────────────
// Ravindu + LILITH: a 28-second seamless film, composited live from the one existing
// artwork. No new footage, no video file, no dependency.
//
// The film shows two copies of the picture, one nudged a little toward the human and
// one a little toward LILITH, joined by a fixed soft mask along the line where the two
// fingertips meet. Offset by nothing, the two are the original image exactly; offset
// by a few pixels, the hands part and meet again without bending a single limb and
// without ever opening a hole in the picture. Around that one true movement the film
// adds what the research is about:
//
//   Between sessions   the scene is dim, the hands a breath apart, dust drifting
//   Reaching           the camera eases in as the distance closes
//   Contact            light forms where they touch; a ring travels outward
//   Shared memory      threads run from the human through the touch into LILITH,
//                      fragments of light moving both ways along them
//   Runtime changes    the environment behind them is replaced, edge to edge
//   Connection holds   the light and the threads do not flicker while it happens
//   Session ends       the light settles, the hands ease apart, and it begins again
//
// Each loop ends on a different runtime than it started on, so the film never rewinds
// the world to make the loop close. The connection is the part that repeats.
//
// Rendering: one 2D canvas, time-based, paused when off-screen or the tab is hidden.
// The <img> underneath is the poster and the reduced-motion frame.
// ─────────────────────────────────────────────────────────────────────────────────

export const LOOP_SECONDS = 28;
export const PHASES = [
  'Between sessions',
  'Reaching',
  'Contact',
  'Shared memory',
  'Runtime changes',
  'Connection holds',
  'Session ends',
] as const;
const PHASE_STARTS = [0, 0.1, 0.27, 0.34, 0.5, 0.68, 0.86];
/** Where the film opens: connected, so its first frame matches the poster. */
const START_U = 0.4;

// Measured on the artwork (fractions of the image).
const CONTACT = { x: 0.3287, y: 0.3923 };
// Direction the human finger points, in image pixels (unit vector).
const FINGER = { x: 0.62, y: 0.7846 };
const HUMAN_CENTRE = { x: 0.17, y: 0.22 };

// Threads: from the human (off the top-left edge), through the touch, into LILITH.
// [target x, y, control 1 x, y, control 2 x, y] in image fractions.
const THREADS: number[][] = [
  [0.79, 0.11, 0.4, 0.22, 0.6, 0.02], // to the light in her hair
  [0.735, 0.205, 0.43, 0.29, 0.6, 0.14], // to the eye
  [0.745, 0.325, 0.46, 0.37, 0.63, 0.27], // to the lips
  [0.84, 0.42, 0.5, 0.42, 0.68, 0.47], // to the throat
  [0.88, 0.6, 0.42, 0.58, 0.6, 0.76], // along the arm to the body
  [0.92, 0.16, 0.38, 0.12, 0.72, -0.04], // out into the hair
];

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const span = (u: number, a: number, b: number) => ease((u - a) / (b - a));
const TAU = Math.PI * 2;

interface Timeline {
  apart: number;
  light: number;
  ring: number; // 0..1 progress of the contact ring, -1 when absent
  grow: number;
  threads: number;
  flow: number;
  wipe: number;
  lilith: number;
  zoom: number;
}

// Everything the film does, as a function of loop position u in [0, 1). Every value
// at u → 1 equals its value at u = 0, which is what makes the loop seamless.
function timeline(u: number, seconds: number): Timeline {
  const apart = u < 0.1 ? 1 : u < 0.27 ? 1 - span(u, 0.1, 0.27) : u < 0.86 ? 0 : span(u, 0.86, 1);
  const connected = span(u, 0.27, 0.34) * (1 - span(u, 0.78, 0.9));
  let light: number;
  if (u < 0.27) light = (1 - apart) * (1 - apart) * 0.16;
  else if (u < 0.34) {
    const f = (u - 0.27) / 0.07;
    light = f < 0.18 ? 0.16 + (1.35 - 0.16) * ease(f / 0.18) : 1.35 - (1.35 - 0.9) * ease((f - 0.18) / 0.82);
  } else if (u < 0.78) light = 0.9;
  else if (u < 0.86) light = 0.9 - 0.5 * span(u, 0.78, 0.86);
  else light = 0.4 * (1 - span(u, 0.86, 0.97));
  light += connected * 0.07 * Math.sin((seconds * TAU) / 5.2);
  return {
    apart,
    light,
    ring: u >= 0.272 && u < 0.4 ? (u - 0.272) / 0.128 : -1,
    grow: span(u, 0.285, 0.43),
    threads: span(u, 0.285, 0.33) * (1 - span(u, 0.76, 0.86)),
    flow: span(u, 0.33, 0.4) * (1 - span(u, 0.74, 0.82)),
    wipe: span(u, 0.5, 0.68),
    lilith: span(u, 0.27, 0.37) * (1 - span(u, 0.8, 0.96)),
    zoom: (1 - Math.cos(u * TAU)) / 2,
  };
}

const phaseAt = (u: number) => {
  let p = 0;
  for (let i = 0; i < PHASE_STARTS.length; i++) if (u >= PHASE_STARTS[i]) p = i;
  return p;
};

function cubic(p0: number, p1: number, p2: number, p3: number, t: number) {
  const m = 1 - t;
  return m * m * m * p0 + 3 * m * m * t * p1 + 3 * m * t * t * p2 + t * t * t * p3;
}

export interface ScenePointer {
  /** Pointer position over the picture as fractions, or null when it has left. */
  current: { x: number; y: number } | null;
}

interface ContinuitySceneProps {
  src: string;
  /** How the picture is fitted, matching the poster's object-position. */
  focusY?: number;
  pointer?: ScenePointer;
  onPhase?: (index: number) => void;
  className?: string;
}

interface Layers {
  /** The picture, pre-scaled to its drawn size. */
  base: HTMLCanvasElement;
  /** Stage-space mask: opaque on the human side of the touch, clear on LILITH's. */
  mask: HTMLCanvasElement;
  human: HTMLCanvasElement;
  lilith: HTMLCanvasElement;
  /** The composed pair, before the camera. */
  figure: HTMLCanvasElement;
}

const SAMPLES = 44;

export const ContinuityScene: React.FC<ContinuitySceneProps> = ({ src, focusY = 0.4, pointer, onPhase, className }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  const onPhaseRef = useRef(onPhase);
  onPhaseRef.current = onPhase;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || reduce) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let disposed = false;
    let frame = 0;
    let visible = false;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let layers: Layers | null = null;
    let patterns: (CanvasPattern | null)[] = [null, null];
    let elapsed = START_U * LOOP_SECONDS;
    let last = 0;
    let lastPhase = -1;
    let seekU: number | null = null;
    const look = { x: 0, y: 0, near: 0 };

    const img = new Image();
    img.decoding = 'async';
    img.src = src;

    // Dust: fixed seeds so the field is the same every visit.
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const dust = Array.from({ length: 70 }, () => ({
      x: rand(),
      y: rand(),
      r: 0.5 + rand() * 1.1,
      a: 0.08 + rand() * 0.3,
      vx: (rand() - 0.5) * 0.006,
      vy: -0.002 - rand() * 0.006,
      tw: rand() * TAU,
      depth: 0.3 + rand() * 0.9,
    }));
    const fragments = THREADS.flatMap((_, i) => [
      { thread: i, side: 1, speed: 0.19 + rand() * 0.07, offset: rand(), dir: i % 2 === 0 ? 1 : -1 },
      { thread: i, side: 1, speed: 0.16 + rand() * 0.06, offset: rand(), dir: i % 2 === 0 ? -1 : 1 },
      { thread: i, side: 0, speed: 0.22 + rand() * 0.08, offset: rand(), dir: i % 2 === 0 ? 1 : -1 },
    ]);

    // Fit of the picture in the stage (object-fit: cover, object-position: 50% focusY).
    const fit = () => {
      const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
      const dw = img.naturalWidth * s;
      const dh = img.naturalHeight * s;
      return { dw, dh, dx: (W - dw) / 2, dy: (H - dh) * focusY };
    };

    const makePattern = (kind: 0 | 1) => {
      const c = document.createElement('canvas');
      const size = Math.round((kind === 0 ? 13 : 15) * dpr);
      c.width = size;
      c.height = size;
      const p = c.getContext('2d');
      if (!p) return null;
      if (kind === 0) {
        // Runtime A: fine vertical hatch (the same mark the LILITH instrument uses)
        p.fillStyle = 'rgb(24,24,26)';
        p.fillRect(0, 0, Math.max(1, Math.round(dpr)), size);
      } else {
        // Runtime B: a grid of points
        p.fillStyle = 'rgb(56,56,60)';
        p.beginPath();
        p.arc(size / 2, size / 2, 0.95 * dpr, 0, TAU);
        p.fill();
      }
      return ctx.createPattern(c, 'repeat');
    };

    const blank = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c;
    };

    const build = () => {
      if (!img.naturalWidth) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      dpr = Math.min(window.devicePixelRatio || 1, rect.width > 900 ? 1.5 : 2);
      W = Math.round(rect.width * dpr);
      H = Math.round(rect.height * dpr);
      canvas.width = W;
      canvas.height = H;
      const { dw, dh, dx, dy } = fit();

      const base = document.createElement('canvas');
      base.width = Math.round(dw);
      base.height = Math.round(dh);
      base.getContext('2d')!.drawImage(img, 0, 0, base.width, base.height);

      // The mask lives in stage space and never moves: the human side of the line
      // through the touch, limited to the region around the hand so that nothing of
      // LILITH is ever carried along with it.
      const mask = blank();
      const m = mask.getContext('2d')!;
      const cx = dx + CONTACT.x * dw;
      const cy = dy + CONTACT.y * dh;
      const feather = dw * 0.016;
      const line = m.createLinearGradient(
        cx - FINGER.x * feather,
        cy - FINGER.y * feather,
        cx + FINGER.x * feather,
        cy + FINGER.y * feather,
      );
      line.addColorStop(0, 'rgba(0,0,0,1)');
      line.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = line;
      m.fillRect(0, 0, W, H);
      m.globalCompositeOperation = 'destination-in';
      const hx = dx + HUMAN_CENTRE.x * dw;
      const hy = dy + HUMAN_CENTRE.y * dh;
      const region = m.createRadialGradient(hx, hy, dw * 0.22, hx, hy, dw * 0.36);
      region.addColorStop(0, 'rgba(0,0,0,1)');
      region.addColorStop(1, 'rgba(0,0,0,0)');
      m.fillStyle = region;
      m.fillRect(0, 0, W, H);

      layers = { base, mask, human: blank(), lilith: blank(), figure: blank() };
      patterns = [makePattern(0), makePattern(1)];
    };

    const draw = (seconds: number) => {
      if (!layers || !W) return;
      const loops = Math.floor(seconds / LOOP_SECONDS);
      const u = seekU ?? seconds / LOOP_SECONDS - loops;
      const tl = timeline(u, seconds);
      const phase = phaseAt(u);
      if (phase !== lastPhase) {
        lastPhase = phase;
        canvas.dataset.phase = String(phase);
        onPhaseRef.current?.(phase);
      }

      // Pointer: eased, so the camera never snaps
      const p = pointer?.current ?? null;
      const tx = p ? p.x * 2 - 1 : 0;
      const ty = p ? p.y * 2 - 1 : 0;
      const tn = p ? clamp01(1 - Math.hypot(p.x - CONTACT.x, (p.y - CONTACT.y) * 0.6) / 0.3) : 0;
      look.x += (tx - look.x) * 0.06;
      look.y += (ty - look.y) * 0.06;
      look.near += (tn - look.near) * 0.08;

      const { dw, dh, dx, dy } = fit();
      const unit = dw / 100; // 1% of the picture's width
      const cX = dx + CONTACT.x * dw;
      const cY = dy + CONTACT.y * dh;
      const light = Math.max(0, tl.light + look.near * (0.1 + 0.18 * (1 - tl.apart)));

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);

      // ── The two of them, composed before the camera ────────────────────────────
      const sway = Math.sin(seconds * 0.5) * unit * 0.05;
      const f = layers.figure.getContext('2d')!;
      f.setTransform(1, 0, 0, 1, 0, 0);
      f.globalCompositeOperation = 'source-over';
      f.globalAlpha = 1;
      f.fillStyle = '#000';
      f.fillRect(0, 0, W, H);
      if (tl.apart > 0.002) {
        const copy = (target: HTMLCanvasElement, ox: number, oy: number, op: GlobalCompositeOperation) => {
          const g = target.getContext('2d')!;
          g.globalCompositeOperation = 'source-over';
          g.clearRect(0, 0, W, H);
          g.drawImage(layers!.base, dx + ox, dy + oy);
          g.globalCompositeOperation = op;
          g.drawImage(layers!.mask, 0, 0);
        };
        copy(
          layers.human,
          -FINGER.x * unit * 1.05 * tl.apart + sway + Math.sin(seconds * 0.41 + 1) * unit * 0.1 * tl.apart,
          -FINGER.y * unit * 1.05 * tl.apart + Math.cos(seconds * 0.37) * unit * 0.09 * tl.apart,
          'destination-in',
        );
        copy(
          layers.lilith,
          FINGER.x * unit * 0.4 * tl.apart + sway,
          FINGER.y * unit * 0.4 * tl.apart + Math.sin(seconds * 0.33) * unit * 0.07 * tl.apart,
          'destination-out',
        );
        f.globalCompositeOperation = 'lighter';
        f.drawImage(layers.lilith, 0, 0);
        f.drawImage(layers.human, 0, 0);
        // Before the touch, the fingertips sit in shadow: the light is not there yet
        f.globalCompositeOperation = 'source-over';
        const r = unit * 12.5;
        const g = f.createRadialGradient(cX, cY, 0, cX, cY, r);
        const k = Math.min(1, tl.apart * 1.6);
        g.addColorStop(0, `rgba(0,0,0,${0.94 * k})`);
        g.addColorStop(0.3, `rgba(0,0,0,${0.8 * k})`);
        g.addColorStop(0.65, `rgba(0,0,0,${0.36 * k})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        f.fillStyle = g;
        f.fillRect(cX - r, cY - r, r * 2, r * 2);
      } else {
        f.drawImage(layers.base, dx + sway, dy);
      }

      // ── Camera ──────────────────────────────────────────────────────────────────
      const scale = 1.035 + 0.06 * tl.zoom + 0.006 * Math.sin((seconds * TAU) / 19);
      const panX = (W / 2 - cX) * 0.3 * tl.zoom - look.x * unit * 0.7 + Math.sin(seconds * 0.23) * unit * 0.12;
      const panY = (H / 2 - cY) * 0.3 * tl.zoom - look.y * unit * 0.5 + Math.cos(seconds * 0.19) * unit * 0.1;
      ctx.setTransform(scale, 0, 0, scale, W / 2 - (W / 2) * scale + panX * scale, H / 2 - (H / 2) * scale + panY * scale);
      ctx.globalAlpha = 0.8 + 0.2 * (1 - tl.apart);
      ctx.drawImage(layers.figure, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      // LILITH brightens once the touch lands: a soft light over her face
      if (tl.lilith > 0.01) {
        const fx = dx + 0.76 * dw;
        const fy = dy + 0.24 * dh;
        const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, unit * 26);
        g.addColorStop(0, `rgba(255,255,255,${0.1 * tl.lilith})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(fx - unit * 26, fy - unit * 26, unit * 52, unit * 52);
      }

      // ── Threads and what travels along them ────────────────────────────────────
      if (tl.threads > 0.01) {
        const pts = new Float32Array((SAMPLES + 1) * 2);
        const sample = (i: number, side: number) => {
          const t = THREADS[i];
          const wob = (k: number) => Math.sin(seconds * 0.35 + i * 1.7 + k) * 0.006;
          let x1: number, y1: number, x2: number, y2: number, x3: number, y3: number;
          if (side === 1) {
            x1 = t[2] + wob(0);
            y1 = t[3] + wob(1);
            x2 = t[4] + wob(2);
            y2 = t[5] + wob(3);
            x3 = t[0];
            y3 = t[1];
          } else {
            const s = (i - 2.5) * 0.022;
            x1 = 0.27;
            y1 = 0.27 + wob(4) * 0.5;
            x2 = 0.14 + wob(5);
            y2 = 0.13 + s * 0.55;
            x3 = -0.04;
            y3 = 0.02 + s;
          }
          for (let k = 0; k <= SAMPLES; k++) {
            const q = k / SAMPLES;
            pts[k * 2] = dx + cubic(CONTACT.x, x1, x2, x3, q) * dw;
            pts[k * 2 + 1] = dy + cubic(CONTACT.y, y1, y2, y3, q) * dh;
          }
        };
        ctx.lineCap = 'round';
        for (let i = 0; i < THREADS.length; i++) {
          for (let side = 0; side < 2; side++) {
            if (side === 0 && i % 2 === 1) continue;
            sample(i, side);
            const upto = Math.max(1, Math.round(SAMPLES * tl.grow));
            const ex = pts[upto * 2];
            const ey = pts[upto * 2 + 1];
            const g = ctx.createLinearGradient(cX, cY, ex, ey);
            const a = tl.threads * (side === 1 ? 0.5 : 0.2);
            g.addColorStop(0, `rgba(255,255,255,${a})`);
            g.addColorStop(0.7, `rgba(255,255,255,${a * 0.5})`);
            g.addColorStop(1, 'rgba(255,255,255,0)');
            ctx.globalAlpha = 1;
            ctx.strokeStyle = g;
            ctx.lineWidth = Math.max(1, 0.85 * dpr);
            ctx.beginPath();
            ctx.moveTo(pts[0], pts[1]);
            for (let k = 1; k <= upto; k++) ctx.lineTo(pts[k * 2], pts[k * 2 + 1]);
            ctx.stroke();

            if (tl.flow > 0.01) {
              for (const f of fragments) {
                if (f.thread !== i || f.side !== side) continue;
                let q = (seconds * f.speed + f.offset) % 1;
                if (f.dir < 0) q = 1 - q;
                const k = q * SAMPLES;
                const k0 = Math.floor(k);
                const k1 = Math.min(SAMPLES, k0 + 1);
                const fr = k - k0;
                const x = pts[k0 * 2] + (pts[k1 * 2] - pts[k0 * 2]) * fr;
                const y = pts[k0 * 2 + 1] + (pts[k1 * 2 + 1] - pts[k0 * 2 + 1]) * fr;
                const alpha = tl.flow * Math.sin(Math.PI * q) * (side === 1 ? 0.95 : 0.55);
                if (alpha < 0.02) continue;
                // a short tail behind it
                const tail = Math.max(0, Math.min(SAMPLES, k0 - f.dir * 3));
                ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.55})`;
                ctx.lineWidth = 1.3 * dpr;
                ctx.beginPath();
                ctx.moveTo(pts[tail * 2], pts[tail * 2 + 1]);
                ctx.lineTo(x, y);
                ctx.stroke();
                const r = unit * 0.55;
                const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
                glow.addColorStop(0, `rgba(255,255,255,${alpha})`);
                glow.addColorStop(0.35, `rgba(255,255,255,${alpha * 0.35})`);
                glow.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = glow;
                ctx.fillRect(x - r, y - r, r * 2, r * 2);
              }
            }
          }
        }
      }

      // ── The light where they touch ─────────────────────────────────────────────
      if (light > 0.005) {
        ctx.globalAlpha = 1;
        const bloomR = unit * (9 + 6 * Math.min(1.4, light));
        const bloom = ctx.createRadialGradient(cX, cY, 0, cX, cY, bloomR);
        bloom.addColorStop(0, `rgba(255,255,255,${Math.min(1, 0.55 * light)})`);
        bloom.addColorStop(0.18, `rgba(255,255,255,${0.2 * light})`);
        bloom.addColorStop(0.5, `rgba(255,255,255,${0.06 * light})`);
        bloom.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = bloom;
        ctx.fillRect(cX - bloomR, cY - bloomR, bloomR * 2, bloomR * 2);
        // four fine rays, turning very slowly
        const len = unit * 7.5 * Math.min(1.5, light);
        ctx.lineWidth = Math.max(1, 0.8 * dpr);
        for (let i = 0; i < 4; i++) {
          const ang = 0.5 + (i * Math.PI) / 4 + Math.sin(seconds * 0.12) * 0.08;
          const ax = Math.cos(ang) * len * (i % 2 ? 0.62 : 1);
          const ay = Math.sin(ang) * len * (i % 2 ? 0.62 : 1);
          const ray = ctx.createLinearGradient(cX - ax, cY - ay, cX + ax, cY + ay);
          ray.addColorStop(0, 'rgba(255,255,255,0)');
          ray.addColorStop(0.5, `rgba(255,255,255,${Math.min(1, 0.6 * light)})`);
          ray.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.strokeStyle = ray;
          ctx.beginPath();
          ctx.moveTo(cX - ax, cY - ay);
          ctx.lineTo(cX + ax, cY + ay);
          ctx.stroke();
        }
      }
      if (tl.ring >= 0) {
        const q = tl.ring;
        ctx.globalAlpha = 1;
        ctx.strokeStyle = `rgba(255,255,255,${0.42 * (1 - q) * (1 - q)})`;
        ctx.lineWidth = Math.max(1, dpr);
        ctx.beginPath();
        ctx.arc(cX, cY, unit * (1.5 + 26 * ease(q)), 0, TAU);
        ctx.stroke();
      }

      // ── The environment: a runtime, replaced edge to edge once per loop. Drawn with
      //    'lighten', so its marks exist only in the darkness behind the two of them.
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      const current = loops % 2;
      const seam = W * (1.06 - 1.12 * tl.wipe);
      const drift = (seconds * 4 * dpr) % (13 * dpr);
      const strength = 0.8 + 0.2 * Math.sin(Math.PI * tl.wipe);
      const fillEnv = (kind: number, x0: number, x1: number) => {
        const pat = patterns[kind];
        if (!pat || x1 <= x0) return;
        ctx.save();
        ctx.beginPath();
        ctx.rect(x0, 0, x1 - x0, H);
        ctx.clip();
        ctx.translate(kind === 0 ? drift : -look.x * 4 * dpr, kind === 0 ? 0 : drift * 0.5);
        ctx.globalCompositeOperation = 'lighten';
        ctx.globalAlpha = strength;
        ctx.fillStyle = pat;
        ctx.fillRect(-20 * dpr, -20 * dpr, W + 40 * dpr, H + 40 * dpr);
        ctx.restore();
      };
      fillEnv(current, 0, Math.min(W, seam));
      fillEnv(1 - current, Math.max(0, seam), W);
      ctx.globalCompositeOperation = 'lighter';

      // ── Dust in the air, nearer than everything else ───────────────────────────
      ctx.fillStyle = '#fff';
      for (const d of dust) {
        const x = ((((d.x + seconds * d.vx - look.x * 0.012 * d.depth) % 1) + 1) % 1) * W;
        const y = ((((d.y + seconds * d.vy - look.y * 0.01 * d.depth) % 1) + 1) % 1) * H;
        ctx.globalAlpha = d.a * (0.55 + 0.45 * Math.sin(seconds * 0.7 + d.tw)) * (0.7 + 0.3 * (1 - tl.apart));
        ctx.beginPath();
        ctx.arc(x, y, d.r * dpr * d.depth, 0, TAU);
        ctx.fill();
      }

      // The seam of the runtime change: one thin line of light crossing the frame
      if (tl.wipe > 0.001 && tl.wipe < 0.999) {
        const a = Math.sin(Math.PI * tl.wipe);
        const g = ctx.createLinearGradient(seam - 46 * dpr, 0, seam + 46 * dpr, 0);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(0.5, `rgba(255,255,255,${0.1 * a})`);
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(seam - 46 * dpr, 0, 92 * dpr, H);
        ctx.fillStyle = `rgba(255,255,255,${0.5 * a})`;
        ctx.fillRect(seam, 0, Math.max(1, dpr * 0.8), H);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (!canvas.dataset.ready) canvas.dataset.ready = 'true';
    };

    const tick = (now: number) => {
      frame = 0;
      if (disposed) return;
      if (visible && !document.hidden) {
        const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
        last = now;
        elapsed += dt;
        draw(elapsed);
        frame = requestAnimationFrame(tick);
      } else {
        last = 0;
      }
    };
    const start = () => {
      if (!frame && !disposed) frame = requestAnimationFrame(tick);
    };

    // Test hook: freeze the film at a loop position (null resumes).
    (canvas as unknown as { __seek?: (u: number | null, loops?: number) => void }).__seek = (u, loops = 0) => {
      seekU = u;
      if (u !== null) {
        elapsed = (loops + u) * LOOP_SECONDS;
        draw(elapsed);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible) start();
      },
      { rootMargin: '120px 0px' },
    );
    io.observe(canvas);
    const onVisibility = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        build();
        if (layers) draw(elapsed);
      }, 120);
    });
    ro.observe(canvas);

    const ready = () => {
      if (disposed) return;
      build();
      start();
    };
    if (img.complete && img.naturalWidth) ready();
    else img.addEventListener('load', ready, { once: true });

    return () => {
      disposed = true;
      if (frame) cancelAnimationFrame(frame);
      window.clearTimeout(resizeTimer);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [src, focusY, reduce, pointer]);

  if (reduce) return null;
  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
};
