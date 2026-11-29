import type { BrandId, CategoryAddOn } from '../data/categories';
import type { DietaryType } from '../data/menu';

export interface CartItem {
  /** Deterministic key combining itemId + variantId + sorted addOnIds */
  cartKey: string;
  itemId: string;
  name: string;
  brand: BrandId | BrandId[];
  category: string;
  variantId?: string;
  variantLabel?: string;
  unitPrice: number;
  selectedAddOns: CategoryAddOn[];
  availableAddOns?: CategoryAddOn[];
  quantity: number;
  dietaryType: DietaryType;
  preorder: boolean;
}

export type OrderType = 'dine-in' | 'takeaway';

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served';

export interface OrderLineItem {
  itemId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  addOns: CategoryAddOn[];
  quantity: number;
  lineTotal: number;
  preorder: boolean;
}

export interface OrderRecord {
  id: string;
  /** Counter-only sequential token (1, 2, 3...) */
  tokenNumber: number;
  orderType: OrderType;
  tableNumber: string;
  items: OrderLineItem[];
  notes?: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface CreateOrderInput {
  orderType: OrderType;
  tableNumber: string;
  items: OrderLineItem[];
  notes?: string;
  totalAmount: number;
}

export function formatTokenNumber(tokenNumber: number): string {
  return `#${String(tokenNumber).padStart(2, '0')}`;
}
