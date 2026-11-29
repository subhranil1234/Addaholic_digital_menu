import type { BrandId, CategoryAddOn } from './categories';

export type DietaryType = 'veg' | 'egg' | 'non-veg' | 'unclassified';

export interface ProductVariant {
  id: string;
  label: string;
  detail?: string;
  price: number;
}

export interface MenuItem {
  id: string;
  /** Single brand or array of brands for shared products */
  brand: BrandId | BrandId[];
  /** Category ID(s) mapping to CategoryMeta.id */
  category: string;
  /** Optional secondary category ID when shared across brands */
  bakeryCategory?: string;
  name: string;
  description?: string;
  /** Base price in INR (matches lowest variant when variants exist) */
  price: number;
  variants?: ProductVariant[];
  dietaryType: DietaryType;
  addOns?: CategoryAddOn[];
  preorder: boolean;
  image?: string;
}

const PASTA_ADDONS: CategoryAddOn[] = [
  { id: 'addon-pasta-extra-cheese', name: 'Extra Cheese', price: 25 },
];
const CHICKEN_ADDONS: CategoryAddOn[] = [
  { id: 'addon-chicken-extra-mayo', name: 'Extra Mayo Dip', price: 25 },
];
const SANDWICH_ADDONS: CategoryAddOn[] = [
  { id: 'addon-sandwich-extra-cheese', name: 'Extra Cheese', price: 25 },
];
const PIZZA_ADDONS: CategoryAddOn[] = [
  { id: 'addon-pizza-extra-cheese', name: 'Extra Cheese', price: 25 },
];

/**
 * Shared homemade cookie records displayed in both Addaholic Café and Bakeaholic Bakery.
 * Single canonical records retained for future e-commerce integration.
 */
export const SHARED_COOKIE_ITEMS: MenuItem[] = [
  {
    id: 'cookie-handcrafted-butter',
    brand: ['addaholic-cafe', 'bakeaholic-bakery'],
    category: 'homemade-cookies',
    bakeryCategory: 'bakery-homemade-cookies',
    name: 'Handcrafted Butter Cookies',
    price: 5,
    dietaryType: 'unclassified',
    preorder: false,
  },
  {
    id: 'cookie-handcrafted-chocolate',
    brand: ['addaholic-cafe', 'bakeaholic-bakery'],
    category: 'homemade-cookies',
    bakeryCategory: 'bakery-homemade-cookies',
    name: 'Handcrafted Chocolate Cookies',
    price: 6,
    dietaryType: 'unclassified',
    preorder: false,
  },
];

export const MENU_ITEMS: MenuItem[] = [
  // Tea (Small: 50ml, Big: 80ml)
  {
    id: 'tea-masala',
    brand: 'addaholic-cafe',
    category: 'tea',
    name: 'Masala Tea',
    price: 8,
    variants: [
      { id: 'tea-masala-small', label: 'Small', detail: '50ml', price: 8 },
      { id: 'tea-masala-big', label: 'Big', detail: '80ml', price: 15 },
    ],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'tea-adrak',
    brand: 'addaholic-cafe',
    category: 'tea',
    name: 'Adrak Tea',
    price: 12,
    variants: [
      { id: 'tea-adrak-small', label: 'Small', detail: '50ml', price: 12 },
      { id: 'tea-adrak-big', label: 'Big', detail: '80ml', price: 19 },
    ],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'tea-elaichi',
    brand: 'addaholic-cafe',
    category: 'tea',
    name: 'Elaichi Tea',
    price: 12,
    variants: [
      { id: 'tea-elaichi-small', label: 'Small', detail: '50ml', price: 12 },
      { id: 'tea-elaichi-big', label: 'Big', detail: '80ml', price: 19 },
    ],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'tea-kesar',
    brand: 'addaholic-cafe',
    category: 'tea',
    name: 'Kesar Tea',
    price: 15,
    variants: [
      { id: 'tea-kesar-small', label: 'Small', detail: '50ml', price: 15 },
      { id: 'tea-kesar-big', label: 'Big', detail: '80ml', price: 22 },
    ],
    dietaryType: 'veg',
    preorder: false,
  },

  // Black Tea — 80ml
  {
    id: 'black-tea-lemon',
    brand: 'addaholic-cafe',
    category: 'black-tea',
    name: 'Lemon Black Tea',
    price: 10,
    variants: [{ id: 'black-tea-lemon-80ml', label: '80ml', price: 10 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'black-tea-adrak',
    brand: 'addaholic-cafe',
    category: 'black-tea',
    name: 'Adrak Black Tea',
    price: 12,
    variants: [{ id: 'black-tea-adrak-80ml', label: '80ml', price: 12 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'black-tea-elaichi',
    brand: 'addaholic-cafe',
    category: 'black-tea',
    name: 'Elaichi Tea',
    price: 12,
    variants: [{ id: 'black-tea-elaichi-80ml', label: '80ml', price: 12 }],
    dietaryType: 'veg',
    preorder: false,
  },

  // Coffee — 150ml
  {
    id: 'coffee-cappuccino',
    brand: 'addaholic-cafe',
    category: 'coffee',
    name: 'Cappuccino Coffee',
    price: 28,
    variants: [{ id: 'coffee-cappuccino-150ml', label: '150ml', price: 28 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'coffee-hazelnut',
    brand: 'addaholic-cafe',
    category: 'coffee',
    name: 'Hazelnut Coffee',
    price: 39,
    variants: [{ id: 'coffee-hazelnut-150ml', label: '150ml', price: 39 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'coffee-irish',
    brand: 'addaholic-cafe',
    category: 'coffee',
    name: 'Irish Coffee',
    price: 39,
    variants: [{ id: 'coffee-irish-150ml', label: '150ml', price: 39 }],
    dietaryType: 'veg',
    preorder: false,
  },

  // Homemade Cookies (shared)
  ...SHARED_COOKIE_ITEMS,

  // French Fries
  {
    id: 'fries-crispy',
    brand: 'addaholic-cafe',
    category: 'french-fries',
    name: 'Crispy French Fry',
    price: 65,
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'fries-peri-peri',
    brand: 'addaholic-cafe',
    category: 'french-fries',
    name: 'Crispy French Fry with Peri Peri',
    price: 75,
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'fries-lemon-chilli',
    brand: 'addaholic-cafe',
    category: 'french-fries',
    name: 'Crispy French Fry with Lemon Chilli',
    price: 75,
    dietaryType: 'veg',
    preorder: false,
  },

  // Double Egg Omelette
  {
    id: 'omelette-veg-cheese',
    brand: 'addaholic-cafe',
    category: 'double-egg-omelette',
    name: 'Veg Cheese Double Egg Omelette',
    price: 49,
    dietaryType: 'egg',
    preorder: false,
  },
  {
    id: 'omelette-chicken-cheese',
    brand: 'addaholic-cafe',
    category: 'double-egg-omelette',
    name: 'Chicken Cheese Double Egg Omelette',
    price: 69,
    dietaryType: 'non-veg',
    preorder: false,
  },

  // Momo — 5 Pieces
  {
    id: 'momo-veg-steamed',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Veg Steamed Momo',
    price: 59,
    variants: [{ id: 'momo-veg-steamed-5pc', label: '5 pcs', price: 59 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'momo-chicken-steamed',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Chicken Steamed Momo',
    price: 69,
    variants: [{ id: 'momo-chicken-steamed-5pc', label: '5 pcs', price: 69 }],
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'momo-chicken-gandharaj-steamed',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Chicken Gandharaj Steamed Momo',
    price: 89,
    variants: [{ id: 'momo-chicken-gandharaj-5pc', label: '5 pcs', price: 89 }],
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'momo-veg-fried',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Veg Fried Momo',
    price: 74,
    variants: [{ id: 'momo-veg-fried-5pc', label: '5 pcs', price: 74 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'momo-chicken-fried',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Chicken Fried Momo',
    price: 84,
    variants: [{ id: 'momo-chicken-fried-5pc', label: '5 pcs', price: 84 }],
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'momo-veg-panfried',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Veg Panfried Momo',
    price: 89,
    variants: [{ id: 'momo-veg-panfried-5pc', label: '5 pcs', price: 89 }],
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'momo-chicken-panfried',
    brand: 'addaholic-cafe',
    category: 'momo',
    name: 'Chicken Panfried Momo',
    price: 99,
    variants: [{ id: 'momo-chicken-panfried-5pc', label: '5 pcs', price: 99 }],
    dietaryType: 'non-veg',
    preorder: false,
  },

  // Special Momo — 5 Pieces
  {
    id: 'special-momo-chicken-cheese',
    brand: 'addaholic-cafe',
    category: 'special-momo',
    name: 'Chicken Cheese Momo',
    description: 'Chicken cheese steamed momos garnished with blended cheese.',
    price: 109,
    variants: [{ id: 'special-momo-chicken-cheese-5pc', label: '5 pcs', price: 109 }],
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'special-momo-molten-cheese-chicken',
    brand: 'addaholic-cafe',
    category: 'special-momo',
    name: 'Molten Cheese Chicken Momo',
    description:
      'Chicken cheese momo tossed in white sauce with blended cheese, oregano and chilli flakes.',
    price: 129,
    variants: [{ id: 'special-momo-molten-cheese-5pc', label: '5 pcs', price: 129 }],
    dietaryType: 'non-veg',
    preorder: false,
  },

  // Chinese Special
  {
    id: 'chinese-hot-garlic-babycorn',
    brand: 'addaholic-cafe',
    category: 'chinese-special',
    name: 'Crispy Chilli Hot Garlic Babycorn',
    price: 109,
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'chinese-hot-garlic-chicken',
    brand: 'addaholic-cafe',
    category: 'chinese-special',
    name: 'Crispy Chilli Hot Garlic Chicken',
    price: 135,
    dietaryType: 'non-veg',
    preorder: false,
  },

  // Pasta
  {
    id: 'pasta-white-sauce-corn',
    brand: 'addaholic-cafe',
    category: 'pasta',
    name: 'Cheesy White Sauce Sweet Corn Pasta',
    price: 119,
    dietaryType: 'veg',
    addOns: PASTA_ADDONS,
    preorder: false,
  },
  {
    id: 'pasta-white-sauce-chicken',
    brand: 'addaholic-cafe',
    category: 'pasta',
    name: 'Cheesy White Sauce Chicken Pasta',
    price: 144,
    dietaryType: 'non-veg',
    addOns: PASTA_ADDONS,
    preorder: false,
  },
  {
    id: 'pasta-arrabbiata-corn',
    brand: 'addaholic-cafe',
    category: 'pasta',
    name: 'Arrabbiata Red Sauce Cheesy Sweet Corn Pasta',
    price: 114,
    dietaryType: 'veg',
    addOns: PASTA_ADDONS,
    preorder: false,
  },
  {
    id: 'pasta-arrabbiata-chicken',
    brand: 'addaholic-cafe',
    category: 'pasta',
    name: 'Arrabbiata Red Sauce Cheesy Chicken Pasta',
    price: 139,
    dietaryType: 'non-veg',
    addOns: PASTA_ADDONS,
    preorder: false,
  },

  // Crispy Fried Chicken — No MSG
  {
    id: 'crispy-chicken-popcorn',
    brand: 'addaholic-cafe',
    category: 'crispy-fried-chicken',
    name: 'Crispy Chicken Fry — Popcorn',
    price: 69,
    dietaryType: 'non-veg',
    addOns: CHICKEN_ADDONS,
    preorder: false,
  },
  {
    id: 'crispy-chicken-leg',
    brand: 'addaholic-cafe',
    category: 'crispy-fried-chicken',
    name: 'Crispy Chicken Fry — Leg',
    price: 69,
    dietaryType: 'non-veg',
    addOns: CHICKEN_ADDONS,
    preorder: false,
  },
  {
    id: 'crispy-chicken-thai',
    brand: 'addaholic-cafe',
    category: 'crispy-fried-chicken',
    name: 'Crispy Chicken Fry — Thai',
    price: 79,
    dietaryType: 'non-veg',
    addOns: CHICKEN_ADDONS,
    preorder: false,
  },
  {
    id: 'crispy-chicken-2-wings',
    brand: 'addaholic-cafe',
    category: 'crispy-fried-chicken',
    name: 'Crispy Chicken Fry — 2 Wings',
    price: 79,
    dietaryType: 'non-veg',
    addOns: CHICKEN_ADDONS,
    preorder: false,
  },

  // Sandwich
  {
    id: 'sandwich-cheese-corn-grilled',
    brand: 'addaholic-cafe',
    category: 'sandwich',
    name: 'Cheese Corn Grilled Sandwich',
    price: 53,
    dietaryType: 'veg',
    addOns: SANDWICH_ADDONS,
    preorder: false,
  },
  {
    id: 'sandwich-chicken-cheese',
    brand: 'addaholic-cafe',
    category: 'sandwich',
    name: 'Chicken Cheese Sandwich',
    price: 69,
    dietaryType: 'non-veg',
    addOns: SANDWICH_ADDONS,
    preorder: false,
  },
  {
    id: 'sandwich-chicken-manchurian',
    brand: 'addaholic-cafe',
    category: 'sandwich',
    name: 'Chicken Manchurian Sandwich',
    price: 89,
    dietaryType: 'non-veg',
    addOns: SANDWICH_ADDONS,
    preorder: false,
  },
  {
    id: 'sandwich-paneer-manchurian',
    brand: 'addaholic-cafe',
    category: 'sandwich',
    name: 'Paneer Manchurian Sandwich',
    price: 89,
    dietaryType: 'veg',
    addOns: SANDWICH_ADDONS,
    preorder: false,
  },
  {
    id: 'sandwich-paneer-cheese',
    brand: 'addaholic-cafe',
    category: 'sandwich',
    name: 'Paneer Cheese Sandwich',
    price: 69,
    dietaryType: 'veg',
    addOns: SANDWICH_ADDONS,
    preorder: false,
  },

  // Pizza
  {
    id: 'pizza-cheese-corn',
    brand: 'addaholic-cafe',
    category: 'pizza',
    name: 'Cheese Corn Pizza',
    price: 135,
    dietaryType: 'veg',
    addOns: PIZZA_ADDONS,
    preorder: false,
  },
  {
    id: 'pizza-cheese-chicken',
    brand: 'addaholic-cafe',
    category: 'pizza',
    name: 'Cheese Chicken Pizza',
    price: 155,
    dietaryType: 'non-veg',
    addOns: PIZZA_ADDONS,
    preorder: false,
  },
  {
    id: 'pizza-cheese-paneer',
    brand: 'addaholic-cafe',
    category: 'pizza',
    name: 'Cheese Paneer Pizza',
    price: 155,
    dietaryType: 'veg',
    addOns: PIZZA_ADDONS,
    preorder: false,
  },
  {
    id: 'pizza-hot-garlic-chicken',
    brand: 'addaholic-cafe',
    category: 'pizza',
    name: 'Cheese Hot Garlic Chicken Pizza',
    price: 179,
    dietaryType: 'non-veg',
    addOns: PIZZA_ADDONS,
    preorder: false,
  },
  {
    id: 'pizza-hot-garlic-paneer',
    brand: 'addaholic-cafe',
    category: 'pizza',
    name: 'Cheese Hot Garlic Paneer Pizza',
    price: 179,
    dietaryType: 'veg',
    addOns: PIZZA_ADDONS,
    preorder: false,
  },

  // Burger
  {
    id: 'burger-veg-patty',
    brand: 'addaholic-cafe',
    category: 'burger',
    name: 'Veg Patty Burger',
    description: 'Fried vegetable patty, veggies and blended cheese.',
    price: 79,
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'burger-veg-moburg',
    brand: 'addaholic-cafe',
    category: 'burger',
    name: 'Veg Moburg',
    description: 'Two panfried veg momos, veggies and blended cheese.',
    price: 89,
    dietaryType: 'veg',
    preorder: false,
  },
  {
    id: 'burger-chicken-popcorn',
    brand: 'addaholic-cafe',
    category: 'burger',
    name: 'Chicken Popcorn Burger',
    description: 'Chicken popcorn, veggies and blended cheese.',
    price: 99,
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'burger-chicken-moburg',
    brand: 'addaholic-cafe',
    category: 'burger',
    name: 'Chicken Moburg',
    description: 'Two panfried chicken momos, veggies and blended cheese.',
    price: 99,
    dietaryType: 'non-veg',
    preorder: false,
  },
  {
    id: 'burger-crispy-chicken',
    brand: 'addaholic-cafe',
    category: 'burger',
    name: 'Crispy Chicken Burger',
    description: 'Crispy fried chicken slice, veggies and blended cheese.',
    price: 109,
    dietaryType: 'non-veg',
    preorder: false,
  },

  // Desserts
  {
    id: 'dessert-brownie-ice-cream',
    brand: 'addaholic-cafe',
    category: 'desserts',
    name: 'Brownie with Ice Cream',
    price: 55,
    dietaryType: 'unclassified',
    preorder: false,
  },
  {
    id: 'dessert-double-scoop-ice-cream',
    brand: 'addaholic-cafe',
    category: 'desserts',
    name: 'Double Scoop Ice Cream with Chocolate Sauce',
    price: 59,
    dietaryType: 'veg',
    preorder: false,
  },

  // Preorder Snacks — Fresh Cooked
  {
    id: 'preorder-half-egg-devil',
    brand: 'addaholic-cafe',
    category: 'preorder-snacks',
    name: 'Half Egg Devil',
    price: 25,
    dietaryType: 'egg',
    preorder: true,
  },
  {
    id: 'preorder-full-egg-chicken-keema-devil',
    brand: 'addaholic-cafe',
    category: 'preorder-snacks',
    name: 'Full Egg Chicken Keema Devil',
    price: 45,
    dietaryType: 'non-veg',
    preorder: true,
  },
  {
    id: 'preorder-chicken-patties',
    brand: 'addaholic-cafe',
    category: 'preorder-snacks',
    name: 'Chicken Patties',
    price: 40,
    dietaryType: 'non-veg',
    preorder: true,
  },
  {
    id: 'preorder-chicken-patishapta',
    brand: 'addaholic-cafe',
    category: 'preorder-snacks',
    name: 'Chicken Patishapta',
    price: 50,
    dietaryType: 'non-veg',
    preorder: true,
  },
];

export function itemBelongsToBrand(item: MenuItem, brand: BrandId): boolean {
  return Array.isArray(item.brand) ? item.brand.includes(brand) : item.brand === brand;
}

export function getItemCategoryForBrand(item: MenuItem, brand: BrandId): string {
  if (brand === 'bakeaholic-bakery' && item.bakeryCategory) {
    return item.bakeryCategory;
  }
  return item.category;
}

export function getItemsForBrand(brand: BrandId): MenuItem[] {
  return MENU_ITEMS.filter((item) => itemBelongsToBrand(item, brand));
}
