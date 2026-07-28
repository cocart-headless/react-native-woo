import '../src/global.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { BottomTabBar } from '../src/components/BottomTabBar';
import { AuthProvider } from '../src/features/shop/auth-provider';
import { CartProvider } from '../src/features/shop/cart-provider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <CartProvider>
            <AuthProvider>
              {/* BottomTabBar is a sibling of the Stack, not a screen inside
                  it, so it stays visible on every route — product detail,
                  login, checkout — instead of disappearing whenever the
                  Stack pushes a screen outside a tab navigator. */}
              <View style={{ flex: 1 }}>
                <View style={{ flex: 1 }}>
                  <Stack screenOptions={{ headerShown: false }}>
                    <Stack.Screen name="index" />
                    <Stack.Screen name="browse" />
                    <Stack.Screen name="cart" />
                    <Stack.Screen name="account" />
                    <Stack.Screen name="product/[slug]" options={{ headerShown: true, title: '' }} />
                    <Stack.Screen name="product-category/[slug]" />
                    <Stack.Screen name="login" options={{ headerShown: true, title: 'Log in' }} />
                    <Stack.Screen
                      name="checkout/index"
                      options={{ headerShown: true, title: 'Checkout' }}
                    />
                    <Stack.Screen
                      name="checkout/payment"
                      options={{ headerShown: true, title: 'Payment' }}
                    />
                    <Stack.Screen
                      name="checkout/success"
                      options={{ headerShown: true, title: 'Order confirmed' }}
                    />
                  </Stack>
                </View>
                <BottomTabBar />
              </View>
            </AuthProvider>
          </CartProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
