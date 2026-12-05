import { supabase, isSupabaseConfigured, supabaseConfigError } from '../lib/supabaseClient';

function ensureClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error(supabaseConfigError || 'Supabase client is not initialized.');
  }
  return supabase;
}

export async function getCurrentSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw new Error(error.message || 'Unable to restore authentication session.');
  }
  return data?.session || null;
}

export function subscribeToAuthChanges(callback) {
  if (!isSupabaseConfigured || !supabase) {
    return () => {};
  }
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return () => subscription.unsubscribe();
}

export async function signUpWithEmail({ email, password, fullName }) {
  const client = ensureClient();
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = (fullName || '').trim();

  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        full_name: cleanName,
      },
      emailRedirectTo: window.location.origin,
    },
  });

  if (error) {
    throw new Error(error.message || 'Registration failed.');
  }

  return data;
}

export async function signInWithEmail({ email, password }) {
  const client = ensureClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error) {
    throw new Error(error.message || 'Invalid email or password.');
  }

  return data;
}

export async function signOut() {
  const client = ensureClient();
  const { error } = await client.auth.signOut();
  if (error) {
    throw new Error(error.message || 'Failed to sign out.');
  }
}

export async function sendPasswordResetEmail(email) {
  const client = ensureClient();
  const { error } = await client.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
    redirectTo: window.location.origin,
  });
  if (error) {
    throw new Error(error.message || 'Could not send password reset email.');
  }
}

export async function updateUserPassword(newPassword) {
  const client = ensureClient();
  const { data, error } = await client.auth.updateUser({
    password: newPassword,
  });
  if (error) {
    throw new Error(error.message || 'Could not update password.');
  }
  return data;
}

export async function fetchUserProfile(userId) {
  if (!userId || !isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') {
      return null;
    }
    throw new Error(error.message || 'Failed to load user profile.');
  }
  return data;
}

export async function updateUserProfile(userId, { full_name }) {
  const client = ensureClient();
  const { data, error } = await client
    .from('profiles')
    .update({ full_name: (full_name || '').trim() })
    .eq('id', userId)
    .select()
    .single();

  if (error) {
    if (error.code === '42P01' || error.code === 'PGRST205') {
      throw new Error(
        'The "profiles" table does not exist yet. Run supabase/migrations/20261205000003_profiles.sql in Supabase SQL Editor.'
      );
    }
    throw new Error(error.message || 'Failed to update profile.');
  }
  return data;
}
