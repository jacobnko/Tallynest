// Supabase 등 외부 서비스 환경변수를 읽고 설정 여부를 판별하는 모듈
export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
};

// True when real Supabase credentials are present.
// When false the app runs in local-only mode: auth is mocked and sync is skipped.
export const isSupabaseConfigured =
  env.supabaseUrl.startsWith('https://') && env.supabaseAnonKey.length > 20;
