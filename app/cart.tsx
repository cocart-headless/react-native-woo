import type { CartItem } from '@cocartheadless/sdk';
import { Image } from 'expo-image';
import { Link, useRouter } from 'expo-router';
import { FlatList, Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../src/components/ui/Button';
import { QuantityStepper } from '../src/components/ui/QuantityStepper';
import { useCart } from '../src/features/shop/cart-provider';
import { formatPrice } from '../src/lib/format';

export default function CartScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { items, totals, currency, isLoading, updateQuantity, removeItem, getDisplayQuantity } =
    useCart();

  if (!isLoading && items.length === 0) {
    return (
      <View
        className="flex-1 items-center justify-center gap-3 bg-white px-6"
        style={{ paddingTop: insets.top }}
      >
        <Text className="text-lg font-medium text-gray-900">Your cart is empty</Text>
        <Link href="/browse" asChild>
          <Button variant="outline">Browse products</Button>
        </Link>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.item_key}
        contentContainerClassName="px-4 pb-4"
        renderItem={({ item }: { item: CartItem }) => (
          <View className="flex-row gap-3 border-b border-gray-100 py-4">
            <Image
              source={item.featured_image ? { uri: item.featured_image } : undefined}
              style={{ width: 64, height: 64, borderRadius: 8 }}
              contentFit="cover"
            />
            <View className="flex-1 gap-2">
              <Text numberOfLines={2} className="text-sm font-medium text-gray-900">
                {item.name}
              </Text>
              <Text className="text-sm text-gray-500">
                {currency ? formatPrice(item.totals.total, currency) : item.totals.total}
              </Text>
              <View className="flex-row items-center justify-between">
                <QuantityStepper
                  quantity={getDisplayQuantity(item.item_key, item.quantity.value)}
                  min={item.quantity.minimum || 1}
                  max={item.quantity.maximum || undefined}
                  onChange={(q) => updateQuantity(item.item_key, q)}
                />
                <Pressable onPress={() => removeItem(item.item_key)}>
                  <Text className="text-sm text-red-600">Remove</Text>
                </Pressable>
              </View>
            </View>
          </View>
        )}
      />
      {totals ? (
        <View className="gap-3 border-t border-gray-100 px-4 py-4">
          <View className="flex-row justify-between">
            <Text className="text-base font-medium text-gray-900">Total</Text>
            <Text className="text-base font-semibold text-gray-900">
              {currency ? formatPrice(totals.total, currency) : totals.total}
            </Text>
          </View>
          <Button onPress={() => router.push('/checkout')}>Checkout</Button>
        </View>
      ) : null}
    </View>
  );
}
