import { CoCart } from '@cocartheadless/sdk';

import { WORDPRESS_URL } from './config';
import { secureStorage } from './secure-storage';

// Single client instance shared by CartProvider and AuthProvider so cart
// identity and auth state stay consistent, mirroring next-woo's
// lib/cocart-client.ts singleton pattern.
export const cocartClient = new CoCart(WORDPRESS_URL, {
  storage: secureStorage,
});

let restoreSessionPromise: Promise<void> | null = null;

// Cart key + JWT/refresh tokens live in SecureStore (async), so they must be
// restored into the client once before first use. Memoized so every screen
// mounting on cold start doesn't race to restore concurrently.
export function ensureSessionRestored(): Promise<void> {
  if (!restoreSessionPromise) {
    restoreSessionPromise = Promise.all([
      cocartClient.restoreSession(),
      cocartClient.jwt().restoreTokensFromStorage(),
    ]).then(() => undefined);
  }
  return restoreSessionPromise;
}
