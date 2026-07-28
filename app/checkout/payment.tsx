import { useLocalSearchParams, useRouter } from 'expo-router';
import { ActivityIndicator, View } from 'react-native';
import WebView, { type WebViewNavigation } from 'react-native-webview';

import { isCheckoutSuccessUrl } from '../../src/lib/checkout';

export default function CheckoutPaymentScreen() {
  const { url } = useLocalSearchParams<{ url: string }>();
  const router = useRouter();

  const handleNavigationStateChange = (navState: WebViewNavigation) => {
    if (isCheckoutSuccessUrl(navState.url)) {
      router.replace('/checkout/success');
    }
  };

  return (
    <View className="flex-1 bg-white">
      <WebView
        source={{ uri: url }}
        onNavigationStateChange={handleNavigationStateChange}
        startInLoadingState
        renderLoading={() => (
          <View className="absolute inset-0 items-center justify-center">
            <ActivityIndicator />
          </View>
        )}
      />
    </View>
  );
}
