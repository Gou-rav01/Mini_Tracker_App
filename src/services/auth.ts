import type { AuthError as SupabaseAuthError } from '@supabase/supabase-js';

import { supabase } from '@/services/supabase';
import type { AuthError } from '@/types/auth';

function mapAuthError(error: SupabaseAuthError): AuthError {
  const message = error.message.toLowerCase();

  if (message.includes('invalid login credentials') || message.includes('invalid email or password')) {
    return { message: 'Incorrect email or password.', type: 'auth' };
  }

  if (message.includes('user already registered') || message.includes('already been registered')) {
    return { message: 'An account with this email already exists.', type: 'auth' };
  }

  if (message.includes('password') && message.includes('least')) {
    return { message: error.message, type: 'validation' };
  }

  if (message.includes('network') || message.includes('fetch')) {
    return { message: 'Network error. Check your connection and try again.', type: 'network' };
  }

  return { message: error.message, type: 'unknown' };
}

function mapUnknownError(error: unknown): AuthError {
  if (error instanceof TypeError) {
    return { message: 'Network error. Check your connection and try again.', type: 'network' };
  }

  return { message: 'Something went wrong. Please try again.', type: 'unknown' };
}

export async function signUp(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signUp({ email, password });

    if (error) {
      return { data: null, error: mapAuthError(error) };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: mapUnknownError(error) };
  }
}

export async function signIn(email: string, password: string) {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      return { data: null, error: mapAuthError(error) };
    }

    return { data, error: null };
  } catch (error) {
    return { data: null, error: mapUnknownError(error) };
  }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  return { error: error ? mapAuthError(error) : null };
}
