import type { Product, ProductImage, ProductVariation } from '@cocartheadless/sdk';

// Verified against the live CoCart Starter response on the demo store
// (next-wp.instawp.xyz) — the SDK's own declared types do not match the
// wire shape here, same trap next-woo's lib/cocart.ts documents. Every
// helper below is derived from an actual API response, not the .d.ts.

/**
 * `ProductImage.src` is a WP image-size map (`{ thumbnail, medium, full,
 * woocommerce_thumbnail, ... }`), not a plain URL string as the SDK types
 * declare.
 */
export function getImageUrl(
  image: ProductImage | undefined,
  preferredSizes: string[] = ['woocommerce_thumbnail', 'medium', 'large', 'full'],
): string | undefined {
  if (!image) return undefined;
  const src = image.src as unknown;
  if (typeof src === 'string') return src;
  if (src && typeof src === 'object') {
    const sizes = src as Record<string, string>;
    for (const size of preferredSizes) {
      if (sizes[size]) return sizes[size];
    }
    return Object.values(sizes)[0];
  }
  return undefined;
}

export interface NormalizedAttributeOption {
  slug: string;
  label: string;
}

export interface NormalizedAttribute {
  /** e.g. "attribute_pa_color" — the key CoCart expects back in addVariation(). */
  key: string;
  name: string;
  isVariation: boolean;
  /**
   * Global (taxonomy, `pa_`-prefixed) attributes are matched by term slug in
   * addVariation(); local/custom per-product attributes have no taxonomy
   * term, so the server instead expects the exact option label back —
   * confirmed live: `attribute_pa_color: 'blue'` succeeds, but the
   * corresponding custom `attribute_logo` requires the label `'Yes'`, not
   * a slug — sending a slug for a custom attribute fails validation
   * server-side ("Invalid value posted for Logo").
   */
  isTaxonomy: boolean;
  options: NormalizedAttributeOption[];
}

/**
 * `Product.attributes` is an empty array when the product has none, but an
 * object keyed by `attribute_{slug}` (each value `{ id, name,
 * used_for_variation, options: { slug: label } }`) when it does — not the
 * flat `ProductAttribute[]` the SDK types declare.
 */
export function getProductAttributes(product: Product): NormalizedAttribute[] {
  const raw = product.attributes as unknown;
  if (!raw) return [];

  const entries: Array<[string, Record<string, unknown>]> = Array.isArray(raw)
    ? (raw as Array<Record<string, unknown>>).map((attr) => [
        `attribute_${(attr.slug as string) ?? (attr.name as string)}`,
        attr,
      ])
    : Object.entries(raw as Record<string, Record<string, unknown>>);

  return entries.map(([key, attr]) => {
    const rawOptions = attr.options;
    let options: NormalizedAttributeOption[];
    if (Array.isArray(rawOptions)) {
      options = (rawOptions as string[]).map((option) => ({
        slug: option,
        label: option.trim(),
      }));
    } else if (rawOptions && typeof rawOptions === 'object') {
      options = Object.entries(rawOptions as Record<string, string>).map(([slug, label]) => ({
        slug,
        label: label.trim(),
      }));
    } else {
      options = [];
    }
    return {
      key,
      name: String(attr.name ?? key),
      isVariation: Boolean(attr.used_for_variation ?? attr.variation ?? false),
      isTaxonomy: key.startsWith('attribute_pa_'),
      options,
    };
  });
}

/**
 * Cart response `notices` come back keyed by type (`{ success: [...], error:
 * [...] }`) on this store, not the flat array the SDK types declare for
 * `CartResponse.notices` / `Response.getNotices()`.
 */
export function normalizeNotices(raw: unknown): string[] {
  if (Array.isArray(raw)) {
    return raw.map((n) => (typeof n === 'string' ? n : JSON.stringify(n)));
  }
  if (raw && typeof raw === 'object') {
    return Object.values(raw as Record<string, unknown>).flatMap((group) =>
      Array.isArray(group) ? group.map((n) => (typeof n === 'string' ? n : JSON.stringify(n))) : [],
    );
  }
  return [];
}

/**
 * `ProductVariation.attributes[key]` is `{ id, name, option: { slug: label
 * } }` (a single-entry option map), not a plain string as the SDK types
 * declare.
 */
export function getVariationAttributeSlug(
  variation: ProductVariation,
  key: string,
): string | undefined {
  const raw = (variation.attributes as unknown as Record<string, unknown>)?.[key];
  if (raw == null) return undefined;
  if (typeof raw === 'string') return raw || undefined;
  if (raw && typeof raw === 'object') {
    const option = (raw as Record<string, unknown>).option;
    if (option && typeof option === 'object') {
      return Object.keys(option as Record<string, string>)[0];
    }
    if (typeof option === 'string') return option || undefined;
  }
  return undefined;
}

/**
 * `Product.related` (and `.upsells` / `.cross_sells`) entries are a
 * lightweight shape — `{ id, name, permalink, price, add_to_cart, rest_url
 * }` — not the full `Product`, with no image or sale/regular price
 * breakdown. Only the ids are pulled out here; the caller re-fetches full
 * `Product` records for them (via `getProductsByIds`) to get images and
 * sale pricing for a proper card.
 */
export function getRelatedProductIds(product: Product): number[] {
  const raw = (product as unknown as { related?: unknown }).related;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => Number((entry as Record<string, unknown>).id))
    .filter((id) => Number.isFinite(id));
}
