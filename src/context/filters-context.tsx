import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import type { SourceFilterValue } from '@/components/source-filter';
import type { EventCategory } from '@/types/event';
import {
  emptyCategoryFilter,
  isCategoryFilterActive,
  setSingleCategoryFilter,
  toggleCategoryFilter,
  type CategoryFilterSet,
  type NearRadiusKm,
} from '@/types/filters';
import { defaultDateRange, type DateRangeValue } from '@/utils/date-range';

export type FiltersState = {
  categories: CategoryFilterSet;
  query: string;
  dateRange: DateRangeValue;
  source: SourceFilterValue;
  nearMe: boolean;
  nearRadiusKm: NearRadiusKm;
};

type FiltersContextValue = FiltersState & {
  /** Contextual date default at session start (weekend Fri–Sun, else week). */
  contextualDateDefault: DateRangeValue;
  /** Replace the whole What set (agenda drill-down / restore). */
  setCategories: (value: CategoryFilterSet) => void;
  /** Toggle one type (OR). No-op when already at cap and adding. */
  toggleCategory: (value: EventCategory) => void;
  /** Clear What → All types. */
  clearCategories: () => void;
  /** Convenience: hard-filter to exactly one type (rail See all). */
  setCategory: (value: EventCategory | 'all') => void;
  setQuery: (value: string) => void;
  setDateRange: (value: DateRangeValue) => void;
  setSource: (value: SourceFilterValue) => void;
  setNearMe: (value: boolean) => void;
  setNearRadiusKm: (value: NearRadiusKm) => void;
  /** True when any filter deviates from its contextual default. */
  isActive: boolean;
  /** DEV source chips — unlocked by long-press on the Filters title. */
  devSourcesUnlocked: boolean;
  toggleDevSources: () => void;
  reset: () => void;
};

const FiltersContext = createContext<FiltersContextValue | null>(null);

/**
 * Shared filter state for Home, Explore and Agenda so both present the same
 * selection (weekend + types filters the pins too).
 */
export function FiltersProvider({ children }: { children: ReactNode }) {
  // Freeze the contextual default for this session so Thursday→Friday midnight
  // doesn't silently rewrite the user's current selection mid-browse.
  const contextualDateDefault = useMemo(() => defaultDateRange(new Date()), []);

  const [categories, setCategories] = useState<CategoryFilterSet>(emptyCategoryFilter);
  const [query, setQuery] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeValue>(contextualDateDefault);
  const [source, setSource] = useState<SourceFilterValue>('all');
  const [nearMe, setNearMe] = useState(false);
  const [nearRadiusKm, setNearRadiusKm] = useState<NearRadiusKm>(null);
  const [devSourcesUnlocked, setDevSourcesUnlocked] = useState(false);
  const toggleDevSources = useCallback(() => {
    if (__DEV__) setDevSourcesUnlocked((open) => !open);
  }, []);

  const toggleCategory = useCallback((value: EventCategory) => {
    setCategories((current) => toggleCategoryFilter(current, value));
  }, []);

  const clearCategories = useCallback(() => {
    setCategories(emptyCategoryFilter());
  }, []);

  const setCategory = useCallback((value: EventCategory | 'all') => {
    setCategories(value === 'all' ? emptyCategoryFilter() : setSingleCategoryFilter(value));
  }, []);

  const isActive =
    isCategoryFilterActive(categories) ||
    dateRange !== contextualDateDefault ||
    source !== 'all' ||
    nearMe;

  const reset = useCallback(() => {
    setCategories(emptyCategoryFilter());
    setQuery('');
    setDateRange(contextualDateDefault);
    setSource('all');
    setNearMe(false);
    setNearRadiusKm(null);
  }, [contextualDateDefault]);

  const value = useMemo<FiltersContextValue>(
    () => ({
      categories,
      query,
      dateRange,
      source,
      nearMe,
      nearRadiusKm,
      contextualDateDefault,
      setCategories,
      toggleCategory,
      clearCategories,
      setCategory,
      setQuery,
      setDateRange,
      setSource,
      setNearMe,
      setNearRadiusKm,
      isActive,
      devSourcesUnlocked,
      toggleDevSources,
      reset,
    }),
    [
      categories,
      query,
      dateRange,
      source,
      nearMe,
      nearRadiusKm,
      contextualDateDefault,
      toggleCategory,
      clearCategories,
      setCategory,
      isActive,
      devSourcesUnlocked,
      toggleDevSources,
      reset,
    ],
  );

  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}

export function useFilters(): FiltersContextValue {
  const context = useContext(FiltersContext);
  if (!context) {
    throw new Error('useFilters must be used within a FiltersProvider');
  }
  return context;
}
