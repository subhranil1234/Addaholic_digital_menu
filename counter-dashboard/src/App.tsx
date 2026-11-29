import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellOff,
  Clock,
  RefreshCw,
  Settings,
  ShoppingBag,
  Trash2,
  Wifi,
} from 'lucide-react';
import {
  clearCounterOrders,
  fetchCounterOrders,
  getCounterApiEndpoint,
  LIVE_MENU_API_URL,
  setCounterApiEndpoint,
  updateOrderStatus,
  type SyncMode,
} from './services/counterService';
import {
  formatTokenNumber,
  type OrderRecord,
  type OrderStatus,
} from './types/order';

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

export function App() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [syncMode, setSyncMode] = useState<SyncMode>('local-sync');
  const [filter, setFilter] = useState<'active' | 'all'>('active');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [showSetup, setShowSetup] = useState<boolean>(false);
  const [apiInput, setApiInput] = useState<string>(() => {
    const current = getCounterApiEndpoint();
    return current === '/api/orders' ? '' : current;
  });
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const knownIdsRef = useRef<Set<string> | null>(null);

  const refreshOrders = useCallback(async () => {
    try {
      const result = await fetchCounterOrders();
      setError(null);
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
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not fetch counter orders.'
      );
    }
  }, [soundEnabled]);

  useEffect(() => {
    let cancelled = false;
    const poll = () => {
      fetchCounterOrders()
        .then((result) => {
          if (cancelled) return;
          setError(null);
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
        .catch((err) => {
          if (cancelled) return;
          setError(
            err instanceof Error
              ? err.message
              : 'Could not fetch counter orders.'
          );
        });
    };

    poll();
    const interval = window.setInterval(poll, 2500);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [soundEnabled]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshOrders();
    setRefreshing(false);
  };

  const handleStatusChange = async (id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    await updateOrderStatus(id, status);
  };

  const handleConnectEndpoint = (url: string) => {
    setCounterApiEndpoint(url);
    setApiInput(url);
    knownIdsRef.current = null;
    void refreshOrders();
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
      ? 'Cloud Sync (Supabase)'
      : syncMode === 'local-sync'
        ? 'Local Dev Sync'
        : 'Memory Sync';

  return (
    <div className="min-h-dvh bg-[#141310] text-[#F5E7CE]">
      <header className="sticky top-0 z-30 border-b border-[#3D352B] bg-[#141310]/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src="/assets/addaholic-logo.png"
              alt="Addaholic Cafe"
              className="h-10 w-10 rounded-full object-contain ring-1 ring-[#FFCC00]/50"
            />
            <div>
              <h1
                className="text-xl font-bold text-[#FFCC00] sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Addaholic Counter Dashboard
              </h1>
              <p className="text-xs text-[#D5C3A8]">
                Kitchen &amp; Counter Token Board · Standalone Staff App
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-2.5 py-1 text-xs font-bold text-[#FFCC00]">
            <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
            {syncLabel}
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        <section className="rounded-sm border-2 border-[#641321] bg-[#1A1713] p-4 brutal-shadow-gold sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setFilter('active')}
                className={`min-h-[40px] rounded-sm border px-3.5 text-xs font-bold ${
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
                className={`min-h-[40px] rounded-sm border px-3.5 text-xs font-bold ${
                  filter === 'all'
                    ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                    : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8]'
                }`}
              >
                All Today ({orders.length})
              </button>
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
                onClick={() => void clearCounterOrders('served').then(refreshOrders)}
                className="inline-flex min-h-[40px] items-center rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-semibold text-[#D5C3A8] hover:border-[#FFCC00]"
              >
                Clear Served
              </button>

              <button
                type="button"
                onClick={() => void clearCounterOrders('all').then(refreshOrders)}
                className="inline-flex min-h-[40px] items-center gap-1 rounded-sm border border-[#641321] bg-[#641321]/50 px-3 text-xs font-semibold text-[#FCA5A5] hover:bg-[#641321]"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset Day
              </button>

              <button
                type="button"
                onClick={() => setShowSetup((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-bold text-[#D5C3A8] hover:border-[#FFCC00]"
              >
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                Setup
              </button>
            </div>
          </div>

          {syncMode !== 'supabase' && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-[#FFCC00]/60 bg-[#641321]/35 p-3 text-xs">
              <div>
                <p className="font-bold text-[#FFCC00]">
                  Currently in {syncLabel} — not reading live Vercel/Supabase orders yet
                </p>
                <p className="mt-0.5 text-[#D5C3A8]">
                  Click to pull live orders directly from your deployed menu database, or add Supabase keys in Setup.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleConnectEndpoint(LIVE_MENU_API_URL)}
                className="inline-flex min-h-[40px] shrink-0 items-center rounded-sm border border-[#FFCC00] bg-[#FFCC00] px-3.5 text-xs font-extrabold uppercase tracking-wider text-[#141310] brutal-press"
              >
                Connect Live Menu DB
              </button>
            </div>
          )}

          {showSetup && (
            <div className="mt-4 space-y-3 rounded-sm border border-[#3D352B] bg-[#141310] p-4 text-xs text-[#D5C3A8]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleConnectEndpoint(apiInput);
                }}
                className="space-y-2"
              >
                <label
                  htmlFor="counter-api-url"
                  className="block font-bold uppercase tracking-wider text-[#FFCC00]"
                >
                  Orders API Endpoint (Leave blank for local / same-origin /api/orders)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="counter-api-url"
                    type="url"
                    value={apiInput}
                    onChange={(e) => setApiInput(e.target.value)}
                    placeholder={LIVE_MENU_API_URL}
                    className="min-h-[40px] flex-1 rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs text-[#F5E7CE]"
                  />
                  <button
                    type="submit"
                    className="min-h-[40px] rounded-sm border border-[#FFCC00] bg-[#FFCC00] px-3 text-xs font-extrabold text-[#141310]"
                  >
                    Save Endpoint
                  </button>
                  {apiInput && (
                    <button
                      type="button"
                      onClick={() => handleConnectEndpoint('')}
                      className="min-h-[40px] rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-xs font-semibold text-[#D5C3A8]"
                    >
                      Use Local
                    </button>
                  )}
                </div>
              </form>

              <div className="border-t border-[#3D352B] pt-3">
                <p className="font-bold text-[#FFCC00]">
                  Or connect directly via Supabase Env Vars on Vercel:
                </p>
                <ol className="mt-1.5 list-inside list-decimal space-y-1">
                  <li>
                    Run <code className="text-[#FFCC00]">supabase-schema.sql</code> in Supabase SQL Editor.
                  </li>
                  <li>
                    Add <code className="text-[#FFCC00]">SUPABASE_URL</code> and{' '}
                    <code className="text-[#FFCC00]">SUPABASE_SERVICE_ROLE_KEY</code> to{' '}
                    <strong>both</strong> Vercel projects (Menu &amp; Counter Dashboard).
                  </li>
                </ol>
              </div>
            </div>
          )}

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-sm border border-[#B94E32] bg-[#641321]/50 px-3 py-2 text-xs font-semibold text-[#F5E7CE]"
            >
              {error}
            </p>
          )}
        </section>

        <section className="mt-5" aria-label="Incoming orders">
          {visibleOrders.length === 0 ? (
            <div className="rounded-sm border border-[#3D352B] bg-[#1A1713] px-6 py-12 text-center">
              <p
                className="text-xl font-bold text-[#FFCC00]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                No {filter === 'active' ? 'active ' : ''}orders yet
              </p>
              <p className="mt-1 text-sm text-[#D5C3A8]">
                Orders placed by customers on the menu appear here with their counter Token Number and Table Number.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {visibleOrders.map((order) => {
                const meta = STATUS_BADGE[order.status];
                const isTakeaway =
                  order.orderType === 'takeaway' ||
                  order.tableNumber.toUpperCase() === 'TAKEAWAY';
                const nextButtonLabel =
                  meta.next === 'served' && isTakeaway
                    ? 'Mark Picked Up'
                    : meta.nextLabel;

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
                      <div className="flex items-start justify-between gap-2 border-b border-[#3D352B] pb-3">
                        <div className="flex items-center gap-2.5">
                          <span className="rounded-sm border-2 border-[#FFCC00] bg-[#641321] px-3 py-1 text-lg font-extrabold tracking-wider tabular-nums text-[#FFCC00]">
                            TOKEN {formatTokenNumber(order.tokenNumber)}
                          </span>
                          <div>
                            {isTakeaway ? (
                              <span className="inline-flex items-center gap-1 rounded-sm border border-[#B94E32] bg-[#B94E32] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#F5E7CE]">
                                <ShoppingBag className="h-3 w-3" aria-hidden="true" />
                                TAKEAWAY
                              </span>
                            ) : (
                              <p className="text-base font-extrabold text-[#F5E7CE]">
                                Table {order.tableNumber}
                              </p>
                            )}
                            <p className="mt-0.5 text-[11px] text-[#D5C3A8]">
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
                          className="inline-flex min-h-[40px] items-center rounded-sm border border-[#641321] bg-[#FFCC00] px-3.5 text-xs font-extrabold uppercase tracking-wider text-[#141310] brutal-press"
                        >
                          {nextButtonLabel}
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
    </div>
  );
}

export default App;
