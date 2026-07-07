// expo-crypto 기반 UUID v4 생성 유틸
import * as Crypto from 'expo-crypto';

export function uuid(): string {
  return Crypto.randomUUID();
}
