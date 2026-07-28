export const WORDPRESS_URL = process.env.EXPO_PUBLIC_WORDPRESS_URL ?? '';

// The RN app has no server context of its own, so order creation (which
// requires WooCommerce consumer key/secret that must never ship in the app
// bundle) is delegated to next-woo's existing `/api/checkout` route.
export const CHECKOUT_API_URL =
  process.env.EXPO_PUBLIC_CHECKOUT_API_URL ?? `${WORDPRESS_URL.replace(/\/$/, '')}/api/checkout`;

if (__DEV__ && !WORDPRESS_URL) {
  console.warn(
    'EXPO_PUBLIC_WORDPRESS_URL is not set — set it in .env before running the app.',
  );
}
