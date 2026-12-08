import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TIMELINE_YEARS,
  YEAR_STORIES,
  IMPACT_METRICS,
  INTERNSHIPS_AMBASSADORS,
  FOUNDER_LEADERSHIP,
  HACKATHONS_EVENTS,
  OPENSOURCE_VOLUNTEER,
  TECHNICAL_PROJECTS,
  SKILL_CATEGORIES,
  BEYOND_LEADERSHIP,
  getYearOrderIndex,
  getYearStoryByYear,
  wrapLoopOffset,
  isDragClickSuppressed,
  calcGalleryGlowVars,
  formatImpactMetricDisplay,
} from './milestones';

test('TIMELINE_YEARS contains exactly the 4 chronological journey years 2023-2026', () => {
  assert.deepEqual([...TIMELINE_YEARS], ['2023', '2024', '2025', '2026']);
  assert.equal(YEAR_STORIES.length, 4);
  for (const year of TIMELINE_YEARS) {
    const story = getYearStoryByYear(year);
    assert.equal(story.year, year);
    assert.ok(story.gallery.length >= 4, `Year ${year} must have multiple verified gallery items`);
  }
});

test('getYearOrderIndex resolves valid years cleanly', () => {
  assert.equal(getYearOrderIndex('2023'), 0);
  assert.equal(getYearOrderIndex('2024'), 1);
  assert.equal(getYearOrderIndex('2025'), 2);
  assert.equal(getYearOrderIndex('2026'), 3);
});

test('IMPACT_METRICS preserves exact 5 figures and unit formatting', () => {
  assert.equal(IMPACT_METRICS.length, 5);
  assert.deepEqual(
    IMPACT_METRICS.map((m) => m.staticDisplay),
    ['15+', '3 YEARS', '2+', '40+', '1,200+']
  );

  assert.equal(formatImpactMetricDisplay(0, IMPACT_METRICS[4]), '0+');
  assert.equal(formatImpactMetricDisplay(1, IMPACT_METRICS[4]), '1,200+');
  assert.equal(formatImpactMetricDisplay(1, IMPACT_METRICS[1]), '3 YEARS');
});

test('wrapLoopOffset keeps left-to-right and right-to-left offsets seamless inside (-loopWidth, 0]', () => {
  assert.equal(wrapLoopOffset(0, 800), 0);
  assert.equal(wrapLoopOffset(800, 800), 0);
  assert.equal(wrapLoopOffset(200, 800), -600);
  assert.equal(wrapLoopOffset(-200, 800), -200);
  assert.equal(wrapLoopOffset(-950, 800), -150);
  assert.equal(wrapLoopOffset(100, 0), 0);
});

test('isDragClickSuppressed guards clicks during drag beyond threshold', () => {
  assert.equal(isDragClickSuppressed(100, 200, 102, 203, 6), false);
  assert.equal(isDragClickSuppressed(100, 200, 115, 200, 6), true);
  assert.equal(isDragClickSuppressed(100, 200, 105, 205, 6), true);
});

test('calcGalleryGlowVars clamps cursor percentage coordinates within [0, 100]', () => {
  const center = calcGalleryGlowVars(150, 100, 50, 50, 200, 100);
  assert.equal(center.mxPct, 50);
  assert.equal(center.myPct, 50);

  const clampedLow = calcGalleryGlowVars(0, 0, 100, 100, 200, 100);
  assert.equal(clampedLow.mxPct, 0);
  assert.equal(clampedLow.myPct, 0);

  const clampedHigh = calcGalleryGlowVars(999, 999, 100, 100, 200, 100);
  assert.equal(clampedHigh.mxPct, 100);
  assert.equal(clampedHigh.myPct, 100);
});

test('Structured factual guardrails across sections 01-06 and Beyond Leadership', () => {
  // Gemini status preserves shortlisted accurately
  assert.match(INTERNSHIPS_AMBASSADORS[0].statusTag, /SHORTLISTED/i);
  assert.equal(FOUNDER_LEADERSHIP.length, 3);
  assert.equal(HACKATHONS_EVENTS.length, 5);
  // IPS Buildathon marks outreach as non-confirmed
  assert.match(HACKATHONS_EVENTS[0].highlights.join(' '), /NOT confirmed sponsors/i);
  // Festive Christmas notes festivechritmas.in + planned Feb 2027
  assert.match(HACKATHONS_EVENTS[1].domainNote ?? '', /festivechritmas\.in/);
  assert.match(HACKATHONS_EVENTS[1].statusTag, /FEB 2027/i);
  // OTM 2027 is marked selected / upcoming
  assert.equal(OPENSOURCE_VOLUNTEER.length, 3);
  assert.match(OPENSOURCE_VOLUNTEER[2].statusTag, /SELECTED/i);
  // HEIMDALL and VerifiAI are explicitly distinguished
  assert.equal(TECHNICAL_PROJECTS.length, 5);
  assert.match(TECHNICAL_PROJECTS[2].summary, /SIH26057/);
  assert.match(TECHNICAL_PROJECTS[2].summary, /SIH26261/);
  // Skills: 6 categories, MeitY ISEA & 96% Digital Marketing included
  assert.equal(SKILL_CATEGORIES.length, 6);
  assert.match(SKILL_CATEGORIES[2].credentialNote ?? '', /MeitY ISEA Cybersecurity Practitioner/);
  assert.match(SKILL_CATEGORIES[5].credentialNote ?? '', /96%/);
  // Beyond Leadership statements
  assert.deepEqual([...BEYOND_LEADERSHIP.statements], [
    'BUILD THINGS THAT WORK.',
    'BRING PEOPLE TOGETHER.',
    'TURN IDEAS INTO EXECUTION.',
  ]);
});
