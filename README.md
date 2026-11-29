# Addaholic × Bakeaholic — The Living Menu

A mobile-first QR-based digital menu application for **Addaholic Café** and **Bakeaholic Bakery**, designed in the **Retro Adda** editorial aesthetic.

## Features

- **The Adda Stamp Entry**: ~1.2s animated introduction featuring the original Addaholic Café seal, rising chai steam, skip control, one-per-session playback, and `prefers-reduced-motion` support.
- **Dual Brand Menu**: Seamless switching between **Addaholic Café** (57 items across 16 categories) and **Bakeaholic Bakery** (shared homemade cookie records + counter notice).
- **Menu Browsing**: Instant product search, sticky horizontal category rail with scroll-spy, dietary filters (`All`, `Veg`, `Egg`, `Non-Veg` with strict egg/unclassified handling), serving-size variants, category add-ons, preorder badges, and expandable item descriptions.
- **Table URL Support**: Reads `/?table=01` from the URL to show the table badge in the header.

## Tech Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- Motion for React (`motion/react`)
- Lucide React

## Scripts

```bash
npm install
npm run dev      # Start local dev server
npm run lint     # Run oxlint
npm run build    # Type-check & build production bundle
```
