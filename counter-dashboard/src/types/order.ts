export type OrderType = 'dine-in' | 'takeaway';

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'served';

export interface OrderAddOn {
  id: string;
  name: string;
  price: number;
}

export interface OrderLineItem {
  itemId: string;
  name: string;
  variantLabel?: string;
  unitPrice: number;
  addOns: OrderAddOn[];
  quantity: number;
  lineTotal: number;
  preorder: boolean;
}

export interface OrderRecord {
  id: string;
  tokenNumber: number;
  orderType?: OrderType;
  tableNumber: string;
  items: OrderLineItem[];
  notes?: string;
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export function formatTokenNumber(tokenNumber: number): string {
  return `#${String(tokenNumber).padStart(2, '0')}`;
}
