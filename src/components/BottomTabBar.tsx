import { Ionicons } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useCart } from '../features/shop/cart-provider';

interface TabDef {
  href: '/' | '/browse' | '/cart' | '/account';
  // Route stays "account" for semantics; the visible label is "You" so it
  // can be localized independently of the route name.
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const TABS: TabDef[] = [
  { href: '/', label: 'Home', icon: 'home-outline' },
  { href: '/browse', label: 'Browse', icon: 'grid-outline' },
  { href: '/cart', label: 'Cart', icon: 'cart-outline' },
  { href: '/account', label: 'You', icon: 'person-outline' },
];

// Rendered once by the root layout, as a sibling of the route Stack rather
// than inside it, so it stays visible on every screen — product detail,
// login, checkout — regardless of how deep the Stack has pushed.
export function BottomTabBar() {
  const insets = useSafeAreaInsets();
  const pathname = usePathname();
  const router = useRouter();
  const { itemCount } = useCart();

  return (
    <View
      className="flex-row border-t border-gray-200 bg-white"
      style={{ paddingBottom: insets.bottom }}
    >
      {TABS.map((tab) => {
        const isActive = tab.href === '/' ? pathname === '/' : pathname.startsWith(tab.href);
        const color = isActive ? '#111827' : '#9CA3AF';
        return (
          <Pressable
            key={tab.href}
            onPress={() => router.navigate(tab.href)}
            className="flex-1 items-center gap-0.5 py-2"
          >
            <View>
              <Ionicons name={tab.icon} size={24} color={color} />
              {tab.href === '/cart' && itemCount > 0 ? (
                <View className="absolute -right-2 -top-1 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1">
                  <Text className="text-[10px] font-semibold text-white">{itemCount}</Text>
                </View>
              ) : null}
            </View>
            <Text className="text-xs" style={{ color }}>
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
