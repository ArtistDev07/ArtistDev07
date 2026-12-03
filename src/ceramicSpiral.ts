import { clamp } from './math';

export const CERAMIC_SPIRAL_IMAGES = [
  'https://i.pinimg.com/736x/81/62/62/8162628b0e87087cb852b2111ab74485.jpg',
  'https://i.pinimg.com/1200x/c7/0c/a4/c70ca4fca165e187c4b5d969e9680c09.jpg',
  'https://i.pinimg.com/736x/43/b9/e1/43b9e1d1ba15ea7152030daee591a6df.jpg',
  'https://i.pinimg.com/736x/30/a7/c5/30a7c5fc35f82c39a5e411baaf008d6c.jpg',
  'https://i.pinimg.com/736x/6f/a9/ba/6fa9ba39ade38394d15e410fca1b819a.jpg',
  'https://i.pinimg.com/1200x/49/af/c4/49afc4697311cfe9606ae3111237812a.jpg',
  'https://i.pinimg.com/1200x/fa/a1/1d/faa11d4495347cbd6d90bbd17d6ef7c5.jpg',
  'https://i.pinimg.com/736x/9d/b4/f2/9db4f28fd12f642f2cd29659c26165cd.jpg',
  'https://i.pinimg.com/736x/9d/53/01/9d5301f3444b0ca8a487991aae7427cb.jpg',
  'https://i.pinimg.com/736x/28/7e/09/287e09b432babde16a0af99a8c10929c.jpg',
  'https://i.pinimg.com/1200x/78/e9/f3/78e9f37fb0e6d9f6d0c2c956a55b07d1.jpg',
  'https://i.pinimg.com/736x/28/08/bd/2808bdb251440239b698249a9fbb4184.jpg',
  'https://i.pinimg.com/1200x/42/33/d3/4233d3b342ee6095ce075cd1b29d5ad4.jpg',
  'https://i.pinimg.com/736x/a5/11/de/a511de5be303e807c622d212db24f900.jpg',
  'https://i.pinimg.com/736x/ae/1e/01/ae1e015df42742dbf01bcfc5bfb95d73.jpg',
  'https://i.pinimg.com/736x/ff/d4/b7/ffd4b7cee3aa1ff8629572ba0216b861.jpg',
  'https://i.pinimg.com/1200x/28/a0/3c/28a03c1899d866a7f81a0651a3cbae35.jpg',
  'https://i.pinimg.com/1200x/11/f3/31/11f331c8fa18c7914d761f37cb6614d0.jpg',
  'https://i.pinimg.com/736x/a2/c0/d2/a2c0d2512e83f247a4c9f339178b7bfd.jpg',
  'https://i.pinimg.com/736x/55/09/8d/55098d914eded45e6c9e5b46490ee859.jpg',
  'https://i.pinimg.com/1200x/45/0c/08/450c08fa895c7083d8d00227212d6a8a.jpg',
  'https://i.pinimg.com/736x/50/b2/ae/50b2ae20f52658a9ba497982461701ff.jpg',
  'https://i.pinimg.com/1200x/68/5a/4c/685a4c3f05a4ac047656d30beddfe294.jpg',
  'https://i.pinimg.com/736x/01/9e/e8/019ee86f2fcbead3ea8532aebf5536e7.jpg',
  'https://i.pinimg.com/736x/6c/02/c4/6c02c42fe0330d2396e3a534d2b32d65.jpg',
] as const;

export const CERAMIC_TILE_COUNT = 34;
export const CERAMIC_SPIRAL_LOOPS = 3;
export const CERAMIC_DRIFT_SPEED_PER_SEC = 0.01; // ~1% of the spiral path per second
export const CERAMIC_REVEAL_DURATION_MS = 2000;

export interface CeramicSpiralStageMetrics {
  centerX: number;
  centerY: number;
  innerRadius: number;
  outerRadius: number;
  tileBaseSize: number;
}

export interface CeramicTileTransform {
  pathS: number;
  x: number;
  y: number;
  rotationDeg: number;
  scale: number;
  opacity: number;
  zIndex: number;
}

export const getCeramicTileImageIndex = (tileIndex: number): number => {
  const len = CERAMIC_SPIRAL_IMAGES.length;
  return ((Math.floor(tileIndex) % len) + len) % len;
};

export const getCeramicTileImageUrl = (tileIndex: number): string => {
  return CERAMIC_SPIRAL_IMAGES[getCeramicTileImageIndex(tileIndex)];
};

export const computeCeramicSpiralStageMetrics = (
  viewportWidth: number,
  viewportHeight: number
): CeramicSpiralStageMetrics => {
  const w = Math.max(320, viewportWidth || 1440);
  const h = Math.max(320, viewportHeight || 900);
  const isPortrait = w < h;
  const minDim = Math.min(w, h);

  // Center horizontally and slightly above the vertical midpoint so the outermost
  // loop extends subtly past the top edge while remaining circular.
  const centerX = w * 0.5;
  const centerY = isPortrait ? h * 0.44 : h * 0.44;
  const outerRadius = isPortrait ? w * 0.53 : minDim * 0.50;
  const innerRadius = outerRadius * 0.14;

  // Keep tiles perfectly square and proportionally scaled across viewports.
  const tileRatio = w < 768 ? 0.21 : 0.205;
  const tileBaseSize = clamp(outerRadius * tileRatio, 36, 108);

  return {
    centerX,
    centerY,
    innerRadius,
    outerRadius,
    tileBaseSize,
  };
};

// Precompute normalized arc-length lookup table for a 3-loop Archimedean spiral
// normalized to rRatio in [innerRatio, 1].
const ARC_SAMPLES = 360;
const INNER_RATIO = 0.14;
const MAX_THETA = CERAMIC_SPIRAL_LOOPS * Math.PI * 2;

const arcCumLengths: number[] = (() => {
  const lengths = new Array<number>(ARC_SAMPLES + 1);
  lengths[0] = 0;
  const b = (1 - INNER_RATIO) / MAX_THETA;
  let prevX = INNER_RATIO;
  let prevY = 0;
  let total = 0;
  for (let i = 1; i <= ARC_SAMPLES; i += 1) {
    const theta = (i / ARC_SAMPLES) * MAX_THETA;
    const r = INNER_RATIO + b * theta;
    const x = r * Math.cos(theta);
    const y = r * Math.sin(theta);
    total += Math.hypot(x - prevX, y - prevY);
    lengths[i] = total;
    prevX = x;
    prevY = y;
  }
  if (total > 0) {
    for (let i = 0; i <= ARC_SAMPLES; i += 1) {
      lengths[i] /= total;
    }
  }
  return lengths;
})();

export const mapArcLengthToTheta = (s: number): number => {
  const clamped = clamp(s, 0, 1);
  if (clamped <= 0) return 0;
  if (clamped >= 1) return MAX_THETA;

  let lo = 0;
  let hi = ARC_SAMPLES;
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1;
    if (arcCumLengths[mid] <= clamped) {
      lo = mid;
    } else {
      hi = mid;
    }
  }

  const l0 = arcCumLengths[lo];
  const l1 = arcCumLengths[hi];
  const span = l1 - l0;
  const frac = span > 1e-9 ? (clamped - l0) / span : 0;
  return ((lo + frac) / ARC_SAMPLES) * MAX_THETA;
};

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const positiveMod = (value: number, mod = 1): number => {
  return ((value % mod) + mod) % mod;
};

export const calcCeramicRevealState = (
  baseS: number,
  elapsedMs: number,
  reducedMotion: boolean
): { opacity: number; scaleMul: number; radialOffsetRatio: number } => {
  if (reducedMotion || elapsedMs >= CERAMIC_REVEAL_DURATION_MS) {
    return { opacity: 1, scaleMul: 1, radialOffsetRatio: 0 };
  }
  if (elapsedMs <= 0) {
    return { opacity: 0, scaleMul: 0.85, radialOffsetRatio: 0.06 };
  }

  // Reveal progressively from outer edge (s = 1) towards center (s = 0) within ~2s
  const outerToCenterOrder = 1 - clamp(baseS, 0, 1);
  const staggerWindowMs = CERAMIC_REVEAL_DURATION_MS * 0.56;
  const tileFadeMs = CERAMIC_REVEAL_DURATION_MS * 0.44;
  const delayMs = outerToCenterOrder * staggerWindowMs;

  const rawT = clamp((elapsedMs - delayMs) / tileFadeMs, 0, 1);
  const eased = 1 - Math.pow(1 - rawT, 3);

  return {
    opacity: eased,
    scaleMul: 0.85 + 0.15 * eased,
    radialOffsetRatio: (1 - eased) * 0.06,
  };
};

export const calcCeramicTileTransform = (
  tileIndex: number,
  totalTiles: number,
  driftPathOffset: number,
  scrollProgress: number,
  metrics: CeramicSpiralStageMetrics,
  revealElapsedMs: number,
  reducedMotion: boolean
): CeramicTileTransform => {
  const count = Math.max(1, totalTiles);
  const baseS = tileIndex / count;
  const scrollPathShift = reducedMotion ? 0 : clamp(scrollProgress, 0, 1) * 0.34;
  const driftShift = reducedMotion ? 0 : driftPathOffset;
  const pathS = positiveMod(baseS + driftShift + scrollPathShift, 1);

  const theta = mapArcLengthToTheta(pathS);
  const b = (metrics.outerRadius - metrics.innerRadius) / MAX_THETA;
  const baseR = metrics.innerRadius + b * theta;

  const reveal = calcCeramicRevealState(baseS, revealElapsedMs, reducedMotion);
  const r = baseR + reveal.radialOffsetRatio * metrics.outerRadius;

  // Offset theta by -PI/2 so theta = 0 begins at 12 o'clock (top)
  const angle = theta - Math.PI * 0.5;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);

  const x = metrics.centerX + r * cosA;
  const y = metrics.centerY + r * sinA;

  // Tangent direction along the Archimedean spiral curve
  const dx = b * cosA - r * sinA;
  const dy = b * sinA + r * cosA;
  const rotationDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

  // Subtle natural depth scaling from inner loop to outer loop
  const depthScale = 0.64 + 0.36 * pathS;
  const scale = depthScale * reveal.scaleMul;

  // Smooth wrap fade at the exact [0, 0.045] and [0.955, 1] boundaries prevents sudden jumps
  const wrapFade = reducedMotion
    ? 1
    : smoothstep(0, 0.045, pathS) * (1 - smoothstep(0.955, 1, pathS));

  const opacity = clamp(wrapFade * reveal.opacity, 0, 1);
  const zIndex = 10 + Math.round(pathS * 40);

  return {
    pathS,
    x,
    y,
    rotationDeg,
    scale,
    opacity,
    zIndex,
  };
};
