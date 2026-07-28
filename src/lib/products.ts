import type {
  Product,
  ProductCategory,
  ProductListParams,
  ProductReview,
  ProductVariation,
} from '@cocartheadless/sdk';

import { cocartClient } from './cocart-client';

export interface ProductFilters {
  category?: string;
  tag?: string;
  search?: string;
  orderby?: ProductListParams['orderby'];
  order?: ProductListParams['order'];
  min_price?: number;
  max_price?: number;
}

export interface ProductPage {
  products: Product[];
  page: number;
  totalPages: number;
}

// The list/category endpoints on this CoCart plugin version wrap results as
// `{ products, page, total_pages, total_products }` rather than returning a
// bare array — confirmed against the live store, contradicts the SDK's
// declared `Product[]` return type for `.toObject()`.
function unwrapProductList(raw: unknown): Product[] {
  if (Array.isArray(raw)) return raw as Product[];
  if (raw && typeof raw === 'object' && Array.isArray((raw as { products?: unknown }).products)) {
    return (raw as { products: Product[] }).products;
  }
  return [];
}

export async function getProducts(
  page: number,
  perPage: number,
  filters: ProductFilters = {},
): Promise<ProductPage> {
  const response = await cocartClient.products().all({
    page,
    per_page: perPage,
    ...filters,
  });
  return {
    products: unwrapProductList(response.toObject()),
    page,
    totalPages: response.getTotalPages() ?? page,
  };
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const response = await cocartClient.products().findBySlug(slug);
  return response.toObject() as Product;
}

export async function getProductVariations(productId: number): Promise<ProductVariation[]> {
  const response = await cocartClient.products().variations(productId);
  return response.toObject() as ProductVariation[];
}

export async function getProductReviews(productId: number): Promise<ProductReview[]> {
  const response = await cocartClient.products().productReviews(productId);
  return response.toObject() as ProductReview[];
}

export async function getCategories(): Promise<ProductCategory[]> {
  const response = await cocartClient.products().categories();
  return response.toObject() as ProductCategory[];
}

// Related/upsell/cross-sell entries only carry {id, name, permalink, price}
// (no image, no sale price) — the full product data needed for a proper
// card is fetched in one batched request via `include`, confirmed working
// against the live store (`?include=135,142` returns both full products).
export async function getProductsByIds(ids: number[]): Promise<Product[]> {
  if (ids.length === 0) return [];
  const response = await cocartClient.products().all({ include: ids.join(',') });
  return unwrapProductList(response.toObject());
}
