import { useMemo } from 'react';

import type { MapPin } from '@/utils/map-density';
import {
  loadPinIconUrl,
  pinIconSignature,
  type PinIconAsset,
} from '@/utils/map-pin-icon';

/**
 * Web twin of usePinIcons: same quiet-dot assets as data-URIs + pixel size
 * for Google Maps icon anchors.
 */
export function usePinIconUrls(
  pins: readonly MapPin[],
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): ReadonlyMap<string, PinIconAsset> {
  const signature = pins
    .map((pin) => pinIconSignature(pin, uiScale, favoriteIds, selectedId))
    .join('||');

  return useMemo(() => {
    const next = new Map<string, PinIconAsset>();
    for (const pin of pins) {
      try {
        next.set(pin.id, loadPinIconUrl(pin, uiScale, favoriteIds, selectedId));
      } catch {
        // Leave marker without a custom icon if the PNG fails.
      }
    }
    return next;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by signature
  }, [signature]);
}
