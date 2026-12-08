import { Image, type ImageRef } from 'expo-image';

import { Colors } from '@/constants/theme';
import { CATEGORY_BADGE_COLORS } from '@/utils/category-colors';
import { buildClusterDotPng, buildEventDotPng } from '@/utils/map-bubble-png';
import type { MapPin } from '@/utils/map-density';

const CACHE_VERSION = 'dots-v1';
const cache = new Map<string, Promise<ImageRef>>();

/** Amber count clusters — warm signal on the cold basemap. */
export const MAP_CLUSTER_FILL = Colors.dark.accent2;

export type PinIconAsset = {
  uri: string;
  width: number;
  height: number;
};

function eventFill(
  pin: Extract<MapPin, { kind: 'event' }>,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): string {
  if (pin.event.id === selectedId) return Colors.dark.accent;
  if (favoriteIds.has(pin.event.id)) return Colors.dark.favorite;
  return CATEGORY_BADGE_COLORS[pin.event.category];
}

export function pinIconSignature(
  pin: MapPin,
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): string {
  if (pin.kind === 'cluster') {
    return `c:${pin.id}:${pin.count}:${uiScale}`;
  }
  const selected = pin.event.id === selectedId ? '1' : '0';
  const favorite = favoriteIds.has(pin.event.id) ? '1' : '0';
  return `e:${pin.id}:${pin.event.category}:${favorite}:${selected}:${uiScale}`;
}

/** Sync PNG build — shared by native (then decode) and web (data-URI). */
export function buildPinIconAsset(
  pin: MapPin,
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): PinIconAsset {
  if (pin.kind === 'cluster') {
    const png = buildClusterDotPng(pin.count, MAP_CLUSTER_FILL, uiScale);
    return { uri: png.uri, width: png.width, height: png.height };
  }
  const selected = pin.event.id === selectedId;
  const scale = selected ? uiScale * 1.2 : uiScale;
  const png = buildEventDotPng(eventFill(pin, favoriteIds, selectedId), {
    selected,
    uiScale: scale,
  });
  return { uri: png.uri, width: png.width, height: png.height };
}

function cacheKey(pin: MapPin, uiScale: number, favoriteIds: ReadonlySet<string>, selectedId: string | null) {
  return `${CACHE_VERSION}|${pinIconSignature(pin, uiScale, favoriteIds, selectedId)}`;
}

export function loadPinIcon(
  pin: MapPin,
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): Promise<ImageRef> {
  const key = cacheKey(pin, uiScale, favoriteIds, selectedId);
  const existing = cache.get(key);
  if (existing) return existing;

  const asset = buildPinIconAsset(pin, uiScale, favoriteIds, selectedId);
  const promise = Image.loadAsync(
    { uri: asset.uri },
    { maxWidth: asset.width, maxHeight: asset.height },
  );
  cache.set(key, promise);
  return promise;
}

export function loadPinIconUrl(
  pin: MapPin,
  uiScale: number,
  favoriteIds: ReadonlySet<string>,
  selectedId: string | null,
): PinIconAsset {
  return buildPinIconAsset(pin, uiScale, favoriteIds, selectedId);
}
