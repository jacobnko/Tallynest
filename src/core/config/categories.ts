// 지출 카테고리 enum과 표시용 메타(라벨·색상·아이콘 글리프)를 정의
import { colors } from '@/core/theme/tokens';

export const CATEGORIES = ['food', 'transport', 'bills', 'shopping', 'other'] as const;
export type Category = (typeof CATEGORIES)[number];

export interface CategoryMeta {
  label: string;
  color: string;
  /** Simple glyph used until the designed icon set lands. */
  glyph: string;
}

export const CATEGORY_META: Record<Category, CategoryMeta> = {
  food: { label: 'Food', color: colors.navyPrimary, glyph: '🍽' },
  transport: { label: 'Transport', color: colors.blueBright, glyph: '🚌' },
  bills: { label: 'Bills', color: colors.navyDeepest, glyph: '🧾' },
  shopping: { label: 'Shopping', color: colors.info, glyph: '🛍' },
  other: { label: 'Other', color: colors.ink65, glyph: '📌' },
};
