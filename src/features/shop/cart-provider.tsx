import type { CartItem, CartTotals, CurrencyInfo } from '@cocartheadless/sdk';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';

import { cocartClient, ensureSessionRestored } from '../../lib/cocart-client';
import { normalizeNotices } from '../../lib/normalize';

interface CartContextValue {
  items: CartItem[];
  totals: CartTotals | null;
  currency: CurrencyInfo | null;
  itemCount: number;
  isLoading: boolean;
  notices: string[];
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  addVariation: (
    variationId: number,
    quantity: number,
    attributes: Record<string, string>,
  ) => Promise<void>;
  updateQuantity: (itemKey: string, quantity: number) => void;
  removeItem: (itemKey: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getDisplayQuantity: (itemKey: string, actualQuantity: number) => number;
  isItemPending: (itemKey: string) => boolean;
}

const CartContext = createContext<CartContextValue | null>(null);

const QUANTITY_DEBOUNCE_MS = 500;

export function CartProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [totals, setTotals] = useState<CartTotals | null>(null);
  const [currency, setCurrency] = useState<CurrencyInfo | null>(null);
  const [itemCount, setItemCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [notices, setNotices] = useState<string[]>([]);

  // Ref (not state) so rapid taps on a quantity stepper coalesce into one
  // request instead of firing on every render — ported from next-woo's
  // pendingQuantitiesRef pattern.
  const pendingQuantitiesRef = useRef<Map<string, number>>(new Map());
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [pendingKeys, setPendingKeys] = useState<Set<string>>(new Set());

  const applyCartResponse = useCallback((response: {
    getItems: () => CartItem[];
    getTotals: () => CartTotals;
    getCurrency: () => CurrencyInfo;
    getItemCount: () => number;
    toObject: () => unknown;
  }) => {
    setItems(response.getItems());
    setTotals(response.getTotals());
    setCurrency(response.getCurrency());
    setItemCount(response.getItemCount());
    const raw = response.toObject() as { notices?: unknown };
    setNotices(normalizeNotices(raw.notices));
  }, []);

  const refreshCart = useCallback(async () => {
    setIsLoading(true);
    try {
      await ensureSessionRestored();
      const response = await cocartClient.cart().get();
      applyCartResponse(response);
    } catch (error) {
      // A stale authenticated cart_key surviving a logout produces an
      // AuthenticationError on the next cart read — recover by dropping the
      // session and retrying as a guest, same recovery path as next-woo.
      if (error instanceof Error && error.name === 'AuthenticationError') {
        await cocartClient.clearSession();
        try {
          const response = await cocartClient.cart().get();
          applyCartResponse(response);
        } catch {
          // Store degrades to an empty cart rather than crashing the screen.
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [applyCartResponse]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback(
    async (productId: number, quantity = 1) => {
      const response = await cocartClient.cart().add(productId, quantity);
      applyCartResponse(response);
    },
    [applyCartResponse],
  );

  const addVariation = useCallback(
    async (variationId: number, quantity: number, attributes: Record<string, string>) => {
      const response = await cocartClient.cart().addVariation(variationId, quantity, attributes);
      applyCartResponse(response);
    },
    [applyCartResponse],
  );

  const flushPendingQuantities = useCallback(async () => {
    const pending = pendingQuantitiesRef.current;
    if (pending.size === 0) return;
    const entries = Array.from(pending.entries());
    pending.clear();
    try {
      const response = await cocartClient.cart().updateItems(
        entries.map(([item_key, quantity]) => ({ item_key, quantity })),
      );
      applyCartResponse(response);
    } finally {
      setPendingKeys(new Set(pendingQuantitiesRef.current.keys()));
    }
  }, [applyCartResponse]);

  const updateQuantity = useCallback(
    (itemKey: string, quantity: number) => {
      pendingQuantitiesRef.current.set(itemKey, quantity);
      setPendingKeys(new Set(pendingQuantitiesRef.current.keys()));

      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = setTimeout(() => {
        flushPendingQuantities();
      }, QUANTITY_DEBOUNCE_MS);
    },
    [flushPendingQuantities],
  );

  const removeItem = useCallback(
    async (itemKey: string) => {
      const response = await cocartClient.cart().removeItem(itemKey);
      applyCartResponse(response);
    },
    [applyCartResponse],
  );

  const clearCart = useCallback(async () => {
    const response = await cocartClient.cart().clear();
    applyCartResponse(response);
  }, [applyCartResponse]);

  const getDisplayQuantity = useCallback(
    (itemKey: string, actualQuantity: number) =>
      pendingQuantitiesRef.current.get(itemKey) ?? actualQuantity,
    [],
  );

  const isItemPending = useCallback((itemKey: string) => pendingKeys.has(itemKey), [pendingKeys]);

  return (
    <CartContext.Provider
      value={{
        items,
        totals,
        currency,
        itemCount,
        isLoading,
        notices,
        refreshCart,
        addToCart,
        addVariation,
        updateQuantity,
        removeItem,
        clearCart,
        getDisplayQuantity,
        isItemPending,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}
