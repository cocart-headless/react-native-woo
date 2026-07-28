import { useQuery } from '@tanstack/react-query';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../src/components/ui/Button';
import { SearchBar } from '../src/components/ui/SearchBar';
import { useCart } from '../src/features/shop/cart-provider';
import { ProductCard } from '../src/features/shop/ProductCard';
import { getProducts } from '../src/lib/products';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { currency } = useCart();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => getProducts(1, 6, { orderby: 'date', order: 'desc' }),
  });

  const goToSearch = () => {
    if (!search.trim()) return;
    router.push({ pathname: '/browse', params: { search: search.trim() } });
  };

  return (
    <ScrollView className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="px-4 pb-2 pt-3">
        <SearchBar value={search} onChangeText={setSearch} onSubmitEditing={goToSearch} />
      </View>
      <View className="px-4 pb-2 pt-4">
        <Text className="text-2xl font-semibold text-gray-900">Welcome</Text>
        <Text className="mt-1 text-gray-500">Browse the latest products from the store.</Text>
        <Link href="/browse" asChild>
          <Button variant="outline" className="mt-4">
            Browse all products
          </Button>
        </Link>
      </View>
      <Text className="px-4 pb-2 pt-6 text-lg font-medium text-gray-900">New arrivals</Text>
      {isLoading ? (
        <ActivityIndicator className="mt-6" />
      ) : (
        <View className="flex-row flex-wrap px-2 pb-8">
          {data?.products.map((product) => (
            <ProductCard key={product.id} product={product} currency={currency} />
          ))}
        </View>
      )}
    </ScrollView>
  );
}
