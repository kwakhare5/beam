import { safeStorage } from 'electron';

export interface SafeStorageLike {
  isEncryptionAvailable(): boolean;
  encryptString(plainText: string): Buffer;
  decryptString(encrypted: Buffer): string;
}

export function encryptSecret(plainText: string, backend: SafeStorageLike = safeStorage): string {
  if (!backend.isEncryptionAvailable()) {
    throw new Error('Windows encryption unavailable on this device');
  }
  return backend.encryptString(plainText).toString('base64');
}

export function decryptSecret(cipherTextB64: string, backend: SafeStorageLike = safeStorage): string {
  if (!backend.isEncryptionAvailable()) {
    throw new Error('Windows encryption unavailable on this device');
  }
  const buffer = Buffer.from(cipherTextB64, 'base64');
  return backend.decryptString(buffer);
}
