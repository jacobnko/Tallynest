// 네트워크 복귀·앱 포그라운드 전환 시 동기화를 트리거하는 훅
import { useEffect } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { runSync } from './syncEngine';
import { useAuthStore } from '@/core/state/authStore';

export function useSyncTrigger(): void {
  const userId = useAuthStore((s) => s.userId);
  const localMode = useAuthStore((s) => s.localMode);

  useEffect(() => {
    if (!userId) return;

    // Initial pass on sign-in / mount.
    runSync(userId, localMode);

    // Re-sync when the network comes back.
    const unsubscribeNet = NetInfo.addEventListener((state) => {
      if (state.isConnected && state.isInternetReachable !== false) {
        runSync(userId, localMode);
      }
    });

    // Re-sync when the app returns to the foreground.
    const appStateSub = AppState.addEventListener('change', (status) => {
      if (status === 'active') {
        runSync(userId, localMode);
      }
    });

    return () => {
      unsubscribeNet();
      appStateSub.remove();
    };
  }, [userId, localMode]);
}
