import { ActivityIndicator, Pressable, Text, type PressableProps } from 'react-native';

interface ButtonProps extends Omit<PressableProps, 'children'> {
  children: string;
  variant?: 'primary' | 'secondary' | 'outline';
  loading?: boolean;
}

const VARIANT_STYLES: Record<NonNullable<ButtonProps['variant']>, { container: string; text: string }> = {
  primary: { container: 'bg-gray-900 active:bg-gray-700', text: 'text-white' },
  secondary: { container: 'bg-gray-100 active:bg-gray-200', text: 'text-gray-900' },
  outline: { container: 'border border-gray-300 active:bg-gray-50', text: 'text-gray-900' },
};

export function Button({
  children,
  variant = 'primary',
  loading,
  disabled,
  className,
  ...props
}: ButtonProps) {
  const styles = VARIANT_STYLES[variant];
  return (
    <Pressable
      disabled={disabled || loading}
      className={`items-center justify-center rounded-lg px-4 py-3 ${styles.container} ${
        disabled || loading ? 'opacity-50' : ''
      } ${className ?? ''}`}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? '#fff' : '#111827'} />
      ) : (
        <Text className={`text-base font-medium ${styles.text}`}>{children}</Text>
      )}
    </Pressable>
  );
}
