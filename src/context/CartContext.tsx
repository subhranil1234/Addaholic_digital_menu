import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CategoryAddOn } from '../data/categories';
import type { MenuItem, ProductVariant } from '../data/menu';
import type { CartItem, OrderLineItem } from '../types/order';
import {
  buildCartKey,
  CartContext,
  getCartLineUnitPrice,
} from './cartHelpers';

const CART_STORAGE_KEY = 'addaholic_cart_v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = window.sessionStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      window.sessionStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addItem = useCallback(
    (item: MenuItem, variant?: ProductVariant, addOns: CategoryAddOn[] = []) => {
      const unitPrice = variant ? variant.price : item.price;
      const variantLabel = variant
        ? variant.detail
          ? `${variant.label} (${variant.detail})`
          : variant.label
        : item.variants && item.variants.length === 1
          ? item.variants[0].label
          : undefined;
      const variantId = variant?.id;
      const cartKey = buildCartKey(item.id, variantId, addOns);

      setItems((prev) => {
        const existingIndex = prev.findIndex((c) => c.cartKey === cartKey);
        if (existingIndex >= 0) {
          const next = [...prev];
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + 1,
          };
          return next;
        }
        return [
          ...prev,
          {
            cartKey,
            itemId: item.id,
            name: item.name,
            brand: item.brand,
            category: item.category,
            variantId,
            variantLabel,
            unitPrice,
            selectedAddOns: addOns,
            availableAddOns: item.addOns,
            quantity: 1,
            dietaryType: item.dietaryType,
            preorder: item.preorder,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((cartKey: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((c) =>
          c.cartKey === cartKey ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const toggleItemAddOn = useCallback(
    (cartKey: string, addOn: CategoryAddOn) => {
      setItems((prev) => {
        const target = prev.find((c) => c.cartKey === cartKey);
        if (!target) return prev;

        const hasAddOn = target.selectedAddOns.some((a) => a.id === addOn.id);
        const nextAddOns = hasAddOn
          ? target.selectedAddOns.filter((a) => a.id !== addOn.id)
          : [...target.selectedAddOns, addOn];

        const nextKey = buildCartKey(target.itemId, target.variantId, nextAddOns);
        const remaining = prev.filter((c) => c.cartKey !== cartKey);
        const duplicate = remaining.find((c) => c.cartKey === nextKey);

        if (duplicate) {
          return remaining.map((c) =>
            c.cartKey === nextKey
              ? { ...c, quantity: c.quantity + target.quantity }
              : c
          );
        }

        const idx = prev.findIndex((c) => c.cartKey === cartKey);
        const updated: CartItem = {
          ...target,
          cartKey: nextKey,
          selectedAddOns: nextAddOns,
        };
        const nextList = [...remaining];
        nextList.splice(idx, 0, updated);
        return nextList;
      });
    },
    []
  );

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const getItemQuantity = useCallback(
    (itemId: string, variantId?: string) => {
      return items
        .filter(
          (c) =>
            c.itemId === itemId &&
            (variantId ? c.variantId === variantId : true)
        )
        .reduce((sum, c) => sum + c.quantity, 0);
    },
    [items]
  );

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalAmount = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + getCartLineUnitPrice(item) * item.quantity,
        0
      ),
    [items]
  );

  const toOrderLineItems = useCallback(
    (): OrderLineItem[] =>
      items.map((c) => {
        const unitWithAddOns = getCartLineUnitPrice(c);
        return {
          itemId: c.itemId,
          name: c.name,
          variantLabel: c.variantLabel,
          unitPrice: c.unitPrice,
          addOns: c.selectedAddOns,
          quantity: c.quantity,
          lineTotal: unitWithAddOns * c.quantity,
          preorder: c.preorder,
        };
      }),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalCount,
      totalAmount,
      addItem,
      updateQuantity,
      toggleItemAddOn,
      clearCart,
      getItemQuantity,
      toOrderLineItems,
    }),
    [
      items,
      totalCount,
      totalAmount,
      addItem,
      updateQuantity,
      toggleItemAddOn,
      clearCart,
      getItemQuantity,
      toOrderLineItems,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
