import { useMemo } from 'react';

import { MAP_DOT_SCALE, mapDotSizeTier } from '@/utils/map-marker';

/**
 * Shared native/web marker mode. Titles stay in the sheet — map marks are
 * quiet dots / count clusters sized by zoom tier.
 */
export function useBubbleMode(zoom: number, _totalEvents = 0) {
  return useMemo(
    () => ({
      /** Always false for the quiet-dot language; kept for call-site stability. */
      showTitles: false as const,
      uiScale: MAP_DOT_SCALE[mapDotSizeTier(zoom)],
    }),
    [zoom],
  );
}
