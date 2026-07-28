import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Text, View } from 'react-native';

import { Button } from '../../src/components/ui/Button';
import { useCart } from '../../src/features/shop/cart-provider';

export default function CheckoutSuccessScreen() {
  const router = useRouter();
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-white px-6">
      <Text className="text-2xl font-semibold text-gray-900">Order confirmed</Text>
      <Text className="text-center text-gray-500">
        Thanks for your order — you'll receive a confirmation email shortly.
      </Text>
      <Button onPress={() => router.replace('/')}>Continue shopping</Button>
    </View>
  );
}
