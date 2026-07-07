// Face ID / Touch ID / 기기 잠금으로 앱을 잠그는 생체인증 헬퍼
import * as LocalAuthentication from 'expo-local-authentication';

export async function isBiometricAvailable(): Promise<boolean> {
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  return hasHardware && enrolled;
}

export async function authenticate(): Promise<boolean> {
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: 'Unlock Tallynest',
    fallbackLabel: 'Use passcode',
  });
  return result.success;
}
