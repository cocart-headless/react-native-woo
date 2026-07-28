import { useEffect, useRef, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
}

export function QuantityStepper({ quantity, onChange, min = 1, max }: QuantityStepperProps) {
  const [draft, setDraft] = useState(String(quantity));
  const isFocusedRef = useRef(false);

  // Keep the input in sync with external quantity changes (e.g. after the
  // debounced cart update round-trips), but don't clobber what the user is
  // actively typing.
  useEffect(() => {
    if (!isFocusedRef.current) setDraft(String(quantity));
  }, [quantity]);

  const commit = () => {
    const parsed = parseInt(draft, 10);
    const clamped = Number.isFinite(parsed)
      ? Math.min(max ?? Infinity, Math.max(min, parsed))
      : quantity;
    setDraft(String(clamped));
    if (clamped !== quantity) onChange(clamped);
  };

  return (
    <View className="flex-row items-center rounded-lg border border-gray-300">
      <Pressable
        onPress={() => onChange(Math.max(min, quantity - 1))}
        className="h-10 w-10 items-center justify-center active:bg-gray-50"
      >
        <Text className="text-lg text-gray-900">−</Text>
      </Pressable>
      <TextInput
        value={draft}
        onChangeText={setDraft}
        onFocus={() => {
          isFocusedRef.current = true;
        }}
        onBlur={() => {
          isFocusedRef.current = false;
          commit();
        }}
        onSubmitEditing={commit}
        keyboardType="number-pad"
        returnKeyType="done"
        selectTextOnFocus
        className="w-10 text-center text-base text-gray-900"
      />
      <Pressable
        onPress={() => onChange(max ? Math.min(max, quantity + 1) : quantity + 1)}
        className="h-10 w-10 items-center justify-center active:bg-gray-50"
      >
        <Text className="text-lg text-gray-900">+</Text>
      </Pressable>
    </View>
  );
}
