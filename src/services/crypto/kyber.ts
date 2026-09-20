import { createMlKem768 } from 'mlkem';
import { CryptoResult } from '../../types/crypto';

// Real ML-KEM-768 (NIST FIPS 203 / CRYSTALS-Kyber) key encapsulation, via the
// `mlkem` package. ML-KEM only agrees on a 32-byte shared secret between a
// key pair — it doesn't encrypt arbitrary-length text on its own — so the
// scheme here is:
//
//   1. Derive a deterministic ML-KEM key pair from the password (SHA-512 of
//      the password gives the 64-byte seed the library requires).
//   2. Encapsulate against that key pair's public key to get a fresh
//      ciphertext + a 32-byte shared secret.
//   3. Use the shared secret as an AES-256-GCM key to actually encrypt the
//      message.
//
// The output bundles the KEM ciphertext, the AES IV and the AES ciphertext
// so decryption can re-derive the same key pair from the password, recover
// the shared secret via decapsulation, and unwrap the message.

const textToBytes = (text: string): Uint8Array => new TextEncoder().encode(text);
const bytesToText = (bytes: Uint8Array): string => new TextDecoder().decode(bytes);

const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  // Chunk to stay well under argument-count limits for very long inputs.
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
};

const base64ToBytes = (base64: string): Uint8Array =>
  new Uint8Array(atob(base64).split('').map((c) => c.charCodeAt(0)));

// Derives the 64-byte seed ML-KEM's deriveKeyPair() requires from a
// human-chosen password, via SHA-512 (which conveniently outputs 64 bytes).
const seedFromPassword = async (password: string): Promise<Uint8Array> => {
  const digest = await crypto.subtle.digest('SHA-512', textToBytes(password));
  return new Uint8Array(digest);
};

const importAesKey = (rawKey: Uint8Array): Promise<CryptoKey> =>
  crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt', 'decrypt']);

interface KyberEnvelope {
  ct: string;   // ML-KEM ciphertext (base64)
  iv: string;   // AES-GCM IV (base64)
  data: string; // AES-GCM ciphertext (base64)
}

export const encrypt = async (text: string, password: string): Promise<CryptoResult> => {
  try {
    const kem = await createMlKem768();

    // Deterministic key pair from the password.
    const seed = await seedFromPassword(password);
    const [publicKey] = kem.deriveKeyPair(seed);

    // Real ML-KEM encapsulation: fresh ciphertext + shared secret each time.
    const [ct, sharedSecret] = kem.encap(publicKey);

    // Use the shared secret to actually encrypt the message with AES-GCM.
    const aesKey = await importAesKey(sharedSecret);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, textToBytes(text));

    const envelope: KyberEnvelope = {
      ct: bytesToBase64(ct),
      iv: bytesToBase64(iv),
      data: bytesToBase64(new Uint8Array(encrypted)),
    };

    return {
      success: true,
      result: bytesToBase64(textToBytes(JSON.stringify(envelope))),
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during encryption',
    };
  }
};

export const decrypt = async (encryptedText: string, password: string): Promise<CryptoResult> => {
  try {
    const envelope: KyberEnvelope = JSON.parse(bytesToText(base64ToBytes(encryptedText)));

    const kem = await createMlKem768();

    // Re-derive the same key pair from the password.
    const seed = await seedFromPassword(password);
    const [, privateKey] = kem.deriveKeyPair(seed);

    // Recover the shared secret via ML-KEM decapsulation.
    const ct = base64ToBytes(envelope.ct);
    const sharedSecret = kem.decap(ct, privateKey);

    // Unwrap the message with AES-GCM using the recovered shared secret.
    const aesKey = await importAesKey(sharedSecret);
    const iv = base64ToBytes(envelope.iv);
    const data = base64ToBytes(envelope.data);
    const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, aesKey, data);

    return {
      success: true,
      result: bytesToText(new Uint8Array(decrypted)),
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error during decryption',
    };
  }
};
