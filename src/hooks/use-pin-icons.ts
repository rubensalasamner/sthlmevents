import type { ImageRef } from 'expo-image';
import { useEffect, useState } from 'react';

import type { MapPin } from '@/utils/map-density';
import { loadPinIcon, pinIconSignature } from '@/utils/map-pin-icon';

/**
 * Native pin icons — quiet dots / count clusters (no title text on the map).
 */
export function usePinIcons(
  pins: readonly MapPin[],
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
) {
  const [icons, setIcons] = useState<ReadonlyMap<string, ImageRef>>(new Map());
  const signature = pins
    .map((pin) => pinIconSignature(pin, uiScale, favoriteIds, selectedId))
    .join('||');

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const next = new Map<string, ImageRef>();
      await Promise.all(
        pins.map(async (pin) => {
          try {
            next.set(pin.id, await loadPinIcon(pin, uiScale, favoriteIds, selectedId));
          } catch {
            // Leave marker without a custom icon if the PNG fails to decode.
          }
        }),
      );
      if (!cancelled) setIcons(next);
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- keyed by signature
  }, [signature]);

  return icons;
}
