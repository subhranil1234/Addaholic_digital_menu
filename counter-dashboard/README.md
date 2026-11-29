# Addaholic — Standalone Counter Token Dashboard

This is a **completely separate** staff application for receiving incoming table orders and viewing counter-only Token Numbers (`#01`, `#02`, ...).

## Deploy Separately on Vercel

1. Import the repository into a **new Vercel project** and set **Root Directory** to `counter-dashboard` (or host this folder in its own repository).
2. To connect the Customer Menu (`https://addaholic-digital-menu.vercel.app`) to this Counter Dashboard:
   - **Recommended (Supabase):** Run `supabase-schema.sql` in a free Supabase project, then add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to **both** Vercel projects.
   - **Or direct API link:** Set `VITE_ORDERS_API_URL=https://<your-counter-dashboard>.vercel.app/api/orders` on the Customer Menu Vercel project.

## Local Development

```bash
npm install
npm run dev    # Runs on http://localhost:5174/
```
