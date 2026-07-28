import type { CurrencyInfo, Product } from '@cocartheadless/sdk';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { formatPrice } from '../../lib/format';
import { getImageUrl } from '../../lib/normalize';

interface ProductCardProps {
  product: Product;
  currency: CurrencyInfo | null;
}

export function ProductCard({ product, currency }: ProductCardProps) {
  const imageUrl = getImageUrl(product.images[0]);
  const onSale = product.prices.on_sale;
  const price = currency ? formatPrice(product.prices.price, currency) : product.prices.price;
  const regularPrice = currency
    ? formatPrice(product.prices.regular_price, currency)
    : product.prices.regular_price;

  return (
    <Link href={`/product/${product.slug}`} asChild>
      <Pressable className="w-1/2 p-2">
        <View className="overflow-hidden rounded-lg bg-gray-100">
          <Image
            source={imageUrl ? { uri: imageUrl } : undefined}
            style={{ aspectRatio: 1, width: '100%' }}
            contentFit="cover"
          />
        </View>
        <Text numberOfLines={2} className="mt-2 text-sm text-gray-900">
          {product.name}
        </Text>
        <View className="mt-1 flex-row items-center gap-2">
          <Text className={`text-sm font-medium ${onSale ? 'text-red-600' : 'text-gray-900'}`}>
            {price}
          </Text>
          {onSale ? (
            <Text className="text-xs text-gray-400 line-through">{regularPrice}</Text>
          ) : null}
        </View>
      </Pressable>
    </Link>
  );
}
