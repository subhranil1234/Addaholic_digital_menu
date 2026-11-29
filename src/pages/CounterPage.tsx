import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  Clock,
  RefreshCw,
  Settings,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  clearOrders,
  fetchCounterOrders,
  getCounterWhatsAppNumber,
  setCounterWhatsAppNumber,
  subscribeToLocalOrderEvents,
  updateOrderStatus,
  type SyncMode,
} from '../services/orderService';
import {
  formatTokenNumber,
  type OrderRecord,
  type OrderStatus,
} from '../types/order';

interface CounterPageProps {
  onBackToMenu: () => void;
}

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; badgeClass: string; next?: OrderStatus; nextLabel?: string }
> = {
  new: {
    label: 'New Order',
    badgeClass: 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]',
    next: 'preparing',
    nextLabel: 'Start Preparing',
  },
  preparing: {
    label: 'Preparing',
    badgeClass: 'border-[#F59E0B] bg-[#78350F] text-[#FEF3C7]',
    next: 'ready',
    nextLabel: 'Mark Ready',
  },
  ready: {
    label: 'Ready to Serve',
    badgeClass: 'border-[#4ADE80] bg-[#14532D] text-[#DCFCE7]',
    next: 'served',
    nextLabel: 'Mark Served',
  },
  served: {
    label: 'Served',
    badgeClass: 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]',
  },
};

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function playStaffChime(): void {
  if (typeof window === 'undefined') return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(784, ctx.currentTime);
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.14, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore audio context restrictions
  }
}

export function CounterPage({ onBackToMenu }: CounterPageProps) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [syncMode, setSyncMode] = useState<SyncMode>('local');
  const [filter, setFilter] = useState<'active' | 'all'>('active');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [waNumber, setWaNumber] = useState<string>(getCounterWhatsAppNumber);
  const [waSaved, setWaSaved] = useState<boolean>(false);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const knownIdsRef = useRef<Set<string> | null>(null);

  const loadOrders = useCallback(async () => {
    const result = await fetchCounterOrders();
    setSyncMode(result.mode);

    if (knownIdsRef.current !== null) {
      const hasNew = result.orders.some(
        (o) => !knownIdsRef.current?.has(o.id) && o.status === 'new'
      );
      if (hasNew && soundEnabled) {
        playStaffChime();
      }
    }
    knownIdsRef.current = new Set(result.orders.map((o) => o.id));
    setOrders(result.orders);
  }, [soundEnabled]);

  useEffect(() => {
    let cancelled = false;
    const syncNow = () => {
      fetchCounterOrders()
        .then((result) => {
          if (cancelled) return;
          setSyncMode(result.mode);
          if (knownIdsRef.current !== null) {
            const hasNew = result.orders.some(
              (o) => !knownIdsRef.current?.has(o.id) && o.status === 'new'
            );
            if (hasNew && soundEnabled) {
              playStaffChime();
            }
          }
          knownIdsRef.current = new Set(result.orders.map((o) => o.id));
          setOrders(result.orders);
        })
        .catch(() => {
          // Ignore transient polling errors
        });
    };

    syncNow();
    const interval = window.setInterval(syncNow, 3000);
    const unsub = subscribeToLocalOrderEvents(syncNow);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      unsub();
    };
  }, [soundEnabled]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    await updateOrderStatus(id, status);
  };

  const handleSaveWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    setCounterWhatsAppNumber(waNumber);
    setWaSaved(true);
    window.setTimeout(() => setWaSaved(false), 2000);
  };

  const visibleOrders = useMemo(() => {
    if (filter === 'all') return orders;
    return orders.filter((o) => o.status !== 'served');
  }, [orders, filter]);

  const activeCount = useMemo(
    () => orders.filter((o) => o.status !== 'served').length,
    [orders]
  );

  const syncLabel =
    syncMode === 'supabase'
      ? 'Cloud Sync Active'
      : syncMode === 'memory'
        ? 'Live Server Sync'
        : 'Local Browser Sync';

  return (
    <main className="mx-auto max-w-5xl px-3 py-5 sm:px-5 sm:py-7">
      {/* Top Bar */}
      <section className="rounded-sm border-2 border-[#641321] bg-[#1A1713] p-4 brutal-shadow-gold sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <button
              type="button"
              onClick={onBackToMenu}
              className="mb-1.5 inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#FFCC00] hover:underline"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Back to Customer Menu
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1
                className="text-2xl font-bold text-[#F5E7CE] sm:text-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Counter Token Board
              </h1>
              <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-2.5 py-1 text-[11px] font-bold text-[#FFCC00]">
                <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                {syncLabel}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#D5C3A8]">
              Tokens are shown here for counter staff only. Customers see their table confirmation only.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border px-3 text-xs font-bold brutal-press ${
                soundEnabled
                  ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                  : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]'
              }`}
            >
              {soundEnabled ? (
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <BellOff className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'Chime On' : 'Chime Off'}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-bold text-[#F5E7CE] hover:border-[#FFCC00] brutal-press"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => setShowSettings((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-bold text-[#D5C3A8] hover:border-[#FFCC00] brutal-press"
            >
              <Settings className="h-3.5 w-3.5" aria-hidden="true" />
              Setup
            </button>
          </div>
        </div>

        {/* Filter & Clear Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#3D352B] pt-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('active')}
              className={`min-h-[38px] rounded-sm border px-3 text-xs font-bold ${
                filter === 'active'
                  ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                  : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]'
              }`}
            >
              Active ({activeCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`min-h-[38px] rounded-sm border px-3 text-xs font-bold ${
                filter === 'all'
                  ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                  : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]'
              }`}
            >
              All Today ({orders.length})
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void clearOrders('served').then(loadOrders)}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-semibold text-[#D5C3A8] hover:border-[#FFCC00]"
            >
              Clear Served
            </button>
            <button
              type="button"
              onClick={() => void clearOrders('all').then(loadOrders)}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-sm border border-[#641321] bg-[#641321]/50 px-3 text-xs font-semibold text-[#FCA5A5] hover:bg-[#641321]"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Day
            </button>
          </div>
        </div>

        {/* Collapsible Setup / WhatsApp Fallback */}
        {showSettings && (
          <div className="mt-4 space-y-3 rounded-sm border border-[#3D352B] bg-[#141310] p-4">
            <form onSubmit={handleSaveWhatsApp} className="space-y-2">
              <label
                htmlFor="counter-wa-input"
                className="block text-xs font-bold uppercase tracking-wider text-[#FFCC00]"
              >
                Optional Counter WhatsApp Number (with country code)
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id="counter-wa-input"
                  type="tel"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  placeholder="e.g. 919876543210"
                  className="min-h-[40px] flex-1 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-sm text-[#F5E7CE]"
                />
                <button
                  type="submit"
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-sm border border-[#FFCC00] bg-[#FFCC00] px-3.5 text-xs font-extrabold text-[#141310]"
                >
                  {waSaved ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Saved
                    </>
                  ) : (
                    'Save Number'
                  )}
                </button>
              </div>
              <p className="text-[11px] text-[#D5C3A8]">
                For permanent WhatsApp button across all customer phones, set{' '}
                <code className="text-[#FFCC00]">VITE_COUNTER_WHATSAPP</code> in Vercel Environment Variables.
              </p>
            </form>

            {syncMode !== 'supabase' && (
              <div className="border-t border-[#3D352B] pt-3 text-xs text-[#D5C3A8]">
                <p className="font-bold text-[#FFCC00]">
                  Permanent Cross-Device Sync on Vercel (Free Supabase):
                </p>
                <p className="mt-1">
                  Run <code className="text-[#FFCC00]">supabase-schema.sql</code> in Supabase SQL Editor and add{' '}
                  <code className="text-[#FFCC00]">SUPABASE_URL</code> +{' '}
                  <code className="text-[#FFCC00]">SUPABASE_SERVICE_ROLE_KEY</code> to Vercel Environment Variables.
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Order Tickets Grid */}
      <section className="mt-5" aria-label="Incoming counter orders">
        {visibleOrders.length === 0 ? (
          <div className="rounded-sm border border-[#3D352B] bg-[#1A1713] px-6 py-12 text-center">
            <p
              className="text-xl font-bold text-[#FFCC00]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              No {filter === 'active' ? 'active ' : ''}orders yet
            </p>
            <p className="mt-1 text-sm text-[#D5C3A8]">
              When a customer places an order from their table, its Token Number and Table Number appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleOrders.map((order) => {
              const meta = STATUS_BADGE[order.status];
              return (
                <article
                  key={order.id}
                  className={`flex flex-col justify-between rounded-sm border-2 bg-[#1A1713] p-4 ${
                    order.status === 'new'
                      ? 'border-[#FFCC00] brutal-shadow-gold'
                      : 'border-[#3D352B]'
                  }`}
                >
                  <div>
                    {/* Token + Table Header */}
                    <div className="flex items-start justify-between gap-2 border-b border-[#3D352B] pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="rounded-sm border-2 border-[#FFCC00] bg-[#641321] px-3 py-1 text-lg font-extrabold tracking-wider tabular-nums text-[#FFCC00]">
                          TOKEN {formatTokenNumber(order.tokenNumber)}
                        </span>
                        <div>
                          <p className="text-base font-extrabold text-[#F5E7CE]">
                            Table {order.tableNumber}
                          </p>
                          <p className="text-[11px] text-[#D5C3A8]">
                            {formatTime(order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`rounded-sm border px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {/* Items */}
                    <ul className="mt-3 space-y-2 text-sm">
                      {order.items.map((line, idx) => (
                        <li
                          key={`${line.itemId}-${idx}`}
                          className="flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <span className="font-extrabold tabular-nums text-[#FFCC00]">
                              {line.quantity}×{' '}
                            </span>
                            <span className="font-semibold text-[#F5E7CE]">
                              {line.name}
                            </span>
                            {line.variantLabel && (
                              <span className="text-xs text-[#D5C3A8]">
                                {' '}
                                ({line.variantLabel})
                              </span>
                            )}
                            {line.addOns.length > 0 && (
                              <p className="pl-5 text-xs text-[#FFCC00]/90">
                                + {line.addOns.map((a) => a.name).join(', ')}
                              </p>
                            )}
                            {line.preorder && (
                              <span className="ml-1.5 inline-flex items-center gap-1 rounded-sm bg-[#641321] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#FFCC00]">
                                <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                                Preorder
                              </span>
                            )}
                          </div>
                          <span className="shrink-0 font-bold tabular-nums text-[#D5C3A8]">
                            ₹{line.lineTotal}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.notes && (
                      <p className="mt-3 rounded-sm border border-dashed border-[#985B32] bg-[#25211D] px-2.5 py-1.5 text-xs text-[#F5E7CE]">
                        <strong className="text-[#FFCC00]">Note:</strong>{' '}
                        {order.notes}
                      </p>
                    )}
                  </div>

                  {/* Ticket Footer */}
                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#3D352B] pt-3">
                    <span className="text-base font-extrabold tabular-nums text-[#FFCC00]">
                      Total ₹{order.totalAmount}
                    </span>

                    {meta.next && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleStatusChange(order.id, meta.next!)
                        }
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#641321] bg-[#FFCC00] px-3.5 text-xs font-extrabold uppercase tracking-wider text-[#141310] brutal-press"
                      >
                        {meta.nextLabel}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
