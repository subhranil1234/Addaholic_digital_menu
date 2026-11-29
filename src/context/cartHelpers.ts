import { createContext, useContext } from 'react';
import type { CategoryAddOn } from '../data/categories';
import type { MenuItem, ProductVariant } from '../data/menu';
import type { CartItem, OrderLineItem } from '../types/order';

export interface CartContextValue {
  items: CartItem[];
  totalCount: number;
  totalAmount: number;
  addItem: (
    item: MenuItem,
    variant?: ProductVariant,
    addOns?: CategoryAddOn[]
  ) => void;
  updateQuantity: (cartKey: string, delta: number) => void;
  toggleItemAddOn: (cartKey: string, addOn: CategoryAddOn) => void;
  clearCart: () => void;
  getItemQuantity: (itemId: string, variantId?: string) => number;
  toOrderLineItems: () => OrderLineItem[];
}

export const CartContext = createContext<CartContextValue | null>(null);

export function buildCartKey(
  itemId: string,
  variantId?: string,
  addOns: CategoryAddOn[] = []
): string {
  const addOnPart = addOns
    .map((a) => a.id)
    .sort()
    .join(',');
  return `${itemId}::${variantId ?? 'base'}::${addOnPart}`;
}

export function getCartLineUnitPrice(
  item: Pick<CartItem, 'unitPrice' | 'selectedAddOns'>
): number {
  const addOnTotal = item.selectedAddOns.reduce((sum, a) => sum + a.price, 0);
  return item.unitPrice + addOnTotal;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
