# react-native-woo

A React Native (Expo) storefront for a headless WooCommerce store, built on top of [CoCart](https://cocart.dev/).

> **Status:** this is a working example of CoCart in progress — functional end-to-end against a live store, but still evolving. See [Known limitations](#known-limitations) below.

## Features

- Browse products with search, category filters, and infinite scroll
- Product detail with variation selection (color/size/etc.), related products, image gallery
- Cart with debounced quantity editing, persisted server-side via CoCart's session cart
- Checkout: address form → order overview → WooCommerce-hosted payment in an in-app WebView → confirmation
- Login via CoCart JWT auth, with a minimal account screen
- Persistent bottom tab bar (Home / Browse / Cart / You) shown on every screen, including product detail, login, and checkout

## Tech stack

- [Expo](https://expo.dev/) + [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routing)
- [`@cocartheadless/sdk`](https://www.npmjs.com/package/@cocartheadless/sdk) for the CoCart REST API (cart, products, JWT auth)
- [TanStack Query](https://tanstack.com/query) for data fetching/caching
- [NativeWind](https://www.nativewind.dev/) (Tailwind CSS for React Native)
- `react-hook-form` + `zod` for forms
- `expo-secure-store` for persisting the cart key and auth tokens (Keychain / EncryptedSharedPreferences)
- `react-native-webview` for the WooCommerce-hosted payment step

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env` and set your store's URL:

```bash
cp .env.example .env
```

```env
EXPO_PUBLIC_WORDPRESS_URL="https://your-wordpress-site.com"
```

| Variable | Required | Description |
| --- | --- | --- |
| `EXPO_PUBLIC_WORDPRESS_URL` | Yes | The WooCommerce/CoCart store's base URL. |
| `EXPO_PUBLIC_CHECKOUT_API_URL` | No | Overrides where checkout order creation is posted. Defaults to `<WORDPRESS_URL>/api/checkout`. See [Checkout backend](#checkout-backend) below. |

### 3. Run the app

```bash
npx expo start          # then press i / a / w, or scan the QR code with Expo Go
npx expo start --ios
npx expo start --android
npx expo start --web    # useful for quick UI iteration; not a shipped target
```

## Checkout backend

Creating a WooCommerce order requires a `WC_CONSUMER_KEY` / `WC_CONSUMER_SECRET` pair, which must never ship inside a mobile app bundle. This app doesn't create orders itself — it posts the shopper's address to `POST <EXPO_PUBLIC_CHECKOUT_API_URL>` (defaulting to `next-woo`'s existing `/api/checkout` route, deployed separately) with the CoCart `X-Cart-Key` header. That route re-reads the cart server-side, creates an unpaid order, and returns a `payment_url`, which is opened in-app via WebView. This means checkout depends on that backend being deployed and reachable — it's an operational dependency, not something this app can do on its own.

## Project structure

```
app/                        Expo Router screens (file-based routing)
  index.tsx                 Home
  browse.tsx                Product listing (search + category filters + infinite scroll)
  cart.tsx                  Cart
  account.tsx                Account (redirects to /login if signed out)
  product/[slug].tsx        Product detail
  product-category/[slug].tsx
  login.tsx
  checkout/                 Address form → payment WebView → confirmation
  _layout.tsx                Root layout: providers, Stack, persistent bottom tab bar

src/
  components/               Shared UI (Button, Input, SearchBar, BottomTabBar, ...)
  features/shop/            Cart/auth providers, ProductCard, CategoryTagRow
  lib/
    cocart-client.ts        Singleton CoCart SDK client (SecureStore-backed)
    products.ts             Product/category query functions
    normalize.ts            Fixes for CoCart response shapes that don't match the SDK's declared types (see below)
    checkout.ts             Order creation against the checkout backend
    format.ts               Currency formatting
```

## Known limitations

- No wishlist, order history, or blog/CMS content (matches `next-woo`'s current scope)
- Checkout order creation has not been tested end-to-end against a store with live WooCommerce REST API credentials configured
- Web (`expo start --web`) is used for local UI verification only, not a shipped target
