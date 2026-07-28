import type { CurrencyInfo } from '@cocartheadless/sdk';
import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState, type ComponentProps } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from 'react-native';
import { z } from 'zod';

import { Button } from '../../src/components/ui/Button';
import { Input } from '../../src/components/ui/Input';
import { useCart } from '../../src/features/shop/cart-provider';
import { createOrder } from '../../src/lib/checkout';
import { formatPrice } from '../../src/lib/format';

const schema = z.object({
  first_name: z.string().min(1, 'Required'),
  last_name: z.string().min(1, 'Required'),
  email: z.string().email('Enter a valid email'),
  address_1: z.string().min(1, 'Required'),
  city: z.string().min(1, 'Required'),
  state: z.string().min(1, 'Required'),
  postcode: z.string().min(1, 'Required'),
  country: z.string().min(2, 'Use a 2-letter country code'),
  phone: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function CheckoutScreen() {
  const router = useRouter();
  const { items, totals, currency } = useCart();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      address_1: '',
      city: '',
      state: '',
      postcode: '',
      country: '',
      phone: '',
    },
  });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    setIsSubmitting(true);
    try {
      const order = await createOrder(values);
      router.push({ pathname: '/checkout/payment', params: { url: order.payment_url } });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start checkout.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const field = (name: keyof FormValues, label: string, extra?: Partial<ComponentProps<typeof Input>>) => (
    <Controller
      control={control}
      name={name}
      render={({ field: f }) => (
        <Input
          label={label}
          value={f.value}
          onChangeText={f.onChange}
          error={errors[name]?.message}
          {...extra}
        />
      )}
    />
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1 bg-white">
      <ScrollView contentContainerClassName="gap-3 px-6 py-6">
        <Text className="text-xl font-semibold text-gray-900">Order overview</Text>
        <View className="gap-3 rounded-lg border border-gray-200 p-3">
          {items.map((item) => (
            <View key={item.item_key} className="flex-row items-center gap-3">
              <Image
                source={item.featured_image ? { uri: item.featured_image } : undefined}
                style={{ width: 40, height: 40, borderRadius: 6 }}
                contentFit="cover"
              />
              <Text numberOfLines={2} className="flex-1 text-sm text-gray-900">
                {item.name} × {item.quantity.value}
              </Text>
              <Text className="text-sm text-gray-900">
                {currency ? formatPrice(item.totals.total, currency) : item.totals.total}
              </Text>
            </View>
          ))}
          {totals ? (
            <View className="gap-1.5 border-t border-gray-100 pt-3">
              <OrderTotalRow label="Subtotal" amount={totals.subtotal} currency={currency} />
              {Number(totals.shipping_total) > 0 ? (
                <OrderTotalRow label="Shipping" amount={totals.shipping_total} currency={currency} />
              ) : null}
              {Number(totals.discount_total) > 0 ? (
                <OrderTotalRow label="Discount" amount={`-${totals.discount_total}`} currency={currency} />
              ) : null}
              {Number(totals.total_tax) > 0 ? (
                <OrderTotalRow label="Tax" amount={totals.total_tax} currency={currency} />
              ) : null}
              <View className="flex-row justify-between pt-1">
                <Text className="text-base font-semibold text-gray-900">Total</Text>
                <Text className="text-base font-semibold text-gray-900">
                  {currency ? formatPrice(totals.total, currency) : totals.total}
                </Text>
              </View>
            </View>
          ) : null}
        </View>

        <Text className="pt-2 text-xl font-semibold text-gray-900">Shipping address</Text>
        {field('first_name', 'First name')}
        {field('last_name', 'Last name')}
        {field('email', 'Email', { autoCapitalize: 'none', keyboardType: 'email-address' })}
        {field('address_1', 'Address')}
        {field('city', 'City')}
        {field('state', 'State / Province')}
        {field('postcode', 'Postcode')}
        {field('country', 'Country (e.g. US)', { autoCapitalize: 'characters', maxLength: 2 })}
        {field('phone', 'Phone (optional)', { keyboardType: 'phone-pad' })}
        {error ? <Text className="text-sm text-red-600">{error}</Text> : null}
        <Button onPress={handleSubmit(onSubmit)} loading={isSubmitting} className="mt-2">
          Continue to payment
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function OrderTotalRow({
  label,
  amount,
  currency,
}: {
  label: string;
  amount: string;
  currency: CurrencyInfo | null;
}) {
  return (
    <View className="flex-row justify-between">
      <Text className="text-sm text-gray-500">{label}</Text>
      <Text className="text-sm text-gray-700">
        {currency ? formatPrice(amount, currency) : amount}
      </Text>
    </View>
  );
}
