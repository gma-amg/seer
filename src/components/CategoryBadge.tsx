import React from 'react';
import { Tag } from '@/components/ui/Tag';
import { COLLECTION_META } from '@/theme/categories';
import { ReelCategory } from '@/types/reel';

interface CategoryBadgeProps {
  category: ReelCategory;
}

export function CategoryBadge({ category }: CategoryBadgeProps) {
  return <Tag label={COLLECTION_META[category].singular} category={category} />;
}
