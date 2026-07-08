import type { AuthError } from '@supabase/supabase-js';

import { supabase } from '@/services/supabase';

function authMessage(err: AuthError | Error): string {
  const msg = err.message.toLowerCase();

  if (msg.includes('invalid login credentials')) {
    return 'Wrong email or password';
  }
  if (msg.includes('already registered')) {
    return 'Email already in use';
  }
  if (msg.includes('fetch') || err instanceof TypeError) {
    return 'Network error. Try again.';
  }

  return err.message;
}

export async function signUp(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) return { data: null, error: authMessage(error) };
    return { data, error: null };
  } catch (e) {
    return { data: null, error: authMessage(e as Error) };
  }
}

export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { data: null, error: authMessage(error) };
    return { data, error: null };
  } catch (e) {
    return { data: null, error: authMessage(e as Error) };
  }
}

export async function signOut() {
  await supabase.auth.signOut();
}
