import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DESKTOP_GRID,
  EASINGS,
  JOURNEY_CLOSING,
  JOURNEY_COMMUNITY,
  JOURNEY_EVENTS,
  JOURNEY_GALLERY_SEQUENCE,
  JOURNEY_IDENTITY,
  JOURNEY_IMPACT,
  JOURNEY_PROJECTS,
  JOURNEY_SKILLS,
  JOURNEY_SOCIALS,
  JOURNEY_TILE_COPY,
  JOURNEY_TRANSITIONS,
  JOURNEY_YEARS,
  RAW_STATES,
  TIE_GAP_PX,
  calcTypedSlice,
  computeGpuFitTransform,
  createWheelStepState,
  evalTransitionFrame,
  getStateRect,
  processWheelEvent,
  type GridMetrics,
} from './journey';
import { formatBrandHighlightsHtml } from './brand';

const DESKTOP_METRICS: GridMetrics = {
  gridX: 60,
  gridY: 24,
  gridW: DESKTOP_GRID.w,
  gridH: DESKTOP_GRID.h,
  clipW: 1424,
  clipH: 624,
  phone: false,
};

const PHONE_METRICS: GridMetrics = {
  gridX: 16,
  gridY: 10,
  gridW: 358,
  gridH: 554,
  clipW: 390,
  clipH: 574,
  phone: true,
};

test('cubic-bezier easings satisfy endpoints and monotonic progression', () => {
  for (const [name, fn] of Object.entries(EASINGS)) {
    assert.equal(fn(0), 0, `${name}(0) must be 0`);
    assert.equal(fn(1), 1, `${name}(1) must be 1`);
    let prev = 0;
    for (let i = 1; i <= 20; i += 1) {
      const val = fn(i / 20);
      assert.ok(val >= prev - 1e-6, `${name} must be non-decreasing at ${i / 20}`);
      prev = val;
    }
  }
  assert.ok(Math.abs(EASINGS.lin(0.5) - 0.5) < 1e-6);
  assert.ok(Math.abs(EASINGS.io(0.5) - 0.5) < 0.02);
});

test('all 10 morphing states preserve exact desktop coordinates and phone transposition', () => {
  assert.equal(RAW_STATES.length, 11); // S0..S10
  assert.deepEqual(RAW_STATES[0], {});
  assert.equal(Object.keys(RAW_STATES[1]).length, 3); // A, B, C
  assert.equal(Object.keys(RAW_STATES[2]).length, 5); // A, card1, B, D, C
  assert.equal(Object.keys(RAW_STATES[10]).length, 2); // wave (h=0), portrait
  assert.equal(RAW_STATES[10].wave?.h, 0);

  // Desktop S1 A exact dimensions
  const s1A = getStateRect(1, 'A', DESKTOP_METRICS)!;
  assert.equal(Math.round(s1A.w), 386);
  assert.equal(Math.round(s1A.h), 595);

  // Phone portrait swaps x<->y and w<->h
  const pS1A = getStateRect(1, 'A', PHONE_METRICS)!;
  assert.ok(Math.abs(pS1A.w - PHONE_METRICS.gridW) < 0.01);
  assert.ok(Math.abs(pS1A.h - (386 / 1320) * PHONE_METRICS.gridH) < 0.01);
});

test('all 10 transitions evaluate cleanly with exact ties, push, grow, and typing cues', () => {
  assert.equal(JOURNEY_TRANSITIONS.length, 10);

  // T0: drops A, B, C from top
  const t0Start = evalTransitionFrame(0, 0, DESKTOP_METRICS);
  assert.ok(t0Start.rects.A!.y < 0);
  const t0End = evalTransitionFrame(0, 28, DESKTOP_METRICS);
  assert.equal(Math.round(t0End.rects.A!.y), DESKTOP_METRICS.gridY);
  assert.equal(Math.round(t0End.rects.C!.x), 1026 - 60);

  // T1: card1 rides on A bottom with 21px gap and types f14-32
  const t1Mid = evalTransitionFrame(1, 20, DESKTOP_METRICS);
  const gap1 = t1Mid.rects.card1!.y - (t1Mid.rects.A!.y + t1Mid.rects.A!.h);
  assert.ok(Math.abs(gap1 - TIE_GAP_PX) < 0.01);
  assert.equal(t1Mid.textProgress.card1.typing, true);

  // T2: grow tie keeps D right edge locked and gap to B == 21px
  const t2Mid = evalTransitionFrame(2, 18, DESKTOP_METRICS);
  const gapD = t2Mid.rects.D!.x - (t2Mid.rects.B!.x + t2Mid.rects.B!.w);
  assert.ok(Math.abs(gapD - TIE_GAP_PX) < 0.01);
  assert.equal(t2Mid.rects.B!.x + t2Mid.rects.B!.w + TIE_GAP_PX, t2Mid.rects.C!.x);

  // T3: statement types f4-26
  const t3Mid = evalTransitionFrame(3, 15, DESKTOP_METRICS);
  assert.equal(t3Mid.textProgress.statement.typing, true);

  // T4: push C left while E enters right
  const t4Mid = evalTransitionFrame(4, 20, DESKTOP_METRICS);
  assert.ok(t4Mid.rects.C!.x < DESKTOP_METRICS.gridX);
  assert.ok(t4Mid.rects.E!.x > t4Mid.rects.C!.x + t4Mid.rects.C!.w);

  // T5: card2 body fades f31-34
  const t5End = evalTransitionFrame(5, 34, DESKTOP_METRICS);
  assert.equal(t5End.textProgress.card2Body.p, 1);

  // T6: card3 types 1,200+
  const t6Mid = evalTransitionFrame(6, 17, DESKTOP_METRICS);
  assert.equal(t6Mid.textProgress.card3Num.typing, true);
  assert.equal(t6Mid.textProgress.card3Body.p, 0);

  // T8: paragraph becomes visible and types f25-55
  const t8Mid = evalTransitionFrame(8, 40, DESKTOP_METRICS);
  assert.equal(t8Mid.paragraphVisible, true);
  assert.equal(t8Mid.textProgress.paragraph.typing, true);

  // T9: wave collapses to h=0
  const t9End = evalTransitionFrame(9, 18, DESKTOP_METRICS);
  assert.equal(t9End.rects.wave!.h, 0);
});

test('calcTypedSlice and GPU fit transform produce valid outputs', () => {
  assert.deepEqual(calcTypedSlice('Hello', 0), { visible: '', showCaret: false });
  assert.deepEqual(calcTypedSlice('Hello', 0.4), { visible: 'He', showCaret: true });
  assert.deepEqual(calcTypedSlice('Hello', 1), { visible: 'Hello', showCaret: false });

  const deskT = computeGpuFitTransform(
    { x: 0, y: 0, w: 600, h: 300 },
    { x: 0, y: 0, w: 1200, h: 600, W: 1200, H: 600, px: 0.5, py: 0.5 },
    1,
    false
  );
  assert.ok(deskT.includes('translate3d(') && deskT.includes('scale('));

  const rotT = computeGpuFitTransform(
    { x: 0, y: 0, w: 200, h: 600 },
    { x: 0, y: 0, w: 1200, h: 600, W: 1200, H: 600, px: 0.5, py: 0.5 },
    1,
    true
  );
  assert.ok(rotT.includes('rotate(90deg)'));
});

test('wheel impulse & sustained gesture machine fires expected step counts', () => {
  // Single notch = 1 step
  let ws = createWheelStepState();
  let res = processWheelEvent(ws, 100, 0, 900, 0);
  assert.equal(res.stepDir, 1);

  // Sustained wheel at 100 every 70ms for 4.5s = 5 steps
  ws = createWheelStepState();
  let steps = 0;
  for (let t = 0; t <= 4500; t += 70) {
    res = processWheelEvent(ws, 100, 0, 900, t);
    ws = res.state;
    if (res.stepDir === 1) steps += 1;
  }
  assert.equal(steps, 5);

  // Decaying trackpad flick = 1 step
  ws = createWheelStepState();
  steps = 0;
  const decay = [120, 95, 70, 50, 32, 18, 8];
  decay.forEach((d, idx) => {
    res = processWheelEvent(ws, d, 0, 900, idx * 25);
    ws = res.state;
    if (res.stepDir !== 0) steps += 1;
  });
  assert.equal(steps, 1);
});

test('verified Yogesh Sharma / ARTISTDEV07 content and zero fictional SONU strings', () => {
  const blob = JSON.stringify({
    JOURNEY_IDENTITY,
    JOURNEY_TILE_COPY,
    JOURNEY_YEARS,
    JOURNEY_IMPACT,
    JOURNEY_COMMUNITY,
    JOURNEY_EVENTS,
    JOURNEY_PROJECTS,
    JOURNEY_SKILLS,
    JOURNEY_CLOSING,
    JOURNEY_SOCIALS,
  });

  for (const forbidden of ['SONU', 'sonustudio', 'sound object', 'headphones', 'turntable', 'walnut speaker', 'synthesizer', '+12k']) {
    assert.ok(!blob.toLowerCase().includes(forbidden.toLowerCase()), `Must not contain "${forbidden}"`);
  }

  assert.equal(JOURNEY_IDENTITY.brand, 'ARTISTDEV07');
  assert.equal(JOURNEY_IDENTITY.email, 'yogeshsharma9425903357@gmail.com');
  assert.equal(JOURNEY_IDENTITY.ctaLabel, 'Explore Journey');
  assert.deepEqual(
    JOURNEY_YEARS.map((y) => y.year),
    ['2023', '2024', '2025', '2026']
  );
  assert.deepEqual(
    JOURNEY_IMPACT.map((m) => m.value),
    ['15+', '3 YEARS', '2+', '40+', '1,200+']
  );
  assert.equal(JOURNEY_PROJECTS.length, 6);
  assert.equal(JOURNEY_SKILLS.length, 7);
  assert.deepEqual(JOURNEY_CLOSING, [
    'BUILD THINGS THAT WORK.',
    'BRING PEOPLE TOGETHER.',
    'TURN IDEAS INTO EXECUTION.',
  ]);
  assert.ok(JOURNEY_EVENTS.some((e) => e.title.includes('Festive Christmas Hackathon 2026') && e.status.includes('Planned')));
  assert.ok(JOURNEY_EVENTS.some((e) => e.title.includes('IPS Buildathon 2027') && e.status.includes('Planned')));
  assert.ok(JOURNEY_EVENTS.some((e) => e.title.includes('Cloud Native Indore Meetup') && e.status.includes('Completed')));

  // Verify brand highlights
  assert.ok(formatBrandHighlightsHtml('ARTISTDEV07').includes('brand-dev-red'));
  assert.ok(formatBrandHighlightsHtml('AIVERSEUI').includes('brand-ai-red'));
  assert.ok(formatBrandHighlightsHtml('©').includes('brand-copy-red'));
});

test('JOURNEY_GALLERY_SEQUENCE contains exact 9 replacement URLs with position 10 blank', () => {
  const expected = [
    'https://i.pinimg.com/736x/db/a6/f6/dba6f627ae90fb45801976c6255ab277.jpg',
    'https://i.pinimg.com/736x/49/2c/ad/492cad8ab2019155bf6c57d6fef69bb5.jpg',
    'https://i.pinimg.com/1200x/5a/ba/f7/5abaf7babb2257cc89fdf46649bd4547.jpg',
    'https://i.pinimg.com/736x/cb/be/37/cbbe379d18d07808e788beebb02dc507.jpg',
    'https://i.pinimg.com/1200x/59/42/f1/5942f1e493458bba92a5069e50b6c8c3.jpg',
    'https://i.pinimg.com/736x/60/c5/d9/60c5d9874cdb45230449ef5963a12f51.jpg',
    'https://i.pinimg.com/736x/57/b8/86/57b886d5bf8f4300d854961b37e11628.jpg',
    'https://i.pinimg.com/1200x/e4/af/ab/e4afabb919c566e987c509c59dcf5978.jpg',
    'https://i.pinimg.com/1200x/e1/58/fd/e158fdc3bbf7968029c9c6a10d90725c.jpg',
    null,
  ];

  assert.equal(JOURNEY_GALLERY_SEQUENCE.length, 10);
  assert.deepEqual(
    JOURNEY_GALLERY_SEQUENCE.map((s) => s.slot),
    ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10']
  );
  assert.deepEqual(
    JOURNEY_GALLERY_SEQUENCE.map((s) => s.src),
    expected
  );

  // Zero duplicates among active URLs and zero previous URLs retained
  const active = JOURNEY_GALLERY_SEQUENCE.map((s) => s.src).filter((s): s is string => s !== null);
  assert.equal(active.length, 9);
  assert.equal(new Set(active).size, 9);
  for (const oldToken of ['75482a94', '57e35346', '5e2ffd11', '635c9b99', '7619d687', 'e2e50454', 'd1db0882', '268bddec']) {
    assert.ok(!active.some((u) => u.includes(oldToken)), `Old URL token ${oldToken} must not remain`);
  }
});
