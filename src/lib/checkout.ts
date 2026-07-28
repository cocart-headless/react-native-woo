import { CHECKOUT_API_URL, WORDPRESS_URL } from './config';
import { cocartClient } from './cocart-client';

export interface CheckoutAddress {
  first_name: string;
  last_name: string;
  address_1: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  email: string;
  phone?: string;
}

export interface CreateOrderResult {
  payment_url: string;
}

// Order creation needs the WooCommerce consumer key/secret, which must
// never ship inside the app bundle — so it's delegated to next-woo's
// existing /api/checkout route (same server-authoritative contract the web
// app already uses: the route re-reads the cart itself from the cart key,
// never trusting client-submitted line items).
export async function createOrder(billing: CheckoutAddress): Promise<CreateOrderResult> {
  const cartKey = cocartClient.getCartKey();
  if (!cartKey) throw new Error('No active cart session.');

  const response = await fetch(CHECKOUT_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Cart-Key': cartKey,
    },
    body: JSON.stringify({ billing }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Failed to create order.');
  }

  return response.json();
}

export function isCheckoutSuccessUrl(url: string): boolean {
  return url.startsWith(`${WORDPRESS_URL.replace(/\/$/, '')}/checkout/success`) || url.includes('order-received');
}
