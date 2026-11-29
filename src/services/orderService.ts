import type {
  CreateOrderInput,
  OrderRecord,
  OrderStatus,
} from '../types/order';

const ORDERS_STORAGE_KEY = 'addaholic_counter_orders_v1';
const TOKEN_SEQ_KEY = 'addaholic_counter_token_seq_v1';
const WHATSAPP_STORAGE_KEY = 'addaholic_counter_whatsapp_v1';
const CHANNEL_NAME = 'addaholic_orders_channel';

export type SyncMode = 'supabase' | 'memory' | 'local';

interface TokenState {
  date: string;
  seq: number;
}

function getTodayDateString(): string {
  const now = new Date();
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  return ist.toISOString().slice(0, 10);
}

function readLocalOrders(): OrderRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OrderRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalOrders(orders: OrderRecord[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore storage errors
  }
}

function nextLocalTokenNumber(): number {
  const today = getTodayDateString();
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(TOKEN_SEQ_KEY);
    const parsed: TokenState = raw
      ? (JSON.parse(raw) as TokenState)
      : { date: today, seq: 0 };
    const nextSeq = parsed.date === today ? parsed.seq + 1 : 1;
    window.localStorage.setItem(
      TOKEN_SEQ_KEY,
      JSON.stringify({ date: today, seq: nextSeq })
    );
    return nextSeq;
  } catch {
    return 1;
  }
}

function broadcastUpdate(): void {
  if (typeof window === 'undefined' || !('BroadcastChannel' in window)) return;
  try {
    const bc = new BroadcastChannel(CHANNEL_NAME);
    bc.postMessage({ type: 'orders-updated' });
    bc.close();
  } catch {
    // Ignore broadcast failures
  }
}

export function subscribeToLocalOrderEvents(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (e: StorageEvent) => {
    if (e.key === ORDERS_STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);

  let bc: BroadcastChannel | null = null;
  if ('BroadcastChannel' in window) {
    try {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = () => callback();
    } catch {
      bc = null;
    }
  }

  return () => {
    window.removeEventListener('storage', onStorage);
    bc?.close();
  };
}

export function getCounterWhatsAppNumber(): string {
  const envNum =
    (import.meta.env.VITE_COUNTER_WHATSAPP as string | undefined)?.trim() ?? '';
  if (envNum) return envNum.replace(/[^\d]/g, '');
  if (typeof window === 'undefined') return '';
  try {
    return (
      window.localStorage.getItem(WHATSAPP_STORAGE_KEY)?.replace(/[^\d]/g, '') ??
      ''
    );
  } catch {
    return '';
  }
}

export function setCounterWhatsAppNumber(phone: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      WHATSAPP_STORAGE_KEY,
      phone.replace(/[^\d]/g, '')
    );
  } catch {
    // Ignore storage errors
  }
}

/**
 * Builds an optional WhatsApp fallback link without revealing the counter-only token number.
 */
export function buildCustomerWhatsAppUrl(
  phone: string,
  order: Pick<OrderRecord, 'tableNumber' | 'items' | 'notes' | 'totalAmount'>
): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  const lines = [
    `*Addaholic × Bakeaholic — Table ${order.tableNumber}*`,
    ...order.items.map((item) => {
      const variant = item.variantLabel ? ` (${item.variantLabel})` : '';
      const addOns =
        item.addOns.length > 0
          ? ` + ${item.addOns.map((a) => a.name).join(', ')}`
          : '';
      return `• ${item.quantity}x ${item.name}${variant}${addOns} — ₹${item.lineTotal}`;
    }),
  ];
  if (order.notes) {
    lines.push(`Note: ${order.notes}`);
  }
  lines.push(`*Total: ₹${order.totalAmount}*`);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export async function fetchCounterOrders(): Promise<{
  mode: SyncMode;
  orders: OrderRecord[];
}> {
  try {
    const res = await fetch('/api/orders', { cache: 'no-store' });
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        mode?: SyncMode;
        orders?: OrderRecord[];
      };
      if (Array.isArray(data.orders)) {
        const mode: SyncMode = data.mode ?? 'memory';
        if (mode === 'supabase') {
          return { mode, orders: data.orders };
        }
        // Merge API memory orders with localStorage orders so same-device & LAN stay synced
        const local = readLocalOrders();
        const mergedMap = new Map<string, OrderRecord>();
        for (const o of [...data.orders, ...local]) {
          if (!mergedMap.has(o.id)) mergedMap.set(o.id, o);
        }
        const merged = Array.from(mergedMap.values()).sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        return { mode, orders: merged };
      }
    }
  } catch {
    // Fallback to local store below
  }

  return { mode: 'local', orders: readLocalOrders() };
}

export async function submitTableOrder(
  input: CreateOrderInput
): Promise<{ mode: SyncMode; order: OrderRecord }> {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const contentType = res.headers.get('content-type') ?? '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        mode?: SyncMode;
        order?: OrderRecord;
      };
      if (data.order) {
        if (data.mode !== 'supabase') {
          const existing = readLocalOrders();
          writeLocalOrders([data.order, ...existing].slice(0, 150));
          broadcastUpdate();
        }
        return { mode: data.mode ?? 'memory', order: data.order };
      }
    }
  } catch {
    // Fallback to local store below
  }

  const order: OrderRecord = {
    id: `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    tokenNumber: nextLocalTokenNumber(),
    tableNumber: input.tableNumber,
    items: input.items,
    notes: input.notes,
    totalAmount: input.totalAmount,
    status: 'new',
    createdAt: new Date().toISOString(),
  };

  const existing = readLocalOrders();
  writeLocalOrders([order, ...existing].slice(0, 150));
  broadcastUpdate();
  return { mode: 'local', order };
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<void> {
  const local = readLocalOrders().map((o) =>
    o.id === id ? { ...o, status } : o
  );
  writeLocalOrders(local);
  broadcastUpdate();

  try {
    await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
  } catch {
    // Local state already updated
  }
}

export async function clearOrders(scope: 'served' | 'all'): Promise<void> {
  if (scope === 'all') {
    writeLocalOrders([]);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.removeItem(TOKEN_SEQ_KEY);
      } catch {
        // Ignore
      }
    }
  } else {
    writeLocalOrders(readLocalOrders().filter((o) => o.status !== 'served'));
  }
  broadcastUpdate();

  try {
    await fetch(`/api/orders?scope=${scope}`, { method: 'DELETE' });
  } catch {
    // Local state already updated
  }
}
