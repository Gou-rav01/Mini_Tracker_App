import { DeviceEventEmitter } from 'react-native';

export const ITEMS_CACHE_UPDATED_EVENT = 'items_cache_updated';

export function emitItemsCacheUpdated() {
  DeviceEventEmitter.emit(ITEMS_CACHE_UPDATED_EVENT);
}

export function subscribeItemsCacheUpdated(listener: () => void) {
  return DeviceEventEmitter.addListener(ITEMS_CACHE_UPDATED_EVENT, () => listener());
}

