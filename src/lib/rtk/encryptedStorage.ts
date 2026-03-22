import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import { getStorageSecretsAction } from "@app/app/actions/authActions";

const getOrGenerateSecrets = async () => {
  const secrets = await getStorageSecretsAction();
  if (!secrets || !secrets.secret || !secrets.salt) {
    throw new Error("Failed to fetch storage secrets via server action.");
  }
  return secrets;
};

const noopStorage = {
  getItem(_key: string) {
    return Promise.resolve(null);
  },
  setItem(_key: string, value: any) {
    return Promise.resolve(value);
  },
  removeItem(_key: string) {
    return Promise.resolve();
  },
};

const storage = typeof window !== "undefined" ? createWebStorage("local") : noopStorage;

let cachedKey: CryptoKey | null = null;

// Helper to convert ArrayBuffer to Base64 string
const bufferToBase64 = (buffer: ArrayBuffer): string => {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

// Helper to convert Base64 string to ArrayBuffer
const base64ToBuffer = (base64: string): ArrayBuffer => {
  const binary_string = atob(base64);
  const len = binary_string.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary_string.charCodeAt(i);
  }
  return bytes.buffer;
};

// Derive key using PBKDF2 with 100,000 iterations
const getDerivedKey = async (): Promise<CryptoKey> => {
  if (cachedKey) return cachedKey;

  const { secret, salt } = await getOrGenerateSecrets();

  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );

  cachedKey = await window.crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode(salt),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );

  return cachedKey;
};

const encryptedStorage = {
  getItem: async (key: string) => {
    try {
      const storedValue = await storage.getItem(key);
      if (!storedValue) return null;

      // Ensure Web Crypto API is available before proceeding
      if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
        return null;
      }

      let parsed;
      try {
        parsed = JSON.parse(storedValue);
      } catch (e) {
        // Fallback for old unencrypted data or old crypto-js data format
        console.warn(
          "Failed to parse encrypted payload JSON. Data might be corrupted or in old format."
        );
        return null; // Returning null will clear this specific redux-persist field on rehydrate
      }

      const { iv, data } = parsed;
      if (!iv || !data) {
        console.warn("Encrypted payload missing IV or Data segments.");
        return null;
      }

      const cryptoKey = await getDerivedKey();

      const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
          name: "AES-GCM",
          iv: base64ToBuffer(iv),
        },
        cryptoKey,
        base64ToBuffer(data)
      );

      const dec = new TextDecoder();
      return dec.decode(decryptedBuffer);
    } catch (error) {
      return null;
    }
  },
  setItem: async (key: string, value: any) => {
    try {
      if (typeof window === "undefined" || !window.crypto || !window.crypto.subtle) {
        return;
      }

      const cryptoKey = await getDerivedKey();

      // Recommendation: Use unique, random IVs for each encryption operation! (AES-GCM requires 12 bytes / 96 bits)
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const enc = new TextEncoder();

      const encryptedBuffer = await window.crypto.subtle.encrypt(
        {
          name: "AES-GCM",
          iv: iv,
        },
        cryptoKey,
        enc.encode(String(value))
      );

      // Recommendation: Store IV alongside encrypted data
      const payload = JSON.stringify({
        iv: bufferToBase64(iv.buffer),
        data: bufferToBase64(encryptedBuffer),
      });

      await storage.setItem(key, payload);
    } catch (error) {}
  },
  removeItem: async (key: string) => {
    await storage.removeItem(key);
  },
};

export default encryptedStorage;
