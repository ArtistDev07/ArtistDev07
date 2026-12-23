import { formatBrandHighlightsHtml } from './brand';

export type JourneyTileId =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'card1'
  | 'E'
  | 'card2'
  | 'F'
  | 'card3'
  | 'G'
  | 'wave'
  | 'portrait';

export type JourneyEasingName = 'io' | 'out' | 'in' | 'lin' | 't0' | 't4';
export type JourneySide = 'top' | 'bottom' | 'left' | 'right';

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface JourneySegment {
  el: JourneyTileId;
  f0: number;
  f1: number;
  ease: JourneyEasingName;
  from?: JourneySide | { dx: number } | Rect;
  to?: JourneySide | { dx: number } | Rect;
}

export interface JourneyTie {
  el: JourneyTileId;
  to: JourneyTileId;
  side: JourneySide;
  mode: 'normal' | 'push' | 'grow';
}

export type JourneyTextKey =
  | 'card1'
  | 'statement'
  | 'card2Head'
  | 'card2Body'
  | 'card3Num'
  | 'card3Body'
  | 'paragraph';

export interface JourneyTextCue {
  key: JourneyTextKey;
  f0: number;
  f1: number;
  kind: 'type' | 'fade';
}

export interface JourneyTransitionDef {
  id: number;
  fromState: number;
  toState: number;
  durationFrames: number;
  segments: JourneySegment[];
  ties: JourneyTie[];
  texts: JourneyTextCue[];
}

export const DESKTOP_FRAME = { w: 1440, h: 900 } as const;
export const DESKTOP_GRID = { x: 60, y: 192, w: 1320, h: 595 } as const;
export const TIE_GAP_PX = 21;
export const STEP_SPACING_MS = 1100;
export const FPS = 30;

export const JOURNEY_TILE_IDS: readonly JourneyTileId[] = [
  'A',
  'B',
  'C',
  'D',
  'card1',
  'E',
  'card2',
  'F',
  'card3',
  'G',
  'wave',
  'portrait',
] as const;

/**
 * Exact 10 layouts (plus empty S0) from the SONU. blueprint.
 * Desktop px inside the 1440x900 frame (grid x=60, y=192, w=1320, h=595).
 */
export const RAW_STATES: ReadonlyArray<Partial<Record<JourneyTileId, Rect>>> = [
  // S0: empty
  {},
  // S1
  {
    A: { x: 60, y: 192, w: 386, h: 595 },
    B: { x: 467, y: 192, w: 477, h: 595 },
    C: { x: 966, y: 192, w: 414, h: 595 },
  },
  // S2
  {
    A: { x: 60, y: 192, w: 386, h: 343 },
    card1: { x: 60, y: 558, w: 386, h: 229 },
    B: { x: 467, y: 192, w: 477, h: 595 },
    D: { x: 966, y: 192, w: 414, h: 277 },
    C: { x: 966, y: 488, w: 414, h: 299 },
  },
  // S3
  {
    D: { x: 60, y: 192, w: 1320, h: 277 },
    C: { x: 60, y: 488, w: 1320, h: 299 },
  },
  // S4
  {
    C: { x: 60, y: 192, w: 1320, h: 595 },
  },
  // S5
  {
    E: { x: 60, y: 192, w: 1320, h: 595 },
  },
  // S6
  {
    card2: { x: 60, y: 192, w: 722, h: 205 },
    E: { x: 60, y: 418, w: 722, h: 369 },
    F: { x: 803, y: 192, w: 577, h: 595 },
  },
  // S7
  {
    F: { x: 60, y: 192, w: 392, h: 595 },
    card3: { x: 473, y: 192, w: 494, h: 595 },
    G: { x: 988, y: 192, w: 392, h: 595 },
  },
  // S8
  {
    wave: { x: 60, y: 192, w: 1320, h: 235 },
    F: { x: 60, y: 448, w: 392, h: 339 },
    card3: { x: 473, y: 448, w: 494, h: 339 },
    G: { x: 988, y: 448, w: 392, h: 339 },
  },
  // S9
  {
    wave: { x: 60, y: 552, w: 1320, h: 235 },
    portrait: { x: 1046, y: 192, w: 334, h: 331 },
  },
  // S10
  {
    wave: { x: 60, y: 800, w: 1320, h: 0 },
    portrait: { x: 984, y: 559, w: 396, h: 228 },
  },
];

export interface GridMetrics {
  gridX: number;
  gridY: number;
  gridW: number;
  gridH: number;
  clipW: number;
  clipH: number;
  phone: boolean;
}

/**
 * Converts a desktop px rect into fractions of DESKTOP_GRID (fx, fy, fw, fh).
 */
export function rectToFraction(r: Rect): { fx: number; fy: number; fw: number; fh: number } {
  return {
    fx: (r.x - DESKTOP_GRID.x) / DESKTOP_GRID.w,
    fy: (r.y - DESKTOP_GRID.y) / DESKTOP_GRID.h,
    fw: r.w / DESKTOP_GRID.w,
    fh: r.h / DESKTOP_GRID.h,
  };
}

export const STATE_FRACS: ReadonlyArray<Partial<Record<JourneyTileId, { fx: number; fy: number; fw: number; fh: number }>>> =
  RAW_STATES.map((state) => {
    const out: Partial<Record<JourneyTileId, { fx: number; fy: number; fw: number; fh: number }>> = {};
    for (const key of Object.keys(state) as JourneyTileId[]) {
      const rect = state[key];
      if (rect) out[key] = rectToFraction(rect);
    }
    return out;
  });

/**
 * Maps a desktop side name to phone transposed side (top<->left, bottom<->right).
 */
export function mapSideForMode(side: JourneySide, phone: boolean): JourneySide {
  if (!phone) return side;
  switch (side) {
    case 'top':
      return 'left';
    case 'left':
      return 'top';
    case 'bottom':
      return 'right';
    case 'right':
      return 'bottom';
  }
}

export function scaleRectToMetrics(raw: Rect, m: GridMetrics): Rect {
  const frac = rectToFraction(raw);
  if (m.phone) {
    return {
      x: m.gridX + frac.fy * m.gridW,
      y: m.gridY + frac.fx * m.gridH,
      w: frac.fh * m.gridW,
      h: frac.fw * m.gridH,
    };
  }
  return {
    x: m.gridX + frac.fx * m.gridW,
    y: m.gridY + frac.fy * m.gridH,
    w: frac.fw * m.gridW,
    h: frac.fh * m.gridH,
  };
}

export function getStateRect(stateIndex: number, id: JourneyTileId, m: GridMetrics): Rect | null {
  const st = STATE_FRACS[stateIndex];
  if (!st) return null;
  const f = st[id];
  if (!f) return null;
  if (m.phone) {
    return {
      x: m.gridX + f.fy * m.gridW,
      y: m.gridY + f.fx * m.gridH,
      w: f.fh * m.gridW,
      h: f.fw * m.gridH,
    };
  }
  return {
    x: m.gridX + f.fx * m.gridW,
    y: m.gridY + f.fy * m.gridH,
    w: f.fw * m.gridW,
    h: f.fh * m.gridH,
  };
}

/**
 * Cubic bezier evaluator using Newton-Raphson with bisection fallback.
 */
export function makeCubicBezier(x1: number, y1: number, x2: number, y2: number): (t: number) => number {
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;

  return (x: number): number => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;

    // Newton iterations
    let u = x;
    for (let i = 0; i < 6; i += 1) {
      const err = sampleX(u) - x;
      if (Math.abs(err) < 1e-6) return sampleY(u);
      const dx = sampleDX(u);
      if (Math.abs(dx) < 1e-6) break;
      u -= err / dx;
      if (u < 0 || u > 1) break;
    }

    // Bisection fallback
    let lo = 0;
    let hi = 1;
    u = x;
    for (let i = 0; i < 20; i += 1) {
      const val = sampleX(u);
      if (Math.abs(val - x) < 1e-6) break;
      if (val < x) lo = u;
      else hi = u;
      u = (lo + hi) * 0.5;
    }
    return sampleY(u);
  };
}

export const EASINGS: Record<JourneyEasingName, (t: number) => number> = {
  io: makeCubicBezier(0.65, 0, 0.35, 1),
  out: makeCubicBezier(0.22, 1, 0.36, 1),
  in: makeCubicBezier(0.55, 0, 0.9, 0.5),
  lin: (t: number) => Math.max(0, Math.min(1, t)),
  t0: makeCubicBezier(0.2, 0, 0.05, 1),
  t4: makeCubicBezier(0.75, 0, 0.15, 1),
};

function makeTransitions(): JourneyTransitionDef[] {
  const defs: Omit<JourneyTransitionDef, 'durationFrames'>[] = [
    // T0: S0 -> S1 (on load)
    {
      id: 0,
      fromState: 0,
      toState: 1,
      segments: [
        { el: 'A', f0: 0, f1: 22, ease: 't0', from: 'top' },
        { el: 'B', f0: 4, f1: 26, ease: 't0', from: 'top' },
        { el: 'C', f0: 6, f1: 28, ease: 't0', from: 'top' },
      ],
      ties: [],
      texts: [],
    },
    // T1: S1 -> S2
    {
      id: 1,
      fromState: 1,
      toState: 2,
      segments: [
        { el: 'A', f0: 0, f1: 32, ease: 'io' },
        { el: 'C', f0: 0, f1: 32, ease: 'io' },
        { el: 'D', f0: 0, f1: 32, ease: 'io', from: 'top' },
        { el: 'card1', f0: 0, f1: 32, ease: 'io', from: 'bottom' },
      ],
      ties: [
        { el: 'D', to: 'C', side: 'top', mode: 'normal' },
        { el: 'card1', to: 'A', side: 'bottom', mode: 'normal' },
      ],
      texts: [{ key: 'card1', f0: 14, f1: 32, kind: 'type' }],
    },
    // T2: S2 -> S3
    {
      id: 2,
      fromState: 2,
      toState: 3,
      segments: [
        { el: 'B', f0: 0, f1: 29, ease: 'io', to: 'left' },
        { el: 'A', f0: 0, f1: 17, ease: 'in', to: 'left' },
        { el: 'card1', f0: 0, f1: 17, ease: 'in', to: 'left' },
        { el: 'D', f0: 0, f1: 41, ease: 'io' },
        { el: 'C', f0: 0, f1: 41, ease: 'io' },
      ],
      ties: [
        { el: 'A', to: 'B', side: 'left', mode: 'normal' },
        { el: 'card1', to: 'B', side: 'left', mode: 'normal' },
        { el: 'D', to: 'B', side: 'right', mode: 'grow' },
        { el: 'C', to: 'B', side: 'right', mode: 'grow' },
      ],
      texts: [],
    },
    // T3: S3 -> S4
    {
      id: 3,
      fromState: 3,
      toState: 4,
      segments: [
        { el: 'D', f0: 0, f1: 20, ease: 'io', to: 'top' },
        { el: 'C', f0: 0, f1: 31, ease: 'io' },
      ],
      ties: [],
      texts: [{ key: 'statement', f0: 4, f1: 26, kind: 'type' }],
    },
    // T4: S4 -> S5 (push)
    {
      id: 4,
      fromState: 4,
      toState: 5,
      segments: [
        { el: 'E', f0: 0, f1: 39, ease: 't4', from: { dx: 1434 } },
        { el: 'C', f0: 0, f1: 39, ease: 't4', to: { dx: -1434 } },
      ],
      ties: [],
      texts: [],
    },
    // T5: S5 -> S6
    {
      id: 5,
      fromState: 5,
      toState: 6,
      segments: [
        { el: 'E', f0: 0, f1: 34, ease: 'io' },
        { el: 'card2', f0: 0, f1: 34, ease: 'io', from: 'top' },
        { el: 'F', f0: 0, f1: 34, ease: 'io', from: 'right' },
      ],
      ties: [{ el: 'card2', to: 'E', side: 'top', mode: 'normal' }],
      texts: [
        { key: 'card2Head', f0: 13, f1: 31, kind: 'type' },
        { key: 'card2Body', f0: 31, f1: 34, kind: 'fade' },
      ],
    },
    // T6: S6 -> S7
    {
      id: 6,
      fromState: 6,
      toState: 7,
      segments: [
        { el: 'card2', f0: 0, f1: 37, ease: 'io', to: { dx: -800 } },
        { el: 'E', f0: 0, f1: 37, ease: 'io', to: { dx: -800 } },
        { el: 'F', f0: 0, f1: 37, ease: 'io' },
        { el: 'card3', f0: 0, f1: 37, ease: 'io', from: { dx: 965 } },
        { el: 'G', f0: 0, f1: 37, ease: 'io', from: { dx: 965 } },
      ],
      ties: [
        { el: 'E', to: 'F', side: 'left', mode: 'normal' },
        { el: 'card2', to: 'F', side: 'left', mode: 'normal' },
      ],
      texts: [
        { key: 'card3Num', f0: 13, f1: 21, kind: 'type' },
        { key: 'card3Body', f0: 17, f1: 29, kind: 'type' },
      ],
    },
    // T7: S7 -> S8
    {
      id: 7,
      fromState: 7,
      toState: 8,
      segments: [
        { el: 'wave', f0: 0, f1: 34, ease: 'io', from: 'top' },
        { el: 'F', f0: 0, f1: 34, ease: 'io' },
        { el: 'card3', f0: 0, f1: 34, ease: 'io' },
        { el: 'G', f0: 0, f1: 34, ease: 'io' },
      ],
      ties: [{ el: 'wave', to: 'F', side: 'top', mode: 'normal' }],
      texts: [],
    },
    // T8: S8 -> S9
    {
      id: 8,
      fromState: 8,
      toState: 9,
      segments: [
        { el: 'F', f0: 0, f1: 18, ease: 'in', to: 'bottom' },
        { el: 'card3', f0: 0, f1: 18, ease: 'in', to: 'bottom' },
        { el: 'G', f0: 0, f1: 18, ease: 'in', to: 'bottom' },
        { el: 'wave', f0: 0, f1: 39, ease: 'io' },
        { el: 'portrait', f0: 10, f1: 39, ease: 'out', from: 'top' },
      ],
      ties: [
        { el: 'portrait', to: 'wave', side: 'top', mode: 'normal' },
        { el: 'F', to: 'wave', side: 'bottom', mode: 'push' },
        { el: 'card3', to: 'wave', side: 'bottom', mode: 'push' },
        { el: 'G', to: 'wave', side: 'bottom', mode: 'push' },
      ],
      texts: [{ key: 'paragraph', f0: 25, f1: 55, kind: 'type' }],
    },
    // T9: S9 -> S10
    {
      id: 9,
      fromState: 9,
      toState: 10,
      segments: [
        { el: 'portrait', f0: 0, f1: 18, ease: 'io' },
        { el: 'wave', f0: 0, f1: 18, ease: 'io' },
      ],
      ties: [],
      texts: [],
    },
  ];

  return defs.map((d) => {
    const segMax = d.segments.reduce((acc, s) => Math.max(acc, s.f1), 0);
    const txtMax = d.texts.reduce((acc, t) => Math.max(acc, t.f1), 0);
    return {
      ...d,
      durationFrames: Math.max(segMax, txtMax),
    };
  });
}

export const JOURNEY_TRANSITIONS: readonly JourneyTransitionDef[] = makeTransitions();

const TEXT_FIRST_FULL_STATE: Record<JourneyTextKey, number> = {
  card1: 2,
  statement: 4,
  card2Head: 6,
  card2Body: 6,
  card3Num: 7,
  card3Body: 7,
  paragraph: 9,
};

function resolveEndpoint(
  spec: JourneySide | { dx: number } | Rect | undefined,
  anchorRect: Rect | null,
  m: GridMetrics
): Rect | null {
  if (!spec) return anchorRect ? { ...anchorRect } : null;
  if (typeof spec === 'string') {
    if (!anchorRect) return null;
    const mapped = mapSideForMode(spec, m.phone);
    const r = { ...anchorRect };
    if (mapped === 'top') r.y = -r.h - 4;
    else if (mapped === 'bottom') r.y = m.clipH + 4;
    else if (mapped === 'left') r.x = -r.w - 4;
    else if (mapped === 'right') r.x = m.clipW + 4;
    return r;
  }
  if ('dx' in spec) {
    if (!anchorRect) return null;
    if (m.phone) {
      return {
        x: anchorRect.x,
        y: anchorRect.y + (spec.dx / DESKTOP_GRID.w) * m.gridH,
        w: anchorRect.w,
        h: anchorRect.h,
      };
    }
    return {
      x: anchorRect.x + (spec.dx / DESKTOP_GRID.w) * m.gridW,
      y: anchorRect.y,
      w: anchorRect.w,
      h: anchorRect.h,
    };
  }
  return scaleRectToMetrics(spec, m);
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export interface EvaluatedFrame {
  rects: Partial<Record<JourneyTileId, Rect>>;
  textProgress: Record<JourneyTextKey, { p: number; typing: boolean }>;
  paragraphVisible: boolean;
}

/**
 * Evaluates all tile rectangles and text typing progress for transition index `transId` at frame `frame`.
 */
export function evalTransitionFrame(transId: number, frame: number, m: GridMetrics): EvaluatedFrame {
  const def = JOURNEY_TRANSITIONS[Math.max(0, Math.min(JOURNEY_TRANSITIONS.length - 1, transId))];
  const rects: Partial<Record<JourneyTileId, Rect>> = {};
  const segSet = new Set<JourneyTileId>();

  for (const seg of def.segments) {
    segSet.add(seg.el);
    const prevRect = getStateRect(def.fromState, seg.el, m);
    const nextRect = getStateRect(def.toState, seg.el, m);
    const fromR = resolveEndpoint(seg.from, prevRect ?? nextRect, m);
    const toR = resolveEndpoint(seg.to, nextRect ?? prevRect, m);
    if (!fromR || !toR) continue;
    const rawT = seg.f1 > seg.f0 ? clamp01((frame - seg.f0) / (seg.f1 - seg.f0)) : 1;
    const p = EASINGS[seg.ease](rawT);
    rects[seg.el] = {
      x: fromR.x + (toR.x - fromR.x) * p,
      y: fromR.y + (toR.y - fromR.y) * p,
      w: fromR.w + (toR.w - fromR.w) * p,
      h: fromR.h + (toR.h - fromR.h) * p,
    };
  }

  // Unchanged tiles present in both states hold their rect
  for (const id of JOURNEY_TILE_IDS) {
    if (segSet.has(id)) continue;
    const rFrom = getStateRect(def.fromState, id, m);
    const rTo = getStateRect(def.toState, id, m);
    if (rFrom && rTo) {
      rects[id] = { ...rTo };
    }
  }

  // Apply ties in order every frame
  const gapX = m.phone ? (TIE_GAP_PX * m.gridW) / DESKTOP_GRID.h : (TIE_GAP_PX * m.gridW) / DESKTOP_GRID.w;
  const gapY = m.phone ? (TIE_GAP_PX * m.gridH) / DESKTOP_GRID.w : (TIE_GAP_PX * m.gridH) / DESKTOP_GRID.h;

  for (const tie of def.ties) {
    const r = rects[tie.el];
    const nb = rects[tie.to];
    if (!r || !nb) continue;
    const side = mapSideForMode(tie.side, m.phone);
    if (tie.mode === 'normal') {
      if (side === 'top') r.y = nb.y - gapY - r.h;
      else if (side === 'bottom') r.y = nb.y + nb.h + gapY;
      else if (side === 'left') r.x = nb.x - gapX - r.w;
      else if (side === 'right') r.x = nb.x + nb.w + gapX;
    } else if (tie.mode === 'push') {
      if (side === 'top') r.y = Math.min(r.y, nb.y - gapY - r.h);
      else if (side === 'bottom') r.y = Math.max(r.y, nb.y + nb.h + gapY);
      else if (side === 'left') r.x = Math.min(r.x, nb.x - gapX - r.w);
      else if (side === 'right') r.x = Math.max(r.x, nb.x + nb.w + gapX);
    } else if (tie.mode === 'grow') {
      const target = getStateRect(def.toState, tie.el, m);
      if (!target) continue;
      if (side === 'right') {
        const far = r.x + r.w;
        r.x = Math.max(target.x, nb.x + nb.w + gapX);
        r.w = Math.max(0, far - r.x);
      } else if (side === 'bottom') {
        const far = r.y + r.h;
        r.y = Math.max(target.y, nb.y + nb.h + gapY);
        r.h = Math.max(0, far - r.y);
      }
    }
  }

  // When a transition reaches its settled final frame, omit tiles not present in toState
  // so exit-tied tiles (e.g. card2/E in T6) never leave a sliver peeking inside the clip.
  let maxSegF1 = 0;
  for (const seg of def.segments) {
    if (seg.f1 > maxSegF1) maxSegF1 = seg.f1;
  }
  if (frame >= maxSegF1) {
    const destState = RAW_STATES[def.toState];
    for (const id of Object.keys(rects) as JourneyTileId[]) {
      if (!destState[id]) {
        delete rects[id];
      }
    }
  }

  // Evaluate text states
  const textProgress = {} as Record<JourneyTextKey, { p: number; typing: boolean }>;
  const cueMap = new Map<JourneyTextKey, JourneyTextCue>();
  for (const c of def.texts) cueMap.set(c.key, c);

  for (const key of Object.keys(TEXT_FIRST_FULL_STATE) as JourneyTextKey[]) {
    const firstFull = TEXT_FIRST_FULL_STATE[key];
    const cue = cueMap.get(key);
    if (cue) {
      const p = cue.f1 > cue.f0 ? clamp01((frame - cue.f0) / (cue.f1 - cue.f0)) : 1;
      textProgress[key] = { p, typing: cue.kind === 'type' && p > 0 && p < 1 };
    } else if (def.toState < firstFull) {
      textProgress[key] = { p: 0, typing: false };
    } else {
      textProgress[key] = { p: 1, typing: false };
    }
  }

  return {
    rects,
    textProgress,
    paragraphVisible: textProgress.paragraph.p > 0,
  };
}

export function calcTypedSlice(text: string, p: number): { visible: string; showCaret: boolean } {
  const clamped = clamp01(p);
  const count = Math.round(clamped * text.length);
  return {
    visible: text.slice(0, count),
    showCaret: clamped > 0 && clamped < 1,
  };
}

/**
 * Pure wheel impulse + sustained gesture detector matching SONU. §8.
 */
export interface WheelStepState {
  lastEvent: number;
  lastReq: number;
  armed: boolean;
  avg: number;
  prev: number;
}

export function createWheelStepState(): WheelStepState {
  return { lastEvent: -1e9, lastReq: -1e9, armed: true, avg: 0, prev: 0 };
}

export function processWheelEvent(
  state: WheelStepState,
  deltaY: number,
  deltaMode: number,
  innerHeight: number,
  nowMs: number
): { state: WheelStepState; stepDir: -1 | 0 | 1 } {
  const mult = deltaMode === 1 ? 16 : deltaMode === 2 ? innerHeight : 1;
  const d = deltaY * mult;
  const a = Math.abs(d);
  if (a === 0) return { state, stepDir: 0 };

  const newRun = nowMs - state.lastEvent > 180;
  let armed = state.armed;
  let avg = state.avg;
  let lastReq = state.lastReq;
  const prev = state.prev;

  if (newRun) {
    armed = true;
    avg = a;
  } else if (a < prev) {
    armed = true;
  }

  let stepDir: -1 | 0 | 1 = 0;
  const dir: -1 | 1 = d > 0 ? 1 : -1;

  if (armed && (newRun || (a > avg * 1.35 && a > prev * 1.1))) {
    stepDir = dir;
    armed = false;
    lastReq = nowMs;
  } else if (!newRun && a >= 8 && a >= avg * 0.95 && a >= prev * 0.95 && nowMs - lastReq >= 1050) {
    stepDir = dir;
    lastReq = nowMs;
  }

  return {
    state: {
      lastEvent: nowMs,
      lastReq,
      armed,
      avg: avg * 0.8 + a * 0.2,
      prev: a,
    },
    stepDir,
  };
}

/* ---------- GPU FIT MATH (§7) ---------- */

export interface ImageCropSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  W: number;
  H: number;
  px: number;
  py: number;
}

export function computeGpuFitTransform(
  rect: Rect,
  crop: ImageCropSpec,
  baseScale: number,
  rotate90 = false
): string {
  const safeBase = baseScale > 0 ? baseScale : 1;
  if (rotate90) {
    const s = Math.max(rect.w / crop.h, rect.h / crop.w);
    const ox = (rect.w - crop.h * s) * 0.5;
    const oy = (rect.h - crop.w * s) * 0.5;
    return `translate3d(${ox + crop.h * s}px, ${oy}px, 0) rotate(90deg) scale(${s / safeBase})`;
  }
  const s = Math.max(rect.w / crop.w, rect.h / crop.h);
  const tx = (rect.w - crop.w * s) * crop.px;
  const ty = (rect.h - crop.h * s) * crop.py;
  return `translate3d(${tx}px, ${ty}px, 0) scale(${s / safeBase})`;
}

/* ---------- VERIFIED PORTFOLIO CONTENT FOR /journey ---------- */

export const JOURNEY_IDENTITY = {
  brand: 'ARTISTDEV07',
  title: 'THE JOURNEY SO FAR',
  shortTitle: 'THE JOURNEY',
  period: '2023 — 2026 | Engineering · Community · Leadership · Creation',
  subtitle: 'Four years of learning by building, leading by doing, and creating opportunities for others.',
  intro1:
    'I am Yogesh Sharma — an engineer and creator exploring the intersection of software engineering, AI, product design, creative technology, and developer communities.',
  intro2:
    'My journey is built around turning ideas into working products, bringing people together, and creating meaningful opportunities through technology.',
  email: 'yogeshsharma9425903357@gmail.com',
  footerLine1: 'Engineer, Creator & Community Builder.',
  footerLine2: 'Building products, connecting people and creating impact through technology.',
  ctaLabel: 'Explore Journey',
} as const;

export const JOURNEY_TILE_COPY = {
  statementDesktop: 'Build things that work.\nBring people together.',
  statementPhone: 'Build things that work.\nBring people together.',
  card1: 'Engineering /\nCommunity /\nLeadership',
  card2Head: 'From learning to leading',
  card2Body:
    'A journey across technology, product creation, developer communities and real-world execution.',
  card3Num: '1,200+',
  card3Body: 'Connected community members across 7 communities.',
  paragraph:
    'I build software, shape digital experiences, lead community initiatives and turn ambitious ideas into execution.',
} as const;

export interface JourneyYearEntry {
  year: '2023' | '2024' | '2025' | '2026';
  heading: string;
  subtitle: string;
  summary: string;
  focus: readonly string[];
}

export const JOURNEY_YEARS: readonly JourneyYearEntry[] = [
  {
    year: '2023',
    heading: 'THE FOUNDATION',
    subtitle: 'Technology & Community — Early Journey.',
    summary: 'Started exploring the technology ecosystem and engaging with developer communities.',
    focus: [
      'Technology exploration.',
      'Community engagement.',
      'Collaboration.',
      'Networking.',
    ],
  },
  {
    year: '2024',
    heading: 'FROM PARTICIPATION TO EXECUTION',
    subtitle: 'Community & Event Operations.',
    summary: 'Moved from participation into active community contributions and event execution.',
    focus: [
      'Event coordination.',
      'Volunteer management.',
      'Operations.',
      'Communication.',
    ],
  },
  {
    year: '2025',
    heading: 'LEADERSHIP & ECOSYSTEM BUILDING',
    subtitle: 'Community Operations & Partnerships.',
    summary:
      'Expanded into larger community initiatives, cross-community collaboration, and partnership development.',
    focus: [
      'Community leadership.',
      'Strategic partnerships.',
      'Team coordination.',
      'Developer engagement.',
    ],
  },
  {
    year: '2026',
    heading: 'BUILDING & LEADING',
    subtitle: 'Founder & Community Lead — AIVERSEUI.',
    summary:
      "Founded and developed AIVERSEUI while contributing to Indore's technology ecosystem through hackathons, developer meetups, and community initiatives.",
    focus: [
      'Community building.',
      'Hackathon production.',
      'Partnerships.',
      'Developer relations.',
      'Program management.',
    ],
  },
];

export const JOURNEY_IMPACT = [
  { value: '15+', label: 'Technology events per year.' },
  { value: '3 YEARS', label: 'Hands-on community and event experience.' },
  { value: '2+', label: 'Core community ecosystems.' },
  { value: '40+', label: 'Team members and collaborators.' },
  { value: '1,200+', label: 'Connected community members across 7 communities.' },
] as const;

export interface JourneyLeadershipEntry {
  title: string;
  meta: string[];
  description?: string;
  focus?: readonly string[];
}

export const JOURNEY_COMMUNITY: readonly JourneyLeadershipEntry[] = [
  {
    title: 'Google Gemini Student Ambassador',
    meta: [
      'Organization: Ping Digital Broadcast Pvt. Ltd.',
      'Duration: March 2026 – March 2027.',
      'Campus: IES, IPS Academy, Indore.',
      'Status: Shortlisted.',
    ],
    focus: [
      'Campus AI engagement.',
      'Student workshops.',
      'Onboarding.',
      'Developer community growth.',
    ],
  },
  {
    title: 'Data Visualization Associate — Excelerate',
    meta: [
      'Started: November 2, 2026.',
      'Type: Virtual / Early Remote Internship.',
    ],
    focus: [
      'Data visualization.',
      'Weekly analytical deliverables.',
      'Team-based project execution.',
    ],
  },
  {
    title: 'Other Ambassador Affiliations',
    meta: [],
    focus: [
      'Reskilll.',
      'International Organization of Youth (IOY).',
      'MyGov.',
    ],
  },
  {
    title: 'AIVERSEUI',
    meta: [
      'Role: Founder, UI/UX Designer & Prompt Engineer.',
      'Duration: September 2026 – Present.',
      'Website: aiverseui.in',
    ],
    description:
      'An independent student-led design, frontend engineering, creative technology, and open-source community based in Indore.',
  },
  {
    title: 'PyData Indore & SlowBros',
    meta: [
      'Role: Event & Community Operations Lead.',
      'Experience: Approximately 3 years.',
    ],
    focus: [
      'Event coordination.',
      'Volunteer management.',
      'Sponsor outreach.',
      'Community partnerships.',
      'Developer engagement.',
    ],
  },
  {
    title: 'IES, IPS Academy',
    meta: [
      'Role: Class Representative.',
      'Programme: B.Tech Computer Science & Engineering.',
    ],
  },
];

export interface JourneyEventEntry {
  title: string;
  status: string;
  details: readonly string[];
}

export const JOURNEY_EVENTS: readonly JourneyEventEntry[] = [
  {
    title: 'SAMADHANAM 2026 — Organizer & Lead',
    status: 'Completed Milestone',
    details: [
      '36-hour campus innovation hackathon.',
      'IPS Academy, Indore.',
      '110+ registrations.',
      '55 participating teams.',
      'Custom Firebase registration portal.',
    ],
  },
  {
    title: 'Hacktoberfest Hack Day Indore × PyData Indore — Co-Organizer',
    status: 'Completed Milestone',
    details: [
      'October 4, 2026.',
      'Walkover, Indore.',
      '154 registrations.',
      '94 active developers.',
      'Approximately 50 teams.',
      '38 open-source AI projects.',
    ],
  },
  {
    title: 'Cloud Native Indore Meetup',
    status: 'Completed Milestone',
    details: [
      'December 5, 2026.',
      'First Cloud Native Indore Meetup.',
    ],
  },
  {
    title: 'Festive Christmas Hackathon 2026 — Founder & Lead Organizer',
    status: 'Planned / Upcoming',
    details: [
      'AIVERSEUI.',
      '8-hour offline student hackathon.',
      'Indore.',
      'Rescheduled and planned for February 2027.',
    ],
  },
  {
    title: 'IPS Buildathon 2027 — Lead Organizer',
    status: 'Scheduled / Planned',
    details: [
      'January 23, 2027.',
      'IPS Academy, Indore.',
      'Planned 200+ participant offline hackathon.',
    ],
  },
];

export const JOURNEY_PROJECTS = [
  {
    name: 'Fieldline',
    description:
      'Real-time B2B enterprise collaboration and decision workspace featuring Nexconn chat, 1:1 HD voice/video, live stakeholder polls, approvals, and Gemini AI Co-Pilot.',
  },
  {
    name: 'AegisHealth EHR',
    description:
      'Electronic Health Record system featuring AES-256-GCM encryption, multi-role RBAC, and cryptographic audit logging.',
  },
  {
    name: 'HEIMDALL',
    description:
      'AI-powered underwater marine debris and anomaly detection using Side-Scan Sonar imagery. Team: AllSpark. SIH26057.',
  },
  {
    name: 'VerifiAI',
    description: 'Preventive healthcare concept. SIH26261.',
  },
  {
    name: 'Kofee',
    description:
      'Full-stack coffee e-commerce experience featuring custom product builders, loyalty rewards, and GSAP animations.',
  },
  {
    name: 'MediBridge, Aris & FOR HER',
    description:
      "AI-assisted HealthTech platforms covering telemedicine, bilingual medical AI assistance, and women's preventive healthcare.",
  },
] as const;

export const JOURNEY_SKILLS = [
  {
    category: 'Full-Stack',
    items:
      'HTML, CSS, Tailwind CSS, JavaScript, TypeScript, React, Next.js, Node.js, Express.js, Vite, MERN, Firebase Firestore.',
  },
  {
    category: 'Programming',
    items: 'Python, Java, C++, C#, Unity.',
  },
  {
    category: 'AI & Automation',
    items: 'Generative AI, Prompt Engineering (RCTFC), Agentic AI, ADK, MCP.',
  },
  {
    category: 'Security',
    items: 'AES-256-GCM, RBAC, Cybersecurity.',
  },
  {
    category: 'Design',
    items: 'Figma, Adobe XD, Canva, UI/UX.',
  },
  {
    category: 'Motion',
    items: 'GSAP, Framer Motion, Three.js, WebGL.',
  },
  {
    category: 'Growth',
    items: 'SEO, PPC, Google Analytics.',
  },
] as const;

export const JOURNEY_CLOSING = [
  'BUILD THINGS THAT WORK.',
  'BRING PEOPLE TOGETHER.',
  'TURN IDEAS INTO EXECUTION.',
] as const;

export const JOURNEY_SOCIALS = [
  { label: 'GitHub', url: 'https://github.com/ArtistDev07' },
  { label: 'LinkedIn', url: 'https://www.linkedin.com/in/yogesh-sharma-9312022b9/' },
  { label: 'Twitter / X', url: 'https://x.com/VisionX_07' },
  { label: 'Behance', url: 'https://www.behance.net/yogeshsharma207' },
  { label: 'Credly', url: 'https://www.credly.com/users/yogesh-sharma.3d7eb5db/edit#credly' },
] as const;

export interface JourneyGallerySlot {
  slot: string;
  src: string | null;
}

/**
 * Exact 10-position Journey gallery sequence.
 * Positions 01-09 hold the configured gallery images; position 10 is intentionally blank.
 */
export const JOURNEY_GALLERY_SEQUENCE: readonly JourneyGallerySlot[] = [
  { slot: '01', src: 'https://i.pinimg.com/736x/db/a6/f6/dba6f627ae90fb45801976c6255ab277.jpg' },
  { slot: '02', src: 'https://i.pinimg.com/736x/49/2c/ad/492cad8ab2019155bf6c57d6fef69bb5.jpg' },
  { slot: '03', src: 'https://i.pinimg.com/1200x/5a/ba/f7/5abaf7babb2257cc89fdf46649bd4547.jpg' },
  { slot: '04', src: 'https://i.pinimg.com/736x/cb/be/37/cbbe379d18d07808e788beebb02dc507.jpg' },
  { slot: '05', src: 'https://i.pinimg.com/1200x/59/42/f1/5942f1e493458bba92a5069e50b6c8c3.jpg' },
  { slot: '06', src: 'https://i.pinimg.com/736x/60/c5/d9/60c5d9874cdb45230449ef5963a12f51.jpg' },
  { slot: '07', src: 'https://i.pinimg.com/736x/57/b8/86/57b886d5bf8f4300d854961b37e11628.jpg' },
  { slot: '08', src: 'https://i.pinimg.com/1200x/e4/af/ab/e4afabb919c566e987c509c59dcf5978.jpg' },
  { slot: '09', src: 'https://i.pinimg.com/1200x/e1/58/fd/e158fdc3bbf7968029c9c6a10d90725c.jpg' },
  { slot: '10', src: null },
];

export interface JourneyImageSpec {
  id: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'wave' | 'portrait';
  slot: string;
  src: string | null;
  fallbackSrc: string;
  alt: string;
  px: number;
  py: number;
  defaultW: number;
  defaultH: number;
}

export interface JourneyAssetMap {
  homeVisionArch: string;
  processSketch: string;
  techAether: string;
  processTerminal: string;
  techNexora: string;
  techOrbital: string;
  processShader: string;
  techChronova: string;
  techSynapseX: string;
}

/**
 * Maps the exact 10-position Journey gallery sequence onto the existing morphing tiles.
 * Position 10 remains intentionally blank.
 */
export function buildJourneyImageSpecs(_assets: JourneyAssetMap): JourneyImageSpec[] {
  return [
    {
      id: 'A',
      slot: '01',
      src: JOURNEY_GALLERY_SEQUENCE[0].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 01',
      px: 0.5,
      py: 0.5,
      defaultW: 736,
      defaultH: 977,
    },
    {
      id: 'B',
      slot: '02',
      src: JOURNEY_GALLERY_SEQUENCE[1].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 02',
      px: 0.5,
      py: 0.5,
      defaultW: 736,
      defaultH: 736,
    },
    {
      id: 'C',
      slot: '03',
      src: JOURNEY_GALLERY_SEQUENCE[2].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 03',
      px: 0.5,
      py: 0.5,
      defaultW: 928,
      defaultH: 1232,
    },
    {
      id: 'D',
      slot: '04',
      src: JOURNEY_GALLERY_SEQUENCE[3].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 04',
      px: 0.5,
      py: 0.5,
      defaultW: 736,
      defaultH: 414,
    },
    {
      id: 'E',
      slot: '05',
      src: JOURNEY_GALLERY_SEQUENCE[4].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 05',
      px: 0.5,
      py: 0.5,
      defaultW: 1199,
      defaultH: 680,
    },
    {
      id: 'F',
      slot: '06',
      src: JOURNEY_GALLERY_SEQUENCE[5].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 06',
      px: 0.5,
      py: 0.5,
      defaultW: 720,
      defaultH: 499,
    },
    {
      id: 'G',
      slot: '07',
      src: JOURNEY_GALLERY_SEQUENCE[6].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 07',
      px: 0.5,
      py: 0.5,
      defaultW: 736,
      defaultH: 920,
    },
    {
      id: 'wave',
      slot: '08',
      src: JOURNEY_GALLERY_SEQUENCE[7].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 08',
      px: 0.5,
      py: 0.5,
      defaultW: 1199,
      defaultH: 533,
    },
    {
      id: 'portrait',
      slot: '09',
      src: JOURNEY_GALLERY_SEQUENCE[8].src,
      fallbackSrc: '',
      alt: 'Journey gallery frame 09',
      px: 0.5,
      py: 0.5,
      defaultW: 1200,
      defaultH: 837,
    },
  ];
}

function getImageSpec(specs: readonly JourneyImageSpec[], id: JourneyImageSpec['id']): JourneyImageSpec {
  return specs.find((s) => s.id === id)!;
}

function renderPhotoTileHtml(
  specs: readonly JourneyImageSpec[],
  id: JourneyImageSpec['id'],
  extraInner = ''
): string {
  const spec = getImageSpec(specs, id);
  if (!spec.src) {
    return `
    <div class="jny-tile jny-tile-blank" data-tile="${id}" data-slot="${spec.slot}" aria-hidden="true" style="visibility:hidden">${extraInner}</div>
  `;
  }
  const bgCls = id === 'wave' ? ' jny-tile-wave' : '';
  const slot10Src = id === 'portrait' ? JOURNEY_GALLERY_SEQUENCE[9].src : null;
  const slot10Html = slot10Src
    ? `
      <div class="jny-fit jny-fit-slot10" data-fit-slot10>
        <img
          src="${slot10Src}"
          alt="Journey gallery frame 10"
          data-img-slot10
          data-slot="10"
          loading="eager"
          decoding="async"
          referrerpolicy="no-referrer"
        />
      </div>
    `
    : '';
  return `
    <div class="jny-tile${bgCls}" data-tile="${id}" data-slot="${spec.slot}" style="visibility:hidden">
      <div class="jny-fit" data-fit="${id}">
        <img
          src="${spec.src}"
          alt="${spec.alt}"
          data-img="${id}"
          data-slot="${spec.slot}"
          data-px="${spec.px}"
          data-py="${spec.py}"
          loading="eager"
          decoding="async"
          referrerpolicy="no-referrer"
        />
      </div>
      ${slot10Html}
      ${extraInner}
    </div>
  `;
}

function renderDossierHtml(): string {
  const yearsHtml = JOURNEY_YEARS.map(
    (y) => `
      <article class="jny-dos-card">
        <div class="jny-dos-card-top">
          <span class="jny-dos-year">${y.year}</span>
          <span class="jny-dos-tag">${formatBrandHighlightsHtml(y.heading)}</span>
        </div>
        <h3 class="jny-dos-sub">${formatBrandHighlightsHtml(y.subtitle)}</h3>
        <p class="jny-dos-p">${formatBrandHighlightsHtml(y.summary)}</p>
        <ul class="jny-dos-list">
          ${y.focus.map((item) => `<li>${formatBrandHighlightsHtml(item)}</li>`).join('')}
        </ul>
      </article>
    `
  ).join('');

  const impactHtml = JOURNEY_IMPACT.map(
    (m) => `
      <div class="jny-dos-stat">
        <span class="jny-dos-stat-num">${m.value}</span>
        <span class="jny-dos-stat-lbl">${formatBrandHighlightsHtml(m.label)}</span>
      </div>
    `
  ).join('');

  const communityHtml = JOURNEY_COMMUNITY.map(
    (c) => `
      <article class="jny-dos-card">
        <h3 class="jny-dos-sub">${formatBrandHighlightsHtml(c.title)}</h3>
        ${c.meta.length ? `<div class="jny-dos-meta">${c.meta.map((line) => `<span>${formatBrandHighlightsHtml(line)}</span>`).join('')}</div>` : ''}
        ${c.description ? `<p class="jny-dos-p">${formatBrandHighlightsHtml(c.description)}</p>` : ''}
        ${c.focus ? `<ul class="jny-dos-list">${c.focus.map((f) => `<li>${formatBrandHighlightsHtml(f)}</li>`).join('')}</ul>` : ''}
      </article>
    `
  ).join('');

  const eventsHtml = JOURNEY_EVENTS.map(
    (ev) => `
      <article class="jny-dos-card">
        <div class="jny-dos-card-top">
          <h3 class="jny-dos-sub">${formatBrandHighlightsHtml(ev.title)}</h3>
          <span class="jny-dos-status">${formatBrandHighlightsHtml(ev.status)}</span>
        </div>
        <ul class="jny-dos-list">
          ${ev.details.map((d) => `<li>${formatBrandHighlightsHtml(d)}</li>`).join('')}
        </ul>
      </article>
    `
  ).join('');

  const projectsHtml = JOURNEY_PROJECTS.map(
    (p) => `
      <article class="jny-dos-card">
        <h3 class="jny-dos-sub">${formatBrandHighlightsHtml(p.name)}</h3>
        <p class="jny-dos-p">${formatBrandHighlightsHtml(p.description)}</p>
      </article>
    `
  ).join('');

  const skillsHtml = JOURNEY_SKILLS.map(
    (s) => `
      <div class="jny-dos-skill-row">
        <span class="jny-dos-skill-cat">${formatBrandHighlightsHtml(s.category)}</span>
        <span class="jny-dos-skill-items">${formatBrandHighlightsHtml(s.items)}</span>
      </div>
    `
  ).join('');

  const socialsHtml = JOURNEY_SOCIALS.map(
    (s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer" class="jny-dos-social">${s.label} ↗</a>`
  ).join('');

  return `
    <div id="jny-dossier" class="jny-dossier" role="dialog" aria-modal="true" aria-label="Full Journey Details — Yogesh Sharma" hidden>
      <div class="jny-dossier-backdrop" data-dossier-close></div>
      <div class="jny-dossier-panel" tabindex="-1">
        <header class="jny-dossier-header">
          <div>
            <div class="jny-dos-kicker">${formatBrandHighlightsHtml(JOURNEY_IDENTITY.brand)} · 2023 — 2026</div>
            <h2 class="jny-dos-hero-title">${JOURNEY_IDENTITY.title}</h2>
          </div>
          <button type="button" class="jny-dossier-close" data-dossier-close aria-label="Close Journey Details">
            <span>Close</span>
            <span class="jny-dossier-close-dot" aria-hidden="true">✕</span>
          </button>
        </header>

        <nav class="jny-dossier-tabs" aria-label="Journey Sections">
          <a href="#jny-sec-overview">Overview</a>
          <a href="#jny-sec-years">2023–2026</a>
          <a href="#jny-sec-impact">Impact</a>
          <a href="#jny-sec-community">Leadership</a>
          <a href="#jny-sec-events">Events</a>
          <a href="#jny-sec-projects">Projects</a>
          <a href="#jny-sec-skills">Skills</a>
        </nav>

        <div class="jny-dossier-scroll" id="jny-dossier-scroll">
          <section id="jny-sec-overview" class="jny-dos-sec">
            <p class="jny-dos-lead">${JOURNEY_IDENTITY.period}</p>
            <p class="jny-dos-sublead">${JOURNEY_IDENTITY.subtitle}</p>
            <p class="jny-dos-p">${formatBrandHighlightsHtml(JOURNEY_IDENTITY.intro1)}</p>
            <p class="jny-dos-p">${formatBrandHighlightsHtml(JOURNEY_IDENTITY.intro2)}</p>
            <div class="jny-dos-socials">${socialsHtml}<a href="mailto:${JOURNEY_IDENTITY.email}" class="jny-dos-social">${JOURNEY_IDENTITY.email}</a></div>
          </section>

          <section id="jny-sec-years" class="jny-dos-sec">
            <div class="jny-dos-sec-title">01 / CHRONOLOGICAL JOURNEY (2023 — 2026)</div>
            <div class="jny-dos-grid-2">${yearsHtml}</div>
          </section>

          <section id="jny-sec-impact" class="jny-dos-sec">
            <div class="jny-dos-sec-title">02 / IMPACT DATA</div>
            <div class="jny-dos-stats">${impactHtml}</div>
          </section>

          <section id="jny-sec-community" class="jny-dos-sec">
            <div class="jny-dos-sec-title">03 / COMMUNITY &amp; LEADERSHIP</div>
            <div class="jny-dos-grid-2">${communityHtml}</div>
          </section>

          <section id="jny-sec-events" class="jny-dos-sec">
            <div class="jny-dos-sec-title">04 / HACKATHONS &amp; EVENT MILESTONES</div>
            <div class="jny-dos-grid-2">${eventsHtml}</div>
          </section>

          <section id="jny-sec-projects" class="jny-dos-sec">
            <div class="jny-dos-sec-title">05 / TECHNICAL PROJECTS &amp; ENGINEERING</div>
            <div class="jny-dos-grid-2">${projectsHtml}</div>
          </section>

          <section id="jny-sec-skills" class="jny-dos-sec">
            <div class="jny-dos-sec-title">06 / TECHNICAL SKILLS</div>
            <div class="jny-dos-skills">${skillsHtml}</div>
          </section>

          <section class="jny-dos-sec jny-dos-closing">
            ${JOURNEY_CLOSING.map((line) => `<div class="jny-dos-closing-line">${line}</div>`).join('')}
            <div class="jny-dos-closing-meta">
              <span>${formatBrandHighlightsHtml('ARTISTDEV07 ©')}</span>
              <span>${JOURNEY_IDENTITY.footerLine1}</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  `;
}

export function renderJourneyMarkup(assets: JourneyAssetMap): string {
  const imageSpecs = buildJourneyImageSpecs(assets);

  return `
    <div id="journey-page-root" class="jny-stage" data-state="0">
      <main class="jny-card" aria-label="ARTISTDEV07 — THE JOURNEY SO FAR">
        <!-- Title (inside the exact SONU title band; global header occupies the top nav row) -->
        <div class="jny-title-band">
          <div class="jny-title-left">
            <h1 class="jny-title jny-reveal" tabindex="-1">${JOURNEY_IDENTITY.shortTitle}</h1>
          </div>
        </div>

        <!-- Invisible measured grid rectangle (exact SONU coordinates) -->
        <div class="jny-grid" id="jny-grid" aria-hidden="true"></div>

        <!-- Clip window holding all morphing bento tiles -->
        <div class="jny-clip" id="jny-clip">
          ${renderPhotoTileHtml(imageSpecs, 'A')}
          ${renderPhotoTileHtml(imageSpecs, 'B')}
          ${renderPhotoTileHtml(
            imageSpecs,
            'C',
            `<div class="jny-c-scrim" aria-hidden="true"></div><p class="jny-stmt" id="jny-stmt"></p>`
          )}
          ${renderPhotoTileHtml(imageSpecs, 'D')}
          <div class="jny-tile jny-card-accent" data-tile="card1" style="visibility:hidden">
            <p class="jny-c1-text" id="jny-c1-text"></p>
            <button type="button" class="jny-c1-arrow" id="jny-c1-arrow" aria-label="Explore 2023 to 2026 Timeline">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7 17 17 7M9 7h8v8"/>
              </svg>
            </button>
          </div>
          ${renderPhotoTileHtml(imageSpecs, 'E')}
          <div class="jny-tile jny-card-accent" data-tile="card2" style="visibility:hidden">
            <p class="jny-c2-head" id="jny-c2-head"></p>
            <p class="jny-c2-body" id="jny-c2-body" style="opacity:0">${JOURNEY_TILE_COPY.card2Body}</p>
          </div>
          ${renderPhotoTileHtml(imageSpecs, 'F')}
          <div class="jny-tile jny-card-accent" data-tile="card3" style="visibility:hidden">
            <p class="jny-c3-num" id="jny-c3-num"></p>
            <p class="jny-c3-body" id="jny-c3-body"></p>
          </div>
          ${renderPhotoTileHtml(imageSpecs, 'G')}
          ${renderPhotoTileHtml(imageSpecs, 'wave')}
          ${renderPhotoTileHtml(imageSpecs, 'portrait')}

          <p class="jny-para" id="jny-para"></p>
        </div>

        <!-- Footer band matching exact SONU geometry -->
        <div class="jny-footer">
          <p class="jny-footer-copy jny-reveal">
            <span>${JOURNEY_IDENTITY.footerLine1}</span>
            <span>${JOURNEY_IDENTITY.footerLine2}</span>
          </p>
        </div>
      </main>

      ${renderDossierHtml()}
    </div>
  `;
}

export interface JourneyController {
  destroy: () => void;
  goToState: (target: number) => void;
  getState: () => number;
}

function ensureRedHatMonoFont(): void {
  if (document.getElementById('jny-redhat-mono-link')) return;
  const link = document.createElement('link');
  link.id = 'jny-redhat-mono-link';
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Red+Hat+Mono:wght@300;400;500;600;700&display=swap';
  document.head.appendChild(link);
}

export function mountJourneyPage(options: {
  assets: JourneyAssetMap;
  prefersReducedMotion?: boolean;
  isOverlayOpen?: () => boolean;
}): JourneyController {
  ensureRedHatMonoFont();

  const imageSpecs = buildJourneyImageSpecs(options.assets);
  const root = document.getElementById('journey-page-root') as HTMLElement | null;
  const gridEl = document.getElementById('jny-grid') as HTMLElement | null;
  const clipEl = document.getElementById('jny-clip') as HTMLElement | null;
  if (!root || !gridEl || !clipEl) {
    return { destroy: () => {}, goToState: () => {}, getState: () => 0 };
  }

  const reduced = Boolean(options.prefersReducedMotion);
  const externalOverlayOpen = options.isOverlayOpen ?? (() => false);

  const tileEls = {} as Record<JourneyTileId, HTMLElement>;
  for (const id of JOURNEY_TILE_IDS) {
    const el = root.querySelector(`[data-tile="${id}"]`) as HTMLElement | null;
    if (el) tileEls[id] = el;
  }

  const fitEls: Partial<Record<JourneyImageSpec['id'], HTMLElement>> = {};
  const imgEls: Partial<Record<JourneyImageSpec['id'], HTMLImageElement>> = {};
  const imgDims: Partial<Record<JourneyImageSpec['id'], { W: number; H: number }>> = {};
  const baseScales: Partial<Record<JourneyImageSpec['id'], number>> = {};

  const slot10FitEl = root.querySelector('[data-fit-slot10]') as HTMLElement | null;
  const slot10ImgEl = root.querySelector('[data-img-slot10]') as HTMLImageElement | null;
  let slot10Dims = { W: 736, H: 920 };
  let slot10BaseScale = 1;

  for (const spec of imageSpecs) {
    if (!spec.src) continue;
    const fit = root.querySelector(`[data-fit="${spec.id}"]`) as HTMLElement | null;
    const img = root.querySelector(`[data-img="${spec.id}"]`) as HTMLImageElement | null;
    if (fit && img) {
      fitEls[spec.id] = fit;
      imgEls[spec.id] = img;
      imgDims[spec.id] = { W: spec.defaultW, H: spec.defaultH };
      img.addEventListener('load', () => {
        if (destroyed) return;
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          imgDims[spec.id] = { W: img.naturalWidth, H: img.naturalHeight };
          measureLayout();
          draw(currentTransId, currentFrame);
        }
      });
    }
  }
  if (slot10ImgEl) {
    slot10ImgEl.addEventListener('load', () => {
      if (destroyed) return;
      if (slot10ImgEl.naturalWidth > 0 && slot10ImgEl.naturalHeight > 0) {
        slot10Dims = { W: slot10ImgEl.naturalWidth, H: slot10ImgEl.naturalHeight };
        measureLayout();
        draw(currentTransId, currentFrame);
      }
    });
  }

  const stmtEl = document.getElementById('jny-stmt') as HTMLElement | null;
  const c1El = document.getElementById('jny-c1-text') as HTMLElement | null;
  const c2HeadEl = document.getElementById('jny-c2-head') as HTMLElement | null;
  const c2BodyEl = document.getElementById('jny-c2-body') as HTMLElement | null;
  const c3NumEl = document.getElementById('jny-c3-num') as HTMLElement | null;
  const c3BodyEl = document.getElementById('jny-c3-body') as HTMLElement | null;
  const paraEl = document.getElementById('jny-para') as HTMLElement | null;
  const dossier = document.getElementById('jny-dossier') as HTMLElement | null;
  const dossierPanel = dossier?.querySelector('.jny-dossier-panel') as HTMLElement | null;
  const dossierScroll = document.getElementById('jny-dossier-scroll') as HTMLElement | null;
  const c1Arrow = document.getElementById('jny-c1-arrow') as HTMLButtonElement | null;

  let metrics: GridMetrics = {
    gridX: 60,
    gridY: 24,
    gridW: 1320,
    gridH: 595,
    clipW: 1424,
    clipH: 624,
    phone: false,
  };

  let advEm = 0.6;
  let stateIndex = 0;
  let currentTransId = 0;
  let currentFrame = 0;
  let inputUnlocked = false;
  let isAnimating = false;
  let lastStepStart = 0;
  let queuedTarget: number | null = null;
  let rafId: number | null = null;
  let queueTimerId: number | null = null;
  let startTimerId: number | null = null;
  let unlockTimerId: number | null = null;
  let failsafeTimerId: number | null = null;
  let started = false;
  let destroyed = false;
  let dossierOpen = false;
  let touchStartY: number | null = null;
  let wheelState = createWheelStepState();

  // Text memoization so DOM only updates when char count / caret changes
  const textMemo = new Map<string, string>();
  function renderTyped(el: HTMLElement | null, key: string, text: string, p: number, allowCaret: boolean): void {
    if (!el) return;
    const { visible, showCaret } = calcTypedSlice(text, p);
    const sig = `${visible.length}|${allowCaret && showCaret ? 1 : 0}|${metrics.phone ? 1 : 0}`;
    if (textMemo.get(key) === sig) return;
    textMemo.set(key, sig);
    el.textContent = visible;
    if (allowCaret && showCaret) {
      const caret = document.createElement('span');
      caret.className = 'jny-caret';
      caret.setAttribute('aria-hidden', 'true');
      el.appendChild(caret);
    }
  }

  function measureAdv(): void {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const sample = JOURNEY_TILE_COPY.statementDesktop.replace(/\n/g, '');
    ctx.font = '300 100px "Red Hat Mono", ui-monospace, monospace';
    const w = ctx.measureText(sample).width;
    if (w > 0 && sample.length > 0) {
      advEm = w / sample.length / 100;
    }
  }

  function measureLayout(): void {
    const clipRect = clipEl!.getBoundingClientRect();
    const gridRect = gridEl!.getBoundingClientRect();
    const phone = window.matchMedia('(max-width: 700px) and (orientation: portrait)').matches;

    metrics = {
      gridX: gridRect.left - clipRect.left,
      gridY: gridRect.top - clipRect.top,
      gridW: Math.max(1, gridRect.width),
      gridH: Math.max(1, gridRect.height),
      clipW: Math.max(1, clipRect.width),
      clipH: Math.max(1, clipRect.height),
      phone,
    };

    // Position paragraph inside clip
    if (paraEl) {
      if (phone) {
        paraEl.style.left = `${metrics.gridX + metrics.gridW * 0.015}px`;
        paraEl.style.top = `${metrics.gridY + metrics.gridH * 0.02}px`;
        paraEl.style.width = `${metrics.gridW * 0.56}px`;
      } else {
        paraEl.style.left = `${metrics.gridX}px`;
        paraEl.style.top = `${metrics.gridY + metrics.gridH * 0.068}px`;
        paraEl.style.width = `${metrics.gridW * 0.6}px`;
      }
    }

    // Recompute base GPU fit scale for each image across all states it appears in
    for (const spec of imageSpecs) {
      const fit = fitEls[spec.id];
      const img = imgEls[spec.id];
      const dims = imgDims[spec.id];
      if (!fit || !img || !dims) continue;

      let maxScale = 0;
      const isWaveRotated = spec.id === 'wave' && phone;
      for (let sIdx = 1; sIdx < RAW_STATES.length; sIdx += 1) {
        const r = getStateRect(sIdx, spec.id, metrics);
        if (!r || r.w < 1 || r.h < 0.5) continue;
        const sc = isWaveRotated
          ? Math.max(r.w / dims.H, r.h / dims.W)
          : Math.max(r.w / dims.W, r.h / dims.H);
        if (sc > maxScale) maxScale = sc;
      }
      if (maxScale <= 0) maxScale = 1;
      baseScales[spec.id] = maxScale;

      fit.style.width = `${dims.W * maxScale}px`;
      fit.style.height = `${dims.H * maxScale}px`;
      img.style.width = `${dims.W * maxScale}px`;
      img.style.height = `${dims.H * maxScale}px`;
      img.style.left = '0px';
      img.style.top = '0px';
    }

    // Recompute base GPU fit scale for Image 10 layer inside portrait tile
    if (slot10FitEl && slot10ImgEl) {
      let maxScale10 = 0;
      for (const sIdx of [9, 10]) {
        const r = getStateRect(sIdx, 'portrait', metrics);
        if (!r || r.w < 1 || r.h < 0.5) continue;
        const sc = Math.max(r.w / slot10Dims.W, r.h / slot10Dims.H);
        if (sc > maxScale10) maxScale10 = sc;
      }
      if (maxScale10 <= 0) maxScale10 = 1;
      slot10BaseScale = maxScale10;
      slot10FitEl.style.width = `${slot10Dims.W * maxScale10}px`;
      slot10FitEl.style.height = `${slot10Dims.H * maxScale10}px`;
      slot10ImgEl.style.width = `${slot10Dims.W * maxScale10}px`;
      slot10ImgEl.style.height = `${slot10Dims.H * maxScale10}px`;
      slot10ImgEl.style.left = '0px';
      slot10ImgEl.style.top = '0px';
    }
  }

  function updateStatementTransform(cRect: Rect): void {
    if (!stmtEl) return;
    const text = metrics.phone ? JOURNEY_TILE_COPY.statementPhone : JOURNEY_TILE_COPY.statementDesktop;
    const lines = text.split('\n');
    const longest = lines.reduce((m, l) => Math.max(m, l.length), 1);
    const maxFs = metrics.gridH * (metrics.phone ? 0.068 : 0.095);
    const fitWidth = Math.max(80, cRect.w - metrics.gridW * 0.08);
    const fs = Math.max(12, Math.min(maxFs, fitWidth / (longest * advEm)));
    const lh = fs * 1.08;
    const tx = cRect.w - metrics.gridW * 0.045 - longest * advEm * fs;
    const ty = cRect.h * 0.48 - lh * (lines.length * 0.5);
    stmtEl.style.fontSize = '100px';
    stmtEl.style.lineHeight = '1.08';
    stmtEl.style.transformOrigin = '0 0';
    stmtEl.style.transform = `translate3d(${Math.max(12, tx)}px, ${Math.max(12, ty)}px, 0) scale(${fs / 100})`;
  }

  function updateStatusReadout(activeState: number): void {
    const safeIdx = Math.max(0, Math.min(RAW_STATES.length - 1, activeState));
    root!.dataset.state = String(safeIdx);
  }

  function draw(transId: number, frame: number): void {
    currentTransId = transId;
    currentFrame = frame;
    const evaled = evalTransitionFrame(transId, frame, metrics);

    for (const id of JOURNEY_TILE_IDS) {
      const el = tileEls[id];
      if (!el) continue;
      const r = evaled.rects[id];
      if (
        !r ||
        r.w < 1 ||
        r.h < 0.5 ||
        r.x + r.w <= -1 ||
        r.x >= metrics.clipW + 1 ||
        r.y + r.h <= -1 ||
        r.y >= metrics.clipH + 1
      ) {
        el.style.visibility = 'hidden';
        continue;
      }
      el.style.visibility = 'visible';
      el.style.width = `${r.w}px`;
      el.style.height = `${r.h}px`;
      el.style.transform = `translate3d(${r.x}px, ${r.y}px, 0)`;

      const imgId = id as JourneyImageSpec['id'];
      const fit = fitEls[imgId];
      const dims = imgDims[imgId];
      const base = baseScales[imgId];
      if (fit && dims && base) {
        const spec = getImageSpec(imageSpecs, imgId);
        const crop: ImageCropSpec = {
          x: 0,
          y: 0,
          w: dims.W,
          h: dims.H,
          W: dims.W,
          H: dims.H,
          px: spec.px,
          py: spec.py,
        };
        fit.style.transform = computeGpuFitTransform(r, crop, base, imgId === 'wave' && metrics.phone);
      }

      if (id === 'portrait' && slot10FitEl) {
        const crop10: ImageCropSpec = {
          x: 0,
          y: 0,
          w: slot10Dims.W,
          h: slot10Dims.H,
          W: slot10Dims.W,
          H: slot10Dims.H,
          px: 0.5,
          py: 0.5,
        };
        slot10FitEl.style.transform = computeGpuFitTransform(r, crop10, slot10BaseScale, false);
        const slot10Alpha = transId === 9 ? clamp01(frame / JOURNEY_TRANSITIONS[9].durationFrames) : 0;
        slot10FitEl.style.opacity = String(slot10Alpha);
      }

      if (id === 'C') {
        updateStatementTransform(r);
      }
    }

    // Typing / opacity cues
    const tp = evaled.textProgress;
    renderTyped(c1El, 'card1', JOURNEY_TILE_COPY.card1, tp.card1.p, tp.card1.typing);
    renderTyped(
      stmtEl,
      'statement',
      metrics.phone ? JOURNEY_TILE_COPY.statementPhone : JOURNEY_TILE_COPY.statementDesktop,
      tp.statement.p,
      tp.statement.typing
    );
    renderTyped(c2HeadEl, 'card2Head', JOURNEY_TILE_COPY.card2Head, tp.card2Head.p, tp.card2Head.typing);
    if (c2BodyEl) {
      c2BodyEl.style.opacity = String(tp.card2Body.p);
    }
    renderTyped(c3NumEl, 'card3Num', JOURNEY_TILE_COPY.card3Num, tp.card3Num.p, tp.card3Num.typing);
    renderTyped(c3BodyEl, 'card3Body', JOURNEY_TILE_COPY.card3Body, tp.card3Body.p, tp.card3Body.typing);
    if (paraEl) {
      paraEl.style.visibility = evaled.paragraphVisible ? 'visible' : 'hidden';
    }
    renderTyped(paraEl, 'paragraph', JOURNEY_TILE_COPY.paragraph, tp.paragraph.p, tp.paragraph.typing);
  }

  function flushQueue(): void {
    if (destroyed || isAnimating || !inputUnlocked) return;
    if (queuedTarget === null) return;
    const target = queuedTarget;
    queuedTarget = null;
    if (target === stateIndex) return;
    startStep(target);
  }

  function startStep(targetState: number): void {
    if (destroyed) return;
    const clampedTarget = Math.max(1, Math.min(10, targetState));
    if (clampedTarget === stateIndex) return;

    const dir: 1 | -1 = clampedTarget > stateIndex ? 1 : -1;
    const nextState = stateIndex + dir;
    // Forward from k-1 to k uses T(k-1); backward from k to k-1 uses T(k-1) reversed
    const transId = dir > 0 ? nextState - 1 : stateIndex - 1;
    const def = JOURNEY_TRANSITIONS[transId];
    if (!def) return;

    isAnimating = true;
    lastStepStart = performance.now();
    updateStatusReadout(nextState);

    if (reduced) {
      const endFrame = dir > 0 ? def.durationFrames : 0;
      draw(transId, endFrame);
      stateIndex = nextState;
      isAnimating = false;
      updateStatusReadout(stateIndex);
      flushQueue();
      return;
    }

    const durationMs = (def.durationFrames / FPS) * 1000;
    const t0 = performance.now();

    const tick = (now: number) => {
      if (destroyed) return;
      const p = clamp01((now - t0) / durationMs);
      const f = (dir > 0 ? p : 1 - p) * def.durationFrames;
      draw(transId, f);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
        stateIndex = nextState;
        isAnimating = false;
        updateStatusReadout(stateIndex);
        const remaining = Math.max(0, STEP_SPACING_MS - (performance.now() - lastStepStart));
        if (queuedTarget !== null) {
          queueTimerId = window.setTimeout(() => {
            queueTimerId = null;
            flushQueue();
          }, remaining);
        }
      }
    };

    rafId = requestAnimationFrame(tick);
  }

  function requestStep(dir: -1 | 1): void {
    if (destroyed || dossierOpen || externalOverlayOpen()) return;
    if (!inputUnlocked) return;
    const base = queuedTarget !== null ? queuedTarget : stateIndex;
    const target = Math.max(1, Math.min(10, base + dir));
    if (target === stateIndex && !isAnimating) return;

    const elapsed = performance.now() - lastStepStart;
    if (isAnimating || elapsed < STEP_SPACING_MS) {
      queuedTarget = target;
      if (!isAnimating && queueTimerId === null) {
        queueTimerId = window.setTimeout(() => {
          queueTimerId = null;
          flushQueue();
        }, Math.max(0, STEP_SPACING_MS - elapsed));
      }
      return;
    }
    startStep(target);
  }

  function openDossier(anchorId?: string): void {
    if (!dossier || dossierOpen) return;
    dossierOpen = true;
    dossier.hidden = false;
    requestAnimationFrame(() => {
      dossier.classList.add('is-open');
      if (anchorId && dossierScroll) {
        const target = dossier.querySelector(anchorId) as HTMLElement | null;
        if (target) {
          target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        }
      }
      dossierPanel?.focus({ preventScroll: true });
    });
  }

  function closeDossier(): void {
    if (!dossier || !dossierOpen) return;
    dossierOpen = false;
    dossier.classList.remove('is-open');
    window.setTimeout(() => {
      if (!dossierOpen && dossier) {
        dossier.hidden = true;
      }
    }, reduced ? 0 : 280);
  }

  const onCard1ArrowClick = () => openDossier('#jny-sec-years');
  const onDossierClick = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (target.closest('[data-dossier-close]')) {
      closeDossier();
      return;
    }
    const anchor = target.closest('.jny-dossier-tabs a') as HTMLAnchorElement | null;
    if (anchor) {
      e.preventDefault();
      const id = anchor.getAttribute('href');
      if (id && dossier) {
        const sec = dossier.querySelector(id) as HTMLElement | null;
        sec?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      }
    }
  };

  const onWheel = (e: WheelEvent) => {
    if (dossierOpen || externalOverlayOpen()) return;
    e.preventDefault();
    const res = processWheelEvent(wheelState, e.deltaY, e.deltaMode, window.innerHeight, performance.now());
    wheelState = res.state;
    if (res.stepDir !== 0) {
      requestStep(res.stepDir);
    }
  };

  const onTouchStart = (e: TouchEvent) => {
    if (dossierOpen || externalOverlayOpen()) return;
    touchStartY = e.touches[0]?.clientY ?? null;
  };

  const onTouchMove = (e: TouchEvent) => {
    if (dossierOpen || externalOverlayOpen()) return;
    if (touchStartY === null) return;
    const curY = e.touches[0]?.clientY;
    if (curY === undefined) return;
    const delta = touchStartY - curY;
    if (Math.abs(delta) > 40) {
      e.preventDefault();
      requestStep(delta > 0 ? 1 : -1);
      touchStartY = null;
    }
  };

  const onTouchEnd = () => {
    touchStartY = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && dossierOpen) {
      e.preventDefault();
      closeDossier();
      return;
    }
    if (dossierOpen || externalOverlayOpen()) return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && tag !== 'BUTTON' && tag !== 'A')) {
      e.preventDefault();
      requestStep(1);
    } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
      e.preventDefault();
      requestStep(-1);
    }
  };

  const onResize = () => {
    if (destroyed) return;
    measureLayout();
    draw(currentTransId, currentFrame);
  };

  c1Arrow?.addEventListener('click', onCard1ArrowClick);
  dossier?.addEventListener('click', onDossierClick);
  window.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: false });
  window.addEventListener('touchend', onTouchEnd, { passive: true });
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onResize);

  // Initial measure and draw empty grid (T1 at frame 0 = S1 empty drop? Spec: T1 at frame 0 or T0 at frame 0)
  measureLayout();
  draw(0, 0);
  updateStatusReadout(0);

  function startSequence(): void {
    if (started || destroyed) return;
    started = true;
    measureAdv();
    measureLayout();
    root!.classList.add('ready');

    const reveals = Array.from(root!.querySelectorAll('.jny-reveal')) as HTMLElement[];
    if (reduced) {
      reveals.forEach((el) => {
        el.style.opacity = '1';
        el.style.transform = 'none';
      });
      draw(0, JOURNEY_TRANSITIONS[0].durationFrames);
      stateIndex = 1;
      inputUnlocked = true;
      updateStatusReadout(1);
      return;
    }

    reveals.forEach((el, idx) => {
      if (typeof el.animate === 'function') {
        el.animate(
          [
            { opacity: 0, transform: 'translateY(14px)' },
            { opacity: 1, transform: 'none' },
          ],
          {
            duration: 900,
            delay: 60 * idx,
            easing: 'cubic-bezier(.22,1,.36,1)',
            fill: 'backwards',
          }
        );
      }
      el.style.opacity = '1';
    });

    // 660 ms empty-card hold (frames 0-19 at 30fps), then play T0 forward
    startTimerId = window.setTimeout(() => {
      if (destroyed) return;
      const def = JOURNEY_TRANSITIONS[0];
      const durationMs = (def.durationFrames / FPS) * 1000;
      const t0 = performance.now();
      isAnimating = true;
      const tick = (now: number) => {
        if (destroyed) return;
        const p = clamp01((now - t0) / durationMs);
        draw(0, p * def.durationFrames);
        if (p < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          rafId = null;
          isAnimating = false;
          stateIndex = 1;
          updateStatusReadout(1);
          unlockTimerId = window.setTimeout(() => {
            if (destroyed) return;
            inputUnlocked = true;
            flushQueue();
          }, 200);
        }
      };
      rafId = requestAnimationFrame(tick);
    }, 660);
  }

  // Wait for fonts + decode of every tile image with 2.5s failsafe
  const decodePromises: Promise<unknown>[] = [];
  if (document.fonts?.ready) {
    decodePromises.push(document.fonts.ready.catch(() => {}));
  }
  for (const spec of imageSpecs) {
    if (!spec.src) continue;
    const img = imgEls[spec.id];
    if (!img) continue;
    decodePromises.push(
      img
        .decode()
        .then(() => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            imgDims[spec.id] = { W: img.naturalWidth, H: img.naturalHeight };
          }
        })
        .catch(() => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            imgDims[spec.id] = { W: img.naturalWidth, H: img.naturalHeight };
          }
        })
    );
  }
  if (slot10ImgEl) {
    decodePromises.push(
      slot10ImgEl
        .decode()
        .then(() => {
          if (slot10ImgEl.naturalWidth > 0 && slot10ImgEl.naturalHeight > 0) {
            slot10Dims = { W: slot10ImgEl.naturalWidth, H: slot10ImgEl.naturalHeight };
          }
        })
        .catch(() => {
          if (slot10ImgEl.naturalWidth > 0 && slot10ImgEl.naturalHeight > 0) {
            slot10Dims = { W: slot10ImgEl.naturalWidth, H: slot10ImgEl.naturalHeight };
          }
        })
    );
  }

  failsafeTimerId = window.setTimeout(() => {
    startSequence();
  }, 2500);

  Promise.all(decodePromises).then(() => {
    if (failsafeTimerId !== null) {
      clearTimeout(failsafeTimerId);
      failsafeTimerId = null;
    }
    startSequence();
  });

  return {
    getState: () => stateIndex,
    goToState: (target: number) => {
      if (destroyed) return;
      inputUnlocked = true;
      const clamped = Math.max(1, Math.min(10, Math.round(target)));
      if (clamped === stateIndex) return;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      isAnimating = false;
      if (clamped === 1) {
        draw(0, JOURNEY_TRANSITIONS[0].durationFrames);
      } else {
        const transId = clamped - 1;
        draw(transId, JOURNEY_TRANSITIONS[transId].durationFrames);
      }
      stateIndex = clamped;
      updateStatusReadout(stateIndex);
    },
    destroy: () => {
      destroyed = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (queueTimerId !== null) clearTimeout(queueTimerId);
      if (startTimerId !== null) clearTimeout(startTimerId);
      if (unlockTimerId !== null) clearTimeout(unlockTimerId);
      if (failsafeTimerId !== null) clearTimeout(failsafeTimerId);
      c1Arrow?.removeEventListener('click', onCard1ArrowClick);
      dossier?.removeEventListener('click', onDossierClick);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    },
  };
}
