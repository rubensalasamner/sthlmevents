import type { EventCategory } from '@/types/event';
import {
  isCategoryFilterActive,
  type CategoryFilterSet,
  type NearRadiusKm,
} from '@/types/filters';
import { dateRangeHeading, type DateRangeValue } from '@/utils/date-range';
import { formatCategory } from '@/utils/format';

export type FilterFacet = {
  id: 'category' | 'near' | 'query';
  label: string;
};

const CATEGORY_ORDER: readonly EventCategory[] = [
  'music',
  'nightlife',
  'market',
  'popup',
  'art',
  'theatre',
  'comedy',
  'food',
  'family',
  'shopping',
  'sports',
  'other',
];

/** Stable label for one or more What types (e.g. "Music · Nightlife"). */
export function categoryFilterLabel(categories: CategoryFilterSet): string {
  if (!isCategoryFilterActive(categories)) return '';
  const ordered = CATEGORY_ORDER.filter((c) => categories.has(c));
  return ordered.map(formatCategory).join(' · ');
}

/** Facets beyond the date window — date lives in the Home title / sheet When section. */
export function activeFilterFacets({
  categories,
  nearMe,
  nearRadiusKm,
  query,
}: {
  categories: CategoryFilterSet;
  nearMe: boolean;
  nearRadiusKm: NearRadiusKm;
  query: string;
}): FilterFacet[] {
  const facets: FilterFacet[] = [];
  const categoryLabel = categoryFilterLabel(categories);
  if (categoryLabel) {
    facets.push({ id: 'category', label: categoryLabel });
  }
  if (nearMe) {
    facets.push({ id: 'near', label: nearRadiusKm ? `≤ ${nearRadiusKm} km` : 'Near me' });
  }
  const trimmed = query.trim();
  if (trimmed) {
    facets.push({ id: 'query', label: trimmed });
  }
  return facets;
}

/** Full summary for a11y / map when the date isn’t shown as a page title. */
export function filterSummaryLabel({
  dateRange,
  categories,
  nearMe,
  nearRadiusKm,
  query,
}: {
  dateRange: DateRangeValue;
  categories: CategoryFilterSet;
  nearMe: boolean;
  nearRadiusKm: NearRadiusKm;
  query: string;
}): string {
  const parts = [
    dateRangeHeading(dateRange),
    ...activeFilterFacets({ categories, nearMe, nearRadiusKm, query }).map((f) => f.label),
  ];
  return parts.join(' · ');
}
