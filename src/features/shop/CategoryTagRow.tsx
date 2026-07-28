import { useQuery } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';

import { getCategories } from '../../lib/products';
import { useWebDragScroll } from '../../lib/useWebDragScroll';

interface CategoryTagRowProps {
  /** Slug of the category currently being viewed, highlighted if present. */
  activeSlug?: string;
}

export function CategoryTagRow({ activeSlug }: CategoryTagRowProps) {
  const { data: categories } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });
  const { ref: scrollRef, webDragHandlers } = useWebDragScroll();

  if (!categories || categories.length === 0) return null;

  return (
    <ScrollView
      ref={scrollRef}
      horizontal
      showsHorizontalScrollIndicator={false}
      className="h-14 flex-none"
      contentContainerClassName="items-center gap-2 px-4 py-2"
      {...webDragHandlers}
    >
      {categories.map((category) => {
        const isActive = category.slug === activeSlug;
        return (
          <Link key={category.id} href={`/product-category/${category.slug}`} asChild>
            <Pressable
              className={`rounded-full border px-3 py-1.5 active:bg-gray-50 ${
                isActive ? 'border-gray-900 bg-gray-900' : 'border-gray-300'
              }`}
            >
              <Text className={`text-sm ${isActive ? 'text-white' : 'text-gray-700'}`}>
                {category.name}
              </Text>
            </Pressable>
          </Link>
        );
      })}
    </ScrollView>
  );
}
