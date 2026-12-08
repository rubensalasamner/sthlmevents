import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  buildBubblePng,
  buildBubblePngDataUri,
  buildClusterDotPng,
  buildEventDotPng,
} from '@/utils/map-bubble-png';

describe('buildBubblePng', () => {
  test('emits a PNG data URI for time and Nu labels', () => {
    const time = buildBubblePngDataUri('19:00', '#7CD4FF');
    const nu = buildBubblePngDataUri('Nu', '#FFC46B');
    assert.match(time, /^data:image\/png;base64,/);
    assert.match(nu, /^data:image\/png;base64,/);
    assert.ok(time.length > 100);
    assert.notEqual(time, nu);
  });

  test('two-line title+time bubbles are wider than time-only', () => {
    const timeOnly = buildBubblePng('19:00', '#7CD4FF', 1.55);
    const titled = buildBubblePng(
      { primary: 'Jazz night at Fasching', secondary: '19:00' },
      '#7CD4FF',
      1.55,
    );
    assert.ok(titled.width > timeOnly.width);
    assert.ok(titled.height > 0);
  });

  test('higher uiScale produces a larger bitmap', () => {
    const small = buildBubblePng('19:00', '#7CD4FF', 1.55);
    const large = buildBubblePng('19:00', '#7CD4FF', 2.25);
    assert.ok(large.width > small.width);
    assert.ok(large.height > small.height);
  });

  test('different category fills produce different bitmaps', () => {
    const a = buildBubblePng('Nu', '#C9B8FF', 1.55);
    const b = buildBubblePng('Nu', '#7CD4FF', 1.55);
    assert.notEqual(a.uri, b.uri);
  });
});

describe('quiet dots', () => {
  test('event dots are square and smaller than time pills', () => {
    const dot = buildEventDotPng('#7CD4FF', { uiScale: 1 });
    const pill = buildBubblePng('19:00', '#7CD4FF', 1.55);
    assert.equal(dot.width, dot.height);
    assert.ok(dot.width < pill.width);
    assert.match(dot.uri, /^data:image\/png;base64,/);
  });

  test('selected dots are larger than default', () => {
    const plain = buildEventDotPng('#7CD4FF', { uiScale: 1 });
    const selected = buildEventDotPng('#7CD4FF', { uiScale: 1, selected: true });
    assert.ok(selected.width > plain.width);
  });

  test('cluster dots encode count and grow with digits', () => {
    const small = buildClusterDotPng(3, '#FFC46B', 1);
    const large = buildClusterDotPng(42, '#FFC46B', 1);
    assert.match(small.uri, /^data:image\/png;base64,/);
    assert.ok(large.width >= small.width);
    assert.notEqual(small.uri, large.uri);
  });
});
