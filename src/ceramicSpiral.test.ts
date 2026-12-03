import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CERAMIC_REVEAL_DURATION_MS,
  CERAMIC_SPIRAL_IMAGES,
  CERAMIC_SPIRAL_LOOPS,
  CERAMIC_TILE_COUNT,
  calcCeramicRevealState,
  calcCeramicTileTransform,
  computeCeramicSpiralStageMetrics,
  getCeramicTileImageIndex,
  getCeramicTileImageUrl,
  mapArcLengthToTheta,
  positiveMod,
} from './ceramicSpiral';

const EXPECTED_25_EVEN_URLS = [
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
];

test('spiral image pool contains exact 25 even-numbered URLs and distributes cyclically across 34 tiles', () => {
  assert.equal(CERAMIC_TILE_COUNT, 34);
  assert.equal(CERAMIC_SPIRAL_IMAGES.length, 25);
  assert.deepEqual([...CERAMIC_SPIRAL_IMAGES], EXPECTED_25_EVEN_URLS);

  const assigned = Array.from({ length: CERAMIC_TILE_COUNT }, (_, i) => getCeramicTileImageUrl(i));
  assert.equal(assigned.length, 34);
  assert.equal(new Set(assigned).size, 25);
  assert.equal(getCeramicTileImageIndex(0), 0);
  assert.equal(getCeramicTileImageIndex(24), 24);
  assert.equal(getCeramicTileImageIndex(25), 0);
  assert.equal(getCeramicTileImageIndex(33), 8);
  assert.equal(assigned[0], EXPECTED_25_EVEN_URLS[0]);
  assert.equal(assigned[25], EXPECTED_25_EVEN_URLS[0]);
  assert.equal(assigned[33], EXPECTED_25_EVEN_URLS[8]);
  assert.ok(assigned.every((u) => !u.includes('cloudfront.net') && !u.includes('higgs.ai')));
});

test('arc-length mapping spans 3 full loops monotonically', () => {
  const maxTheta = CERAMIC_SPIRAL_LOOPS * Math.PI * 2;
  assert.equal(mapArcLengthToTheta(0), 0);
  assert.ok(Math.abs(mapArcLengthToTheta(1) - maxTheta) < 1e-9);

  let prev = -1;
  for (let i = 0; i <= 20; i += 1) {
    const theta = mapArcLengthToTheta(i / 20);
    assert.ok(theta > prev);
    prev = theta;
  }
});

test('stage metrics center horizontally, stay above vertical midpoint, and scale tiles proportionally', () => {
  const desktop = computeCeramicSpiralStageMetrics(1440, 900);
  assert.equal(desktop.centerX, 720);
  assert.ok(desktop.centerY < 450);
  assert.ok(desktop.centerY - desktop.outerRadius < 0);

  const mobile = computeCeramicSpiralStageMetrics(390, 844);
  assert.equal(mobile.centerX, 195);
  assert.ok(mobile.centerY < 422);
  assert.ok(mobile.outerRadius > mobile.centerX);
  assert.ok(mobile.tileBaseSize < desktop.tileBaseSize);
});

test('opening reveal progresses from outer edge toward center and completes in ~2s', () => {
  const outerEarly = calcCeramicRevealState(0.98, 250, false);
  const innerEarly = calcCeramicRevealState(0.05, 250, false);
  assert.ok(outerEarly.opacity > innerEarly.opacity);
  assert.ok(outerEarly.scaleMul >= 0.85 && outerEarly.scaleMul <= 1);
  assert.ok(innerEarly.radialOffsetRatio > outerEarly.radialOffsetRatio);

  const innerDone = calcCeramicRevealState(0, CERAMIC_REVEAL_DURATION_MS, false);
  assert.equal(innerDone.opacity, 1);
  assert.equal(innerDone.scaleMul, 1);
  assert.equal(innerDone.radialOffsetRatio, 0);

  const reduced = calcCeramicRevealState(0.05, 0, true);
  assert.equal(reduced.opacity, 1);
  assert.equal(reduced.scaleMul, 1);
  assert.equal(reduced.radialOffsetRatio, 0);
});

test('tile transform moves forward on scroll down, backward on scroll up, and stays static under reduced motion', () => {
  const metrics = computeCeramicSpiralStageMetrics(1440, 900);
  const tDown0 = calcCeramicTileTransform(10, 34, 0, 0.1, metrics, 2500, false);
  const tDown1 = calcCeramicTileTransform(10, 34, 0, 0.5, metrics, 2500, false);
  assert.ok(tDown1.pathS > tDown0.pathS);
  assert.ok(tDown1.zIndex >= tDown0.zIndex);

  const tUp = calcCeramicTileTransform(10, 34, 0, 0.02, metrics, 2500, false);
  assert.ok(tUp.pathS < tDown0.pathS);

  const rm0 = calcCeramicTileTransform(10, 34, 0.42, 0.75, metrics, 0, true);
  const rm1 = calcCeramicTileTransform(10, 34, 0.88, 0.15, metrics, 0, true);
  assert.equal(rm0.x, rm1.x);
  assert.equal(rm0.y, rm1.y);
  assert.equal(rm0.opacity, 1);

  assert.ok(Math.abs(positiveMod(-0.1, 1) - 0.9) < 1e-9);
});
