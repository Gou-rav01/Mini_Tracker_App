import { useCallback, useEffect, useState } from 'react';

import NetInfo from '@react-native-community/netinfo';

import { getItems } from '@/services/items';
import { supabase } from '@/services/supabase';
import { flushOfflineCreates, readItemsCache, writeItemsCache } from '@/services/offlineItems';
import { subscribeItemsCacheUpdated } from '@/services/itemEvents';
import type { Item } from '@/types/item';

export function useItems(userId?: string) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [connected, setConnected] = useState(true);

  const refresh = useCallback(
    async (pull = false) => {
      if (!userId) {
        setItems([]);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (pull) setRefreshing(true);
      else setLoading(true);

      try {
        setError('');
        if (!connected) {
          setItems(await readItemsCache(userId));
          return;
        }

        const serverItems = await getItems();
        setItems(serverItems);
        await writeItemsCache(userId, serverItems);
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Could not load items');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [connected, userId],
  );

  useEffect(() => {
    let alive = true;

    if (!userId) {
      setItems([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    readItemsCache(userId)
      .then((cached) => {
        if (!alive) return;
        setItems(cached);
      })
      .catch(() => {
        if (!alive) return;
        setItems([]);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [userId]);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setConnected(Boolean(state.isConnected));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!userId || !connected) return;

    flushOfflineCreates(userId)
      .catch(() => null)
      .finally(async () => {
        const cached = await readItemsCache(userId);
        setItems(cached);
      });
  }, [connected, userId]);

  useEffect(() => {
    const ch = supabase
      .channel('items-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, () => {
        refresh(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(ch);
    };
  }, [refresh]);

  useEffect(() => {
    if (!userId) return;

    const sub = subscribeItemsCacheUpdated(() => {
      readItemsCache(userId)
        .then((cached) => setItems(cached))
        .catch(() => null);
    });

    return () => {
      sub.remove();
    };
  }, [userId]);

  return { items, setItems, loading, refreshing, error, refresh, connected };
}
