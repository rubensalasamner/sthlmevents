import type { EventCategory } from '@/types/event';

/** Soft cap — keeps map/list readable when OR-filtering types. */
export const MAX_CATEGORY_FILTERS = 3;

/**
 * Hard What-filter: empty set = all types. Non-empty = OR match
 * (`event.category` is in the set).
 */
export type CategoryFilterSet = ReadonlySet<EventCategory>;

/** @deprecated Prefer CategoryFilterSet — kept for call sites migrating off radio. */
export type CategoryFilterValue = EventCategory | 'all';

/** `null` = any distance (sort only). */
export type NearRadiusKm = null | 2 | 5;

export function emptyCategoryFilter(): CategoryFilterSet {
  return new Set();
}

export function isCategoryFilterActive(categories: CategoryFilterSet): boolean {
  return categories.size > 0;
}

export function categoryFilterMatches(
  eventCategory: EventCategory,
  categories: CategoryFilterSet,
): boolean {
  return categories.size === 0 || categories.has(eventCategory);
}

/** Toggle one type; empty after remove = All. Caps at MAX_CATEGORY_FILTERS. */
export function toggleCategoryFilter(
  current: CategoryFilterSet,
  value: EventCategory,
  max = MAX_CATEGORY_FILTERS,
): CategoryFilterSet {
  const next = new Set(current);
  if (next.has(value)) {
    next.delete(value);
    return next;
  }
  if (next.size >= max) return current;
  next.add(value);
  return next;
}

export function setSingleCategoryFilter(value: EventCategory): CategoryFilterSet {
  return new Set([value]);
}
