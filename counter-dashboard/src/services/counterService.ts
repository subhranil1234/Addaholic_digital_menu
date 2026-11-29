import type { OrderRecord, OrderStatus } from '../types/order';

export type SyncMode = 'supabase' | 'local-sync' | 'memory';

export async function fetchCounterOrders(): Promise<{
  mode: SyncMode;
  orders: OrderRecord[];
}> {
  const res = await fetch('/api/orders', { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Counter API error: ${res.status}`);
  }
  const data = (await res.json()) as {
    mode?: SyncMode;
    orders?: OrderRecord[];
  };
  return {
    mode: data.mode ?? 'local-sync',
    orders: Array.isArray(data.orders) ? data.orders : [],
  };
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<void> {
  await fetch('/api/orders', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  });
}

export async function clearCounterOrders(
  scope: 'served' | 'all'
): Promise<void> {
  await fetch(`/api/orders?scope=${scope}`, { method: 'DELETE' });
}
