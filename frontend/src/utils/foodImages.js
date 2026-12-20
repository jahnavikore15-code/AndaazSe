const CATEGORY_IMAGES = {
  'Festive Sweet':
    'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=900&q=80',
  'Everyday Comfort':
    'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=80',
  Beverage:
    'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=900&q=80',
  'Heirloom Dish':
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
};

export const HERO_FOOD_IMAGE =
  'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=1200&q=80';

export const SPICE_CRAFT_IMAGE =
  'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=900&q=80';

export function getRecipeImage(category = '', title = '') {
  const lower = `${category} ${title}`.toLowerCase();
  if (lower.includes('chai') || lower.includes('tea') || lower.includes('beverage')) {
    return CATEGORY_IMAGES.Beverage;
  }
  if (lower.includes('halwa') || lower.includes('sweet') || lower.includes('kheer') || lower.includes('laddu')) {
    return CATEGORY_IMAGES['Festive Sweet'];
  }
  if (lower.includes('dal') || lower.includes('comfort') || lower.includes('khichdi')) {
    return CATEGORY_IMAGES['Everyday Comfort'];
  }
  return CATEGORY_IMAGES[category] || CATEGORY_IMAGES['Heirloom Dish'];
}
