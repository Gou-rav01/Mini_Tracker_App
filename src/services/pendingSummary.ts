import { supabase } from '@/services/supabase';

export type PendingSummary = {
  pendingCount: number;
  pendingTotal: number;
};

export async function getPendingSummary() {
  const { data, error } = await supabase.functions.invoke<PendingSummary>('pending-summary', {
    method: 'POST',
  });

  if (error) throw error;

  return {
    pendingCount: data?.pendingCount ?? 0,
    pendingTotal: data?.pendingTotal ?? 0,
  };
}

