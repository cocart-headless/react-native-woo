import type { NormalizedAttribute } from './normalize';

// CoCart's addVariation() expects one `attribute_{slug}` entry per variable
// attribute the product defines — including attributes the shopper left on
// "Any <attribute>", which must be sent as an empty string rather than
// omitted (a documented fatal-error footgun on CoCart Starter if omitted).
//
// The value itself differs by attribute kind (confirmed live): global
// taxonomy attributes (`attribute_pa_*`) take the term slug, e.g. "blue";
// local/custom per-product attributes take the exact option label instead,
// e.g. "Yes" — sending a slug for a custom attribute is rejected server-side.
export function variationCartAttributes(
  variationAttributes: NormalizedAttribute[],
  selectedOptions: Record<string, string>,
): Record<string, string> {
  const attributes: Record<string, string> = {};
  for (const attr of variationAttributes) {
    const selectedSlug = selectedOptions[attr.key];
    if (!selectedSlug) {
      attributes[attr.key] = '';
      continue;
    }
    if (attr.isTaxonomy) {
      attributes[attr.key] = selectedSlug;
    } else {
      const option = attr.options.find((o) => o.slug === selectedSlug);
      attributes[attr.key] = option?.label ?? selectedSlug;
    }
  }
  return attributes;
}
