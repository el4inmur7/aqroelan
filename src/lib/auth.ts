import { supabase } from './supabase';
import type { User, Session } from '@supabase/supabase-js';

export type { User, Session };

// Converts an Azerbaijani phone number to a synthetic email used for Supabase auth.
// Input examples: "0501234567", "501234567", "994501234567", "+994501234567"
export function phoneToEmail(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  let normalized: string;
  if (digits.startsWith('994')) {
    normalized = digits;
  } else if (digits.startsWith('0')) {
    normalized = '994' + digits.slice(1);
  } else {
    normalized = '994' + digits;
  }
  return `${normalized}@agro.az`;
}

// Returns the display-friendly phone number from the synthetic email.
export function emailToPhone(email: string): string {
  return email.replace('@agro.az', '');
}

export async function signUpWithPhone(phone: string, password: string) {
  const email = phoneToEmail(phone);
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) throw error;
  return { data, email };
}

export async function signInWithPhone(phone: string, password: string) {
  const email = phoneToEmail(phone);
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getCurrentUser() {
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export function onAuthStateChange(
  callback: (event: string, session: Session | null) => void
) {
  return supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
}
