import { Text, View } from 'react-native';

interface BadgeProps {
  children: string;
  tone?: 'neutral' | 'success' | 'danger';
}

const TONE_STYLES: Record<NonNullable<BadgeProps['tone']>, string> = {
  neutral: 'bg-gray-100 text-gray-700',
  success: 'bg-green-100 text-green-700',
  danger: 'bg-red-100 text-red-700',
};

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  const [bg, text] = TONE_STYLES[tone].split(' ');
  return (
    <View className={`self-start rounded-full px-2 py-0.5 ${bg}`}>
      <Text className={`text-xs font-medium ${text}`}>{children}</Text>
    </View>
  );
}
