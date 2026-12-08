import test from 'node:test';
import assert from 'node:assert/strict';
import { formatBrandHighlightsHtml, formatBrandTokenHtml } from './brand';

test('formatBrandTokenHtml highlights only DEV in ARTISTDEV and ARTISTDEV07', () => {
  assert.equal(formatBrandTokenHtml('ARTISTDEV'), 'ARTIST<span class="brand-dev-red">DEV</span>');
  assert.equal(formatBrandTokenHtml('ARTISTDEV07'), 'ARTIST<span class="brand-dev-red">DEV</span>07');
  assert.equal(formatBrandTokenHtml('ArtistDev07'), 'Artist<span class="brand-dev-red">Dev</span>07');
});

test('formatBrandTokenHtml highlights only AI in AIVERSEUI and Aiverseui', () => {
  assert.equal(formatBrandTokenHtml('AIVERSEUI'), '<span class="brand-ai-red">AI</span>VERSEUI');
  assert.equal(formatBrandTokenHtml('Aiverseui'), '<span class="brand-ai-red">Ai</span>verseui');
});

test('formatBrandTokenHtml wraps copyright symbol © in brand-copy-red', () => {
  assert.equal(formatBrandTokenHtml('©'), '<span class="brand-copy-red">©</span>');
});

test('formatBrandHighlightsHtml formats mixed copy while preserving domain notes and URLs verbatim', () => {
  const input =
    'Founded AIVERSEUI in Sep 2026 (aiverseui.in) with ARTISTDEV07 © and https://github.com/ArtistDev07';
  const output = formatBrandHighlightsHtml(input);
  assert.equal(
    output,
    'Founded <span class="brand-ai-red">AI</span>VERSEUI in Sep 2026 (aiverseui.in) with ARTIST<span class="brand-dev-red">DEV</span>07 <span class="brand-copy-red">©</span> and https://github.com/ArtistDev07'
  );
});
