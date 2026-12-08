import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  categoryFilterMatches,
  emptyCategoryFilter,
  MAX_CATEGORY_FILTERS,
  toggleCategoryFilter,
} from './filters.js';

describe('toggleCategoryFilter', () => {
  test('adds and removes types', () => {
    const one = toggleCategoryFilter(emptyCategoryFilter(), 'music');
    assert.equal(one.size, 1);
    assert.ok(one.has('music'));
    const none = toggleCategoryFilter(one, 'music');
    assert.equal(none.size, 0);
  });

  test('caps at MAX_CATEGORY_FILTERS', () => {
    let set = emptyCategoryFilter();
    set = toggleCategoryFilter(set, 'music');
    set = toggleCategoryFilter(set, 'nightlife');
    set = toggleCategoryFilter(set, 'market');
    assert.equal(set.size, MAX_CATEGORY_FILTERS);
    const blocked = toggleCategoryFilter(set, 'popup');
    assert.equal(blocked.size, MAX_CATEGORY_FILTERS);
    assert.equal(blocked.has('popup'), false);
  });
});

describe('categoryFilterMatches', () => {
  test('empty set matches everything', () => {
    assert.equal(categoryFilterMatches('music', emptyCategoryFilter()), true);
  });

  test('set matches OR membership', () => {
    const set = new Set(['music', 'nightlife'] as const);
    assert.equal(categoryFilterMatches('music', set), true);
    assert.equal(categoryFilterMatches('art', set), false);
  });
});
