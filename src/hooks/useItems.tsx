import { useCallback, useEffect, useState } from 'react';

import { getItems } from '@/services/items';
import { supabase } from '@/services/supabase';
import type { Item } from '@/types/item';

export function useItems() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const refresh = useCallback(async (pull = false) => {
    if (pull) setRefreshing(true);
    else setLoading(true);

    try {
      setError('');
      setItems(await getItems());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load items');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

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

  return { items, setItems, loading, refreshing, error, refresh };
}
