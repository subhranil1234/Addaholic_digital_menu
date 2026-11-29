import type { CreateOrderInput, OrderRecord } from '../types/order';

function getOrdersEndpoint(): string {
  const configured =
    (import.meta.env.VITE_ORDERS_API_URL as string | undefined)?.trim() ?? '';
  return configured ? configured.replace(/\/+$/, '') : '/api/orders';
}

export function getCounterWhatsAppNumber(): string {
  const envNum =
    (import.meta.env.VITE_COUNTER_WHATSAPP as string | undefined)?.trim() ?? '';
  return envNum.replace(/[^\d]/g, '');
}

/**
 * Builds an optional WhatsApp fallback link without revealing the counter-only token number.
 */
export function buildCustomerWhatsAppUrl(
  phone: string,
  order: Pick<
    OrderRecord,
    'orderType' | 'tableNumber' | 'items' | 'notes' | 'totalAmount'
  >
): string {
  const digits = phone.replace(/[^\d]/g, '');
  if (!digits) return '';
  const locationLabel =
    order.orderType === 'takeaway' || order.tableNumber === 'TAKEAWAY'
      ? 'Takeaway'
      : `Table ${order.tableNumber}`;
  const lines = [
    `*Addaholic × Bakeaholic — ${locationLabel}*`,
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

export async function submitTableOrder(
  input: CreateOrderInput
): Promise<{ order: OrderRecord }> {
  const endpoint = getOrdersEndpoint();
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });

  const contentType = res.headers.get('content-type') ?? '';
  if (!res.ok || !contentType.includes('application/json')) {
    throw new Error(
      'Unable to reach the counter right now. Please notify our staff.'
    );
  }

  const data = (await res.json()) as { order?: OrderRecord; error?: string };
  if (!data.order) {
    throw new Error(data.error || 'Could not confirm order with the counter.');
  }

  return { order: data.order };
}
