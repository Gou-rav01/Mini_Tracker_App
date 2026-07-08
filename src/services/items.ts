import { supabase } from '@/services/supabase';
import type { Item, ItemInput } from '@/types/item';

export async function getItems() {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Item[];
}

export async function addItem(userId: string, input: ItemInput) {
  const { data, error } = await supabase
    .from('items')
    .insert({
      user_id: userId,
      title: input.title.trim(),
      amount: input.amount,
      status: input.status,
    } as never)
    .select()
    .single();

  if (error) throw error;
  return data as Item;
}

export async function saveItem(id: string, input: Partial<ItemInput>) {
  const patch: Partial<ItemInput> = {};
  if (input.title != null) patch.title = input.title.trim();
  if (input.amount != null) patch.amount = input.amount;
  if (input.status != null) patch.status = input.status;

  const { data, error } = await supabase
    .from('items')
    .update(patch as never)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data as Item;
}

export async function removeItem(id: string) {
  const { error } = await supabase.from('items').delete().eq('id', id);
  if (error) throw error;
}

export function money(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);
}

export function shortDate(iso: string) {
  return new Date(iso).toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}
