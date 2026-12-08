import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  activeFilterFacets,
  categoryFilterLabel,
  filterSummaryLabel,
} from './filter-label.js';

describe('categoryFilterLabel', () => {
  test('empty set is blank (All)', () => {
    assert.equal(categoryFilterLabel(new Set()), '');
  });

  test('joins multiple types in stable order', () => {
    assert.equal(
      categoryFilterLabel(new Set(['nightlife', 'music'])),
      'Music · Nightlife',
    );
  });
});

describe('activeFilterFacets', () => {
  test('omits date and skips defaults', () => {
    assert.deepEqual(
      activeFilterFacets({
        categories: new Set(),
        nearMe: false,
        nearRadiusKm: null,
        query: '',
      }),
      [],
    );
  });

  test('lists category, near, and query', () => {
    assert.deepEqual(
      activeFilterFacets({
        categories: new Set(['music']),
        nearMe: true,
        nearRadiusKm: 2,
        query: 'jazz',
      }),
      [
        { id: 'category', label: 'Music' },
        { id: 'near', label: '≤ 2 km' },
        { id: 'query', label: 'jazz' },
      ],
    );
  });
});

describe('filterSummaryLabel', () => {
  test('includes the date window', () => {
    assert.match(
      filterSummaryLabel({
        dateRange: 'weekend',
        categories: new Set(),
        nearMe: false,
        nearRadiusKm: null,
        query: '',
      }),
      /weekend/i,
    );
  });
});
