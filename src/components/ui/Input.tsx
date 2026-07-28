import { forwardRef } from 'react';
import { Text, TextInput, View, type TextInputProps } from 'react-native';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export const Input = forwardRef<TextInput, InputProps>(({ label, error, className, ...props }, ref) => (
  <View className="gap-1.5">
    {label ? <Text className="text-sm font-medium text-gray-700">{label}</Text> : null}
    <TextInput
      ref={ref}
      placeholderTextColor="#9CA3AF"
      className={`rounded-lg border px-3 py-3 text-base text-gray-900 ${
        error ? 'border-red-500' : 'border-gray-300'
      } ${className ?? ''}`}
      {...props}
    />
    {error ? <Text className="text-xs text-red-500">{error}</Text> : null}
  </View>
));
Input.displayName = 'Input';
