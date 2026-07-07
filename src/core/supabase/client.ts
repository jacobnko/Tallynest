// Supabase 클라이언트 생성 — 미설정 시 null을 반환해 로컬 전용 모드로 동작
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '@/core/config/env';
import { supabaseSecureStorageAdapter } from '@/core/security/secureStorage';

let client: SupabaseClient | null = null;

/**
 * Returns the Supabase client, or null when credentials are not configured.
 * Callers must handle the null (local-only) case — the app is fully usable offline.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        storage: supabaseSecureStorageAdapter,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
