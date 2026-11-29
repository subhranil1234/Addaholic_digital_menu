import type { OrderRecord, OrderStatus } from '../types/order';

export type SyncMode = 'supabase' | 'local-sync' | 'memory';

const API_URL_STORAGE_KEY = 'addaholic_counter_api_url_v1';

export const LIVE_MENU_API_URL =
  'https://addaholic-digital-menu.vercel.app/api/orders';

export function getCounterApiEndpoint(): string {
  const envUrl =
    (import.meta.env.VITE_ORDERS_API_URL as string | undefined)?.trim() ?? '';
  if (envUrl) return envUrl.replace(/\/+$/, '');
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage
        .getItem(API_URL_STORAGE_KEY)
        ?.trim();
      if (saved) return saved.replace(/\/+$/, '');
    } catch {
      // Ignore storage errors
    }
  }
  return '/api/orders';
}

export function setCounterApiEndpoint(url: string): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed = url.trim().replace(/\/+$/, '');
    if (trimmed) {
      window.localStorage.setItem(API_URL_STORAGE_KEY, trimmed);
    } else {
      window.localStorage.removeItem(API_URL_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function fetchCounterOrders(): Promise<{
  mode: SyncMode;
  orders: OrderRecord[];
}> {
  const endpoint = getCounterApiEndpoint();
  const res = await fetch(endpoint, { cache: 'no-store' });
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
  const endpoint = getCounterApiEndpoint();
  const res = await fetch(endpoint, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, status }),
  });
  if (!res.ok) {
    throw new Error(`Failed to update status: ${res.status}`);
  }
}

export async function clearCounterOrders(
  scope: 'served' | 'all'
): Promise<void> {
  const endpoint = getCounterApiEndpoint();
  const res = await fetch(`${endpoint}?scope=${scope}`, { method: 'DELETE' });
  if (!res.ok) {
    throw new Error(`Failed to clear orders: ${res.status}`);
  }
}
