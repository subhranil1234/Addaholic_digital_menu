import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  Utensils,
  X,
} from 'lucide-react';
import { getCartLineUnitPrice, useCart } from '../../context/cartHelpers';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  buildCustomerWhatsAppUrl,
  getCounterWhatsAppNumber,
  submitTableOrder,
} from '../../services/orderService';
import type { OrderRecord, OrderType } from '../../types/order';
import { DietaryMark } from '../BrandIllustrations';

interface OrderSheetProps {
  open: boolean;
  initialTable: string | null;
  onClose: () => void;
}

const QUICK_TABLES = ['01', '02', '03', '04', '05', '06', '07', '08'];

export function OrderSheet({ open, initialTable, onClose }: OrderSheetProps) {
  const {
    items,
    totalAmount,
    updateQuantity,
    toggleItemAddOn,
    clearCart,
    toOrderLineItems,
  } = useCart();
  const reducedMotion = usePrefersReducedMotion();

  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [tableInput, setTableInput] = useState<string>(initialTable ?? '');
  const [notes, setNotes] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(
    null
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleClose = () => {
    if (confirmedOrder) {
      setConfirmedOrder(null);
    }
    setError(null);
    onClose();
  };

  const submitOrderNow = async () => {
    setError(null);

    if (items.length === 0) {
      setError('Add at least one item to place an order.');
      return;
    }

    let resolvedTable = 'TAKEAWAY';
    if (orderType === 'dine-in') {
      const cleanedTable = tableInput
        .trim()
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 12);

      if (!cleanedTable) {
        setError(
          'Please enter your table number or switch to Takeaway before placing the order.'
        );
        return;
      }
      resolvedTable = cleanedTable;
    }

    setSubmitting(true);
    try {
      const { order } = await submitTableOrder({
        orderType,
        tableNumber: resolvedTable,
        items: toOrderLineItems(),
        notes: notes.trim() || undefined,
        totalAmount,
      });
      clearCart();
      setNotes('');
      setConfirmedOrder(order);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not send order. Please call our staff.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    void submitOrderNow();
  };

  const whatsappNumber = getCounterWhatsAppNumber();
  const whatsappUrl =
    confirmedOrder && whatsappNumber
      ? buildCustomerWhatsAppUrl(whatsappNumber, confirmedOrder)
      : '';

  const isConfirmedTakeaway =
    confirmedOrder?.orderType === 'takeaway' ||
    confirmedOrder?.tableNumber === 'TAKEAWAY';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Review and place order"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
          />

          {/* Sheet */}
          <motion.div
            initial={reducedMotion ? false : { y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative z-10 flex max-h-[90dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-md border-2 border-[#FFCC00] bg-[#141310] text-[#F5E7CE] brutal-shadow-gold sm:rounded-sm"
          >
            {/* Sheet Header */}
            <div className="flex items-center justify-between border-b-2 border-[#641321] bg-[#641321] px-4 py-3 text-[#FFCC00]">
              <div>
                <h2
                  className="text-xl font-bold text-[#FFCC00]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {confirmedOrder ? 'Order Sent to Counter' : 'Your Order'}
                </h2>
                <p className="text-xs text-[#F5E7CE]/90">
                  {confirmedOrder
                    ? 'Our kitchen has received your order.'
                    : 'Review your items & choose Table or Takeaway.'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close order sheet"
                className="flex h-10 w-10 items-center justify-center rounded-sm border border-[#FFCC00]/50 text-[#FFCC00] hover:bg-[#141310]/40"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {confirmedOrder ? (
                <div className="space-y-4 py-2 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FFCC00] bg-[#641321] text-[#FFCC00]">
                    <CheckCircle2 className="h-9 w-9" aria-hidden="true" />
                  </div>

                  <div>
                    <span className="inline-block rounded-sm border border-[#FFCC00] bg-[#25211D] px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-[#FFCC00]">
                      {isConfirmedTakeaway
                        ? 'Takeaway'
                        : `Table ${confirmedOrder.tableNumber}`}
                    </span>
                    <h3
                      className="mt-2 text-2xl font-bold text-[#F5E7CE]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {isConfirmedTakeaway
                        ? 'Takeaway Order Placed'
                        : `Order Placed for Table ${confirmedOrder.tableNumber}`}
                    </h3>
                    <p className="mt-1 text-sm text-[#D5C3A8]">
                      {isConfirmedTakeaway
                        ? 'Your takeaway order has been sent directly to the counter. Please collect it from the counter when ready.'
                        : 'Your order has been sent directly to the counter. Our staff will bring it to your table shortly.'}
                    </p>
                  </div>

                  <div className="rounded-sm border border-[#3D352B] bg-[#1A1713] p-3 text-left">
                    <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#FFCC00]">
                      Ordered Items
                    </p>
                    <ul className="space-y-1.5 text-sm">
                      {confirmedOrder.items.map((line, idx) => (
                        <li
                          key={`${line.itemId}-${idx}`}
                          className="flex items-start justify-between gap-2"
                        >
                          <span className="text-[#F5E7CE]">
                            <strong className="text-[#FFCC00]">
                              {line.quantity}×
                            </strong>{' '}
                            {line.name}
                            {line.variantLabel ? ` (${line.variantLabel})` : ''}
                            {line.addOns.length > 0
                              ? ` + ${line.addOns.map((a) => a.name).join(', ')}`
                              : ''}
                          </span>
                          <span className="shrink-0 font-bold tabular-nums text-[#FFCC00]">
                            ₹{line.lineTotal}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {confirmedOrder.notes && (
                      <p className="mt-2 border-t border-[#3D352B] pt-2 text-xs text-[#D5C3A8]">
                        Note: {confirmedOrder.notes}
                      </p>
                    )}
                    <div className="mt-2.5 flex items-center justify-between border-t border-[#3D352B] pt-2 text-base font-extrabold">
                      <span>Total</span>
                      <span className="tabular-nums text-[#FFCC00]">
                        ₹{confirmedOrder.totalAmount}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 pt-1">
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-sm border border-[#4ADE80] bg-[#14532D] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#ECFDF5] brutal-press"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        Also Notify Counter on WhatsApp
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={handleClose}
                      className="inline-flex min-h-[46px] w-full items-center justify-center rounded-sm border-2 border-[#641321] bg-[#FFCC00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#141310] brutal-shadow-burgundy brutal-press"
                    >
                      Order More Items
                    </button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-base font-semibold text-[#F5E7CE]">
                    Your order list is empty.
                  </p>
                  <p className="mt-1 text-xs text-[#D5C3A8]">
                    Tap + Add next to any item on the menu to start ordering.
                  </p>
                </div>
              ) : (
                <form
                  id="place-order-form"
                  onSubmit={handlePlaceOrder}
                  className="space-y-4"
                >
                  {/* Line Items */}
                  <div className="divide-y divide-[#3D352B] rounded-sm border border-[#3D352B] bg-[#1A1713] px-3">
                    {items.map((line) => {
                      const unitWithAddOns = getCartLineUnitPrice(line);
                      return (
                        <div key={line.cartKey} className="py-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <DietaryMark type={line.dietaryType} />
                                <p className="text-sm font-semibold text-[#F5E7CE]">
                                  {line.name}
                                  {line.variantLabel
                                    ? ` (${line.variantLabel})`
                                    : ''}
                                </p>
                              </div>
                              {line.preorder && (
                                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#FFCC00]">
                                  <Clock className="h-2.5 w-2.5" aria-hidden="true" />
                                  Preorder item
                                </span>
                              )}
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                              <div className="inline-flex items-center gap-1 rounded-sm border border-[#FFCC00] bg-[#25211D] px-1 py-0.5">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(line.cartKey, -1)}
                                  aria-label={`Decrease quantity of ${line.name}`}
                                  className="flex h-7 w-7 items-center justify-center text-[#FFCC00] hover:bg-[#641321]"
                                >
                                  <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                                <span className="min-w-[18px] text-center text-xs font-bold tabular-nums text-[#F5E7CE]">
                                  {line.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(line.cartKey, 1)}
                                  aria-label={`Increase quantity of ${line.name}`}
                                  className="flex h-7 w-7 items-center justify-center text-[#FFCC00] hover:bg-[#641321]"
                                >
                                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                              </div>
                              <span className="min-w-[46px] text-right text-sm font-bold tabular-nums text-[#FFCC00]">
                                ₹{unitWithAddOns * line.quantity}
                              </span>
                            </div>
                          </div>

                          {/* Optional Add-ons for eligible categories */}
                          {line.availableAddOns && line.availableAddOns.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5 pl-6">
                              {line.availableAddOns.map((addOn) => {
                                const selected = line.selectedAddOns.some(
                                  (a) => a.id === addOn.id
                                );
                                return (
                                  <button
                                    key={addOn.id}
                                    type="button"
                                    onClick={() =>
                                      toggleItemAddOn(line.cartKey, addOn)
                                    }
                                    className={`inline-flex min-h-[30px] items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                                      selected
                                        ? 'border-[#FFCC00] bg-[#641321] text-[#FFCC00]'
                                        : 'border-[#3D352B] bg-[#25211D] text-[#D5C3A8] hover:border-[#985B32]'
                                    }`}
                                  >
                                    <span>{selected ? '✓' : '+'}</span>
                                    <span>
                                      {addOn.name} (+₹{addOn.price})
                                    </span>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Kitchen Note */}
                  <div>
                    <label
                      htmlFor="order-kitchen-note"
                      className="block text-xs font-bold uppercase tracking-wider text-[#D5C3A8]"
                    >
                      Kitchen Note (Optional)
                    </label>
                    <input
                      id="order-kitchen-note"
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      maxLength={140}
                      placeholder={
                        orderType === 'takeaway'
                          ? 'e.g. Your name, less sugar in chai, extra tissue...'
                          : 'e.g. Less sugar in chai, extra spicy...'
                      }
                      className="mt-1 min-h-[42px] w-full rounded-sm border border-[#3D352B] bg-[#25211D] px-3 text-sm text-[#F5E7CE] placeholder-[#D5C3A8]/55 focus:border-[#FFCC00] focus:outline-none"
                    />
                  </div>

                  {/* Order Type: Dine-In (Table) vs Takeaway */}
                  <div className="rounded-sm border-2 border-[#641321] bg-[#25211D] p-3">
                    <span className="block text-xs font-extrabold uppercase tracking-wider text-[#FFCC00]">
                      Order Option *
                    </span>

                    <div
                      role="radiogroup"
                      aria-label="Order type"
                      className="mt-2 grid grid-cols-2 gap-2"
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={orderType === 'dine-in'}
                        onClick={() => {
                          setOrderType('dine-in');
                          setError(null);
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-2 rounded-sm border-2 px-3 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                          orderType === 'dine-in'
                            ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                            : 'border-[#3D352B] bg-[#141310] text-[#D5C3A8] hover:border-[#985B32]'
                        }`}
                      >
                        <Utensils className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Table Dine-In</span>
                      </button>

                      <button
                        type="button"
                        role="radio"
                        aria-checked={orderType === 'takeaway'}
                        onClick={() => {
                          setOrderType('takeaway');
                          setError(null);
                        }}
                        className={`flex min-h-[44px] items-center justify-center gap-2 rounded-sm border-2 px-3 text-xs font-extrabold uppercase tracking-wider transition-colors ${
                          orderType === 'takeaway'
                            ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                            : 'border-[#3D352B] bg-[#141310] text-[#D5C3A8] hover:border-[#985B32]'
                        }`}
                      >
                        <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Takeaway</span>
                      </button>
                    </div>

                    {orderType === 'dine-in' ? (
                      <div className="mt-3 border-t border-[#3D352B] pt-3">
                        <label
                          htmlFor="order-table-number"
                          className="block text-xs font-bold uppercase tracking-wider text-[#F5E7CE]"
                        >
                          Confirm Your Table Number *
                        </label>

                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {QUICK_TABLES.map((tbl) => {
                            const active = tableInput.trim() === tbl;
                            return (
                              <button
                                key={tbl}
                                type="button"
                                onClick={() => {
                                  setTableInput(tbl);
                                  setError(null);
                                }}
                                className={`min-h-[36px] min-w-[40px] rounded-sm border px-2 text-xs font-extrabold transition-colors ${
                                  active
                                    ? 'border-[#FFCC00] bg-[#FFCC00] text-[#141310]'
                                    : 'border-[#3D352B] bg-[#141310] text-[#D5C3A8] hover:border-[#FFCC00]'
                                }`}
                              >
                                {tbl}
                              </button>
                            );
                          })}
                        </div>

                        <input
                          id="order-table-number"
                          type="text"
                          value={tableInput}
                          onChange={(e) => {
                            setTableInput(e.target.value);
                            if (error) setError(null);
                          }}
                          placeholder="Enter table number (e.g. 01, 09, A2)"
                          className="mt-2.5 min-h-[44px] w-full rounded-sm border border-[#3D352B] bg-[#141310] px-3 text-sm font-bold text-[#FFCC00] placeholder-[#D5C3A8]/50 focus:border-[#FFCC00] focus:outline-none"
                        />
                      </div>
                    ) : (
                      <div className="mt-3 rounded-sm border border-dashed border-[#FFCC00]/50 bg-[#141310] px-3 py-2.5 text-xs text-[#F5E7CE]">
                        <p className="font-bold text-[#FFCC00]">
                          Takeaway Selected
                        </p>
                        <p className="mt-0.5 text-[#D5C3A8]">
                          No table number needed — your order will be sent straight to the counter for takeaway pickup.
                        </p>
                      </div>
                    )}
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="rounded-sm border border-[#B94E32] bg-[#641321]/60 px-3 py-2 text-xs font-semibold text-[#F5E7CE]"
                    >
                      {error}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Footer CTA for active order form */}
            {!confirmedOrder && items.length > 0 && (
              <div className="flex items-center justify-between gap-3 border-t border-[#3D352B] bg-[#1A1713] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                <button
                  type="button"
                  onClick={clearCart}
                  aria-label="Clear all items"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-sm border border-[#3D352B] px-3 text-xs font-semibold text-[#D5C3A8] hover:border-[#B94E32] hover:text-[#FCA5A5]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Clear
                </button>

                <button
                  type="button"
                  onClick={() => void submitOrderNow()}
                  disabled={submitting}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-sm border-2 border-[#641321] bg-[#FFCC00] px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#141310] brutal-shadow-burgundy brutal-press disabled:opacity-60"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {submitting
                      ? 'Sending to Counter...'
                      : orderType === 'takeaway'
                        ? `Place Takeaway Order · ₹${totalAmount}`
                        : `Place Order · ₹${totalAmount}`}
                  </span>
                </button>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
