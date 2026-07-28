import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { StorageInterface } from '@cocartheadless/sdk';

// expo-secure-store's web shim doesn't implement the full native surface
// SecureStore.getItemAsync() depends on (throws
// "getValueWithKeyAsync is not a function"). Web isn't a shipped target for
// this app, but browser-based local verification still needs a working
// adapter, so localStorage is used there; iOS/Android keep the Keychain /
// EncryptedSharedPreferences-backed SecureStore.
const webStorage: StorageInterface = {
  get: (key) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(key)),
  set: (key, value) => {
    if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
  },
  delete: (key) => {
    if (typeof localStorage !== 'undefined') localStorage.removeItem(key);
  },
};

const nativeStorage: StorageInterface = {
  get: (key) => SecureStore.getItemAsync(key),
  set: (key, value) => SecureStore.setItemAsync(key, value),
  delete: (key) => SecureStore.deleteItemAsync(key),
};

export const secureStorage: StorageInterface = Platform.OS === 'web' ? webStorage : nativeStorage;
