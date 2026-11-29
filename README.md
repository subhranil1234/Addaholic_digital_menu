# Addaholic × Bakeaholic — The Living Menu & Table Ordering

A mobile-first QR-based digital menu and table-ordering application for **Addaholic Café** and **Bakeaholic Bakery**, designed in the **Retro Adda** editorial aesthetic.

## Features

- **The Adda Stamp Entry**: ~4.7s animated introduction featuring the original Addaholic Café seal, rising chai steam, skip control, one-per-session playback, and `prefers-reduced-motion` support.
- **Dual Brand Menu**: Seamless switching between **Addaholic Café** (57 items across 16 categories) and **Bakeaholic Bakery** (shared homemade cookie records + counter notice).
- **Direct Table Ordering**: Customers add items, choose serving sizes (e.g., Tea Small/Big) and add-ons (`Extra Cheese ₹25`, `Extra Mayo Dip ₹25`), and enter/confirm their **Table Number** before placing an order.
- **Counter-Only Token System (`/counter`)**: Placing an order generates a sequential daily **Token Number (`#01`, `#02`, ...)** visible **only on the `/counter` board** so staff can memorize and track orders (`New` → `Preparing` → `Ready` → `Served`), while customers only see `"Order Placed for Table XX"`.

## Cross-Device Counter Sync on Vercel (Recommended)

Out of the box, `/api/orders` runs on Vercel with an in-memory fallback (and local browser sync for single-device testing). To persist orders reliably across every customer phone and your counter tablet/PC:

1. Create a free project on [Supabase](https://supabase.com/) and run `supabase-schema.sql` in the SQL Editor.
2. In Vercel → **Project Settings → Environment Variables**, add:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - *(Optional)* `VITE_COUNTER_WHATSAPP` (e.g. `919876543210` for an optional customer WhatsApp copy button)
3. Redeploy on Vercel.

## Scripts

```bash
npm install
npm run dev      # Start local dev server (with live /api/orders sync)
npm run lint     # Run oxlint
npm run build    # Type-check & build production bundle
```
