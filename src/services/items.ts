import { supabase } from '@/services/supabase';
import type { Item, ItemInput } from '@/types/item';

export async function fetchItems(): Promise<Item[]> {
  const { data, error } = await supabase
    .from('items')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as Item[];
}

export async function createItem(userId: string, input: ItemInput): Promise<Item> {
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

  if (error) {
    throw error;
  }

  return data as Item;
}

export async function updateItem(id: string, input: Partial<ItemInput>): Promise<Item> {
  const payload: Partial<ItemInput> = {};

  if (input.title !== undefined) {
    payload.title = input.title.trim();
  }
  if (input.amount !== undefined) {
    payload.amount = input.amount;
  }
  if (input.status !== undefined) {
    payload.status = input.status;
  }

  const { data, error } = await supabase
    .from('items')
    .update(payload as never)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data as Item;
}

export async function deleteItem(id: string) {
  const { error } = await supabase.from('items').delete().eq('id', id);

  if (error) {
    throw error;
  }
}

export function formatAmount(amount: number) {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
}

export function formatDate(isoDate: string) {
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
