import { useInfiniteQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDebounce } from 'use-debounce';

import { SearchBar } from '../src/components/ui/SearchBar';
import { CategoryTagRow } from '../src/features/shop/CategoryTagRow';
import { useCart } from '../src/features/shop/cart-provider';
import { ProductCard } from '../src/features/shop/ProductCard';
import { getProducts } from '../src/lib/products';

const PER_PAGE = 20;

export default function BrowseScreen() {
  const insets = useSafeAreaInsets();
  const { currency } = useCart();
  const { search: initialSearch } = useLocalSearchParams<{ search?: string }>();
  const [search, setSearch] = useState(initialSearch ?? '');
  const [debouncedSearch] = useDebounce(search, 300);

  const { data, isLoading, isFetchingNextPage, fetchNextPage, hasNextPage, refetch, isRefetching } =
    useInfiniteQuery({
      queryKey: ['products', { search: debouncedSearch }],
      queryFn: ({ pageParam }) =>
        getProducts(pageParam, PER_PAGE, debouncedSearch ? { search: debouncedSearch } : {}),
      initialPageParam: 1,
      getNextPageParam: (lastPage) =>
        lastPage.page < lastPage.totalPages ? lastPage.page + 1 : undefined,
    });

  const products = data?.pages.flatMap((page) => page.products) ?? [];

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      <View className="px-4 pb-2 pt-3">
        <SearchBar value={search} onChangeText={setSearch} />
      </View>
      <CategoryTagRow />
      {isLoading ? (
        <ActivityIndicator className="mt-10" />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => String(item.id)}
          numColumns={2}
          contentContainerClassName="px-2 pb-6"
          renderItem={({ item }) => <ProductCard product={item} currency={currency} />}
          onEndReachedThreshold={0.5}
          onEndReached={() => hasNextPage && fetchNextPage()}
          refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
          ListEmptyComponent={
            <Text className="mt-10 text-center text-gray-500">No products found.</Text>
          }
          ListFooterComponent={isFetchingNextPage ? <ActivityIndicator className="my-4" /> : null}
        />
      )}
    </View>
  );
}
