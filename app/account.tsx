import { Redirect, useRouter } from 'expo-router';
import { ActivityIndicator, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '../src/components/ui/Button';
import { useAuth } from '../src/features/shop/auth-provider';

export default function AccountScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, isAuthenticated, isLoading, logout } = useAuth();

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  return (
    <View className="flex-1 gap-4 bg-white px-6" style={{ paddingTop: insets.top + 24 }}>
      <Text className="text-2xl font-semibold text-gray-900">{user?.display_name}</Text>
      <Text className="text-gray-500">{user?.email}</Text>
      <Button
        variant="outline"
        onPress={async () => {
          await logout();
          router.replace('/');
        }}
      >
        Log out
      </Button>
    </View>
  );
}
