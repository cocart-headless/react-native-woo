import type { ProductVariation } from '@cocartheadless/sdk';
import { useQuery } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';

import { Badge } from '../../src/components/ui/Badge';
import { Button } from '../../src/components/ui/Button';
import { QuantityStepper } from '../../src/components/ui/QuantityStepper';
import { useCart } from '../../src/features/shop/cart-provider';
import { ProductCard } from '../../src/features/shop/ProductCard';
import { formatPrice } from '../../src/lib/format';
import {
  getImageUrl,
  getProductAttributes,
  getRelatedProductIds,
  getVariationAttributeSlug,
} from '../../src/lib/normalize';
import { getProductBySlug, getProductsByIds, getProductVariations } from '../../src/lib/products';
import { variationCartAttributes } from '../../src/lib/variations';

export default function ProductDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { currency, addToCart, addVariation } = useCart();
  const [quantity, setQuantity] = useState(1);
  // Keyed by attribute `key` (e.g. "attribute_pa_color"), value is the
  // option slug (e.g. "blue"), not the display label.
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => getProductBySlug(slug),
  });

  const isVariable = product?.type === 'variable';
  const attributes = useMemo(() => (product ? getProductAttributes(product) : []), [product]);
  const variationAttributes = attributes.filter((attr) => attr.isVariation);

  const { data: variations } = useQuery({
    queryKey: ['product-variations', product?.id],
    queryFn: () => getProductVariations(product!.id),
    enabled: isVariable && !!product,
  });

  const selectedVariation = useMemo<ProductVariation | undefined>(() => {
    if (!variations) return undefined;
    return variations.find((variation) =>
      variationAttributes.every((attr) => {
        const chosen = selectedOptions[attr.key];
        const value = getVariationAttributeSlug(variation, attr.key);
        // An empty value on the variation means "any" for that attribute.
        return !chosen || !value || value === chosen;
      }),
    );
  }, [variations, variationAttributes, selectedOptions]);

  const relatedIds = useMemo(() => (product ? getRelatedProductIds(product) : []), [product]);

  const { data: relatedProducts } = useQuery({
    queryKey: ['products', 'related', relatedIds],
    queryFn: () => getProductsByIds(relatedIds),
    enabled: relatedIds.length > 0,
  });

  if (isLoading || !product) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator />
      </View>
    );
  }

  const activePrices = selectedVariation?.prices ?? product.prices;
  const canAddToCart = !isVariable || !!selectedVariation;
  const imageUrl = getImageUrl(selectedVariation?.images?.[0] ?? product.images[0]);

  const handleAddToCart = async () => {
    setIsAdding(true);
    setAdded(false);
    try {
      if (isVariable && selectedVariation) {
        const attributePayload = variationCartAttributes(variationAttributes, selectedOptions);
        await addVariation(selectedVariation.id, quantity, attributePayload);
      } else {
        await addToCart(product.id, quantity);
      }
      setAdded(true);
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <Image
        source={imageUrl ? { uri: imageUrl } : undefined}
        style={{ width: '100%', aspectRatio: 1 }}
        contentFit="cover"
      />
      <View className="gap-3 p-4">
        <Text className="text-xl font-semibold text-gray-900">{product.name}</Text>
        <View className="flex-row items-center gap-2">
          <Text className={`text-lg font-medium ${activePrices.on_sale ? 'text-red-600' : 'text-gray-900'}`}>
            {formatPrice(activePrices.price, currency ?? DEFAULT_CURRENCY)}
          </Text>
          {activePrices.on_sale ? (
            <Text className="text-sm text-gray-400 line-through">
              {formatPrice(activePrices.regular_price, currency ?? DEFAULT_CURRENCY)}
            </Text>
          ) : null}
          {product.stock.stock_status !== 'instock' ? (
            <Badge tone="danger">Out of stock</Badge>
          ) : null}
        </View>

        {variationAttributes.map((attr) => (
          <View key={attr.key} className="gap-2">
            <Text className="text-sm font-medium text-gray-700">{attr.name}</Text>
            <View className="flex-row flex-wrap gap-2">
              {attr.options.map((option) => {
                const isSelected = selectedOptions[attr.key] === option.slug;
                return (
                  <Text
                    key={option.slug}
                    onPress={() =>
                      setSelectedOptions((prev) => ({ ...prev, [attr.key]: option.slug }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-sm ${
                      isSelected
                        ? 'border-gray-900 bg-gray-900 text-white'
                        : 'border-gray-300 text-gray-700'
                    }`}
                  >
                    {option.label}
                  </Text>
                );
              })}
            </View>
          </View>
        ))}

        <View className="flex-row items-center justify-between pt-2">
          <QuantityStepper quantity={quantity} onChange={setQuantity} />
          <Button
            onPress={handleAddToCart}
            loading={isAdding}
            disabled={!canAddToCart || product.stock.stock_status !== 'instock'}
            className="flex-1 ml-3"
          >
            {added ? 'Added to cart' : 'Add to cart'}
          </Button>
        </View>

        <Text className="pt-4 text-sm leading-5 text-gray-600">{product.short_description}</Text>
      </View>

      {relatedProducts && relatedProducts.length > 0 ? (
        <View className="gap-3 border-t border-gray-100 p-4">
          <Text className="text-lg font-medium text-gray-900">Related products</Text>
          <View className="flex-row flex-wrap">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} currency={currency} />
            ))}
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const DEFAULT_CURRENCY = {
  currency_code: 'USD',
  currency_symbol: '$',
  currency_minor_unit: 2,
  currency_decimal_separator: '.',
  currency_thousand_separator: ',',
  currency_prefix: '$',
  currency_suffix: '',
};
