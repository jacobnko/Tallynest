// 인증 세션과 앱 잠금 상태를 관리하는 스토어 — Supabase 미설정 시 로컬 모드 지원
import { create } from 'zustand';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import { getSupabase } from '@/core/supabase/client';
import { isSupabaseConfigured } from '@/core/config/env';
import { secureStorage } from '@/core/security/secureStorage';

// Fixed user id for local-only mode (no Supabase credentials configured).
export const LOCAL_USER_ID = 'local-user';
const LOCAL_MODE_KEY = 'tallynest-local-session';

const OAUTH_REDIRECT = 'tallynest://auth-callback';

interface AuthState {
  /** null = signed out */
  userId: string | null;
  email: string | null;
  /** True while restoring the session at boot. */
  booting: boolean;
  /** True when the biometric gate has not been passed yet. */
  locked: boolean;
  localMode: boolean;
  restore: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithApple: () => Promise<void>;
  signInLocal: () => Promise<void>;
  signOut: () => Promise<void>;
  setLocked: (locked: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  userId: null,
  email: null,
  booting: true,
  locked: false,
  localMode: false,

  restore: async () => {
    // Local mode session first (works with zero external services).
    const local = await secureStorage.get(LOCAL_MODE_KEY);
    if (local === '1') {
      set({ userId: LOCAL_USER_ID, email: null, localMode: true, booting: false });
      return;
    }
    const supabase = getSupabase();
    if (!supabase) {
      set({ booting: false });
      return;
    }
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    set({
      userId: session?.user.id ?? null,
      email: session?.user.email ?? null,
      localMode: false,
      booting: false,
    });
  },

  signInWithGoogle: async () => {
    const supabase = getSupabase();
    if (!supabase) throw new Error('Supabase is not configured. Add credentials to .env first.');
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: OAUTH_REDIRECT, skipBrowserRedirect: true },
    });
    if (error || !data.url) throw error ?? new Error('No OAuth URL returned');

    const result = await WebBrowser.openAuthSessionAsync(data.url, OAUTH_REDIRECT);
    if (result.type !== 'success') return; // user cancelled

    // Tokens come back in the URL fragment: tallynest://auth-callback#access_token=...
    const params = new URLSearchParams(result.url.split('#')[1] ?? '');
    const access_token = params.get('access_token');
    const refresh_token = params.get('refresh_token');
    if (!access_token || !refresh_token) throw new Error('OAuth callback missing tokens');

    const { data: sessionData, error: sessionError } = await supabase.auth.setSession({
      access_token,
      refresh_token,
    });
    if (sessionError) throw sessionError;
    set({
      userId: sessionData.session?.user.id ?? null,
      email: sessionData.session?.user.email ?? null,
      localMode: false,
    });
  },

  signInWithApple: async () => {
    const supabase = getSupabase();
    if (!supabase) throw new Error('Supabase is not configured. Add credentials to .env first.');
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });
    if (!credential.identityToken) throw new Error('Apple sign-in returned no identity token');
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });
    if (error) throw error;
    set({
      userId: data.session?.user.id ?? null,
      email: data.session?.user.email ?? null,
      localMode: false,
    });
  },

  // Local-only session — lets the whole offline flow run with no backend.
  signInLocal: async () => {
    await secureStorage.set(LOCAL_MODE_KEY, '1');
    set({ userId: LOCAL_USER_ID, email: null, localMode: true });
  },

  signOut: async () => {
    await secureStorage.remove(LOCAL_MODE_KEY);
    const supabase = getSupabase();
    if (supabase && isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    set({ userId: null, email: null, localMode: false });
  },

  setLocked: (locked) => set({ locked }),
}));
