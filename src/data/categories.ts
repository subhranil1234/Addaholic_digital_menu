export type BrandId = 'addaholic-cafe' | 'bakeaholic-bakery';

export interface BrandMeta {
  id: BrandId;
  name: string;
  shortName: string;
  tagline: string;
  accentLabel: string;
  description: string;
}

export interface CategoryAddOn {
  id: string;
  name: string;
  price: number;
}

export interface CategoryMeta {
  id: string;
  brand: BrandId;
  name: string;
  subtitle?: string;
  note?: string;
  addOns?: CategoryAddOn[];
  isPreorderSection?: boolean;
  order: number;
}

export const BRANDS: Record<BrandId, BrandMeta> = {
  'addaholic-cafe': {
    id: 'addaholic-cafe',
    name: 'Addaholic Café',
    shortName: 'Addaholic',
    tagline: 'Chai, snacks & endless adda',
    accentLabel: 'The Adda Kitchen',
    description: 'Steaming masala chai, crispy momos, cheesy pizzas, burgers & freshly cooked bites.',
  },
  'bakeaholic-bakery': {
    id: 'bakeaholic-bakery',
    name: 'Bakeaholic Bakery',
    shortName: 'Bakeaholic',
    tagline: 'Warm oven bakes & handcrafted treats',
    accentLabel: 'From the Oven',
    description: 'Small-batch butter and chocolate cookies baked fresh alongside our counter specials.',
  },
};

export const CATEGORIES: CategoryMeta[] = [
  // Addaholic Café categories
  {
    id: 'tea',
    brand: 'addaholic-cafe',
    name: 'Tea',
    subtitle: 'Small: 50ml · Big: 80ml',
    order: 1,
  },
  {
    id: 'black-tea',
    brand: 'addaholic-cafe',
    name: 'Black Tea',
    subtitle: '80ml',
    order: 2,
  },
  {
    id: 'coffee',
    brand: 'addaholic-cafe',
    name: 'Coffee',
    subtitle: '150ml',
    order: 3,
  },
  {
    id: 'homemade-cookies',
    brand: 'addaholic-cafe',
    name: 'Homemade Cookies',
    subtitle: 'Freshly baked in-house',
    order: 4,
  },
  {
    id: 'french-fries',
    brand: 'addaholic-cafe',
    name: 'French Fries',
    order: 5,
  },
  {
    id: 'double-egg-omelette',
    brand: 'addaholic-cafe',
    name: 'Double Egg Omelette',
    order: 6,
  },
  {
    id: 'momo',
    brand: 'addaholic-cafe',
    name: 'Momo',
    subtitle: '5 Pieces',
    order: 7,
  },
  {
    id: 'special-momo',
    brand: 'addaholic-cafe',
    name: 'Special Momo',
    subtitle: '5 Pieces',
    order: 8,
  },
  {
    id: 'chinese-special',
    brand: 'addaholic-cafe',
    name: 'Chinese Special',
    order: 9,
  },
  {
    id: 'pasta',
    brand: 'addaholic-cafe',
    name: 'Pasta',
    addOns: [{ id: 'addon-pasta-extra-cheese', name: 'Extra Cheese', price: 25 }],
    order: 10,
  },
  {
    id: 'crispy-fried-chicken',
    brand: 'addaholic-cafe',
    name: 'Crispy Fried Chicken',
    subtitle: 'No MSG',
    addOns: [{ id: 'addon-chicken-extra-mayo', name: 'Extra Mayo Dip', price: 25 }],
    order: 11,
  },
  {
    id: 'sandwich',
    brand: 'addaholic-cafe',
    name: 'Sandwich',
    addOns: [{ id: 'addon-sandwich-extra-cheese', name: 'Extra Cheese', price: 25 }],
    order: 12,
  },
  {
    id: 'pizza',
    brand: 'addaholic-cafe',
    name: 'Pizza',
    addOns: [{ id: 'addon-pizza-extra-cheese', name: 'Extra Cheese', price: 25 }],
    order: 13,
  },
  {
    id: 'burger',
    brand: 'addaholic-cafe',
    name: 'Burger',
    order: 14,
  },
  {
    id: 'desserts',
    brand: 'addaholic-cafe',
    name: 'Desserts',
    order: 15,
  },
  {
    id: 'preorder-snacks',
    brand: 'addaholic-cafe',
    name: 'Preorder Snacks',
    subtitle: 'Fresh Cooked',
    note: 'Prepared fresh on advance order — please check availability with our staff.',
    isPreorderSection: true,
    order: 16,
  },

  // Bakeaholic Bakery categories
  {
    id: 'bakery-homemade-cookies',
    brand: 'bakeaholic-bakery',
    name: 'Homemade Cookies',
    subtitle: 'Shared with Addaholic Café',
    order: 1,
  },
];

export function getCategoriesForBrand(brand: BrandId): CategoryMeta[] {
  return CATEGORIES.filter((cat) => cat.brand === brand).sort((a, b) => a.order - b.order);
}
