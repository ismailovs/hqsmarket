# Arzon Qurilish — Building Materials Telegram Bot

Telegram bot + Mini App marketplace for building materials in Uzbekistan, starting with **Khorezm region**.

Inspired by [@arzonaptekabot](https://t.me/arzonaptekabot) but for construction materials.

## Features

- Product search and price comparison across stores
- Region/city filtering (Khorezm: Urgench, Khiva, Hazorasp, Shovot, Gurlan)
- Telegram Mini App with filters, cart, and checkout
- Multi-item search in bot chat
- Store map links (Yandex Maps) and tap-to-call
- Lead generation and in-bot ordering
- Supplier admin panel with manual catalog + CSV import
- Partner API for automated price sync
- 15 demo stores with seeded products

## Project structure

```
building-materials-bot/
├── apps/
│   ├── bot/           # Telegram bot (Grammy + Express)
│   ├── web/           # Next.js Mini App + Admin panels
│   └── sync-worker/   # CSV import + Partner API
├── packages/
│   └── shared/        # Types, i18n, validation
└── supabase/
    ├── migrations/    # Schema + Khorezm seed data
    └── seed/          # Sample CSV price lists
```

## Prerequisites

- Node.js 20+
- Docker (for local Supabase)
- Telegram Bot Token from [@BotFather](https://t.me/BotFather)

## Setup

### 1. Install dependencies

```bash
cd building-materials-bot
npm ci
npm run build
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env with your TELEGRAM_BOT_TOKEN and Supabase keys
```

### 3. Start Supabase locally

```bash
npx supabase start
npx supabase db reset
```

Copy the `anon key` and `service_role key` from `supabase status` into `.env`.

### 4. Run all services

```bash
# Terminal 1 — Bot
npm run dev:bot

# Terminal 2 — Web (Mini App + Admin)
npm run dev:web

# Terminal 3 — Sync Worker
npm run dev:sync
```

### 5. Configure Telegram Bot

Production bot: [@hqsmarket](https://t.me/hqsmarket)

In [@BotFather](https://t.me/BotFather):

1. Create bot: `/newbot` → name it (e.g. `Arzon Qurilish`)
2. Copy token to `.env` as `TELEGRAM_BOT_TOKEN`
3. Set `NEXT_PUBLIC_BOT_USERNAME=hqsmarket` in `.env`
4. **Mini App URL** — Telegram requires **HTTPS** (localhost will NOT work):

```bash
# Terminal 1 — start web + bot
npm run start:all

# Terminal 2 — create HTTPS tunnel + register Menu Button
npm run tunnel:mini-app
```

Then restart bot (`npm run stop:all && npm run start:all`) and open the bot in Telegram → tap **🔍 Qidiruv** in the menu.

For production, set `WEB_APP_URL=https://your-domain.com` and run `npm run setup:telegram-menu`.

## URLs

| Service | URL |
|---------|-----|
| Home | http://localhost:3000 |
| **Mini App (Telegram UI)** | http://localhost:3000/mini-app |
| Super Admin | http://localhost:3000/admin |
| Store Panel | http://localhost:3000/admin/store |
| Bot health | http://localhost:3001/health |
| Sync worker | http://localhost:3002/health |

## Telegram Mini App UI

The Mini App at `/mini-app` is a full Telegram Web App interface (not native Telegram popups).

### Reply Keyboard (chat menu buttons)

The persistent menu at the bottom of the chat is a **Reply Keyboard** set from bot code:

```typescript
// apps/bot/src/keyboards/reply-menu.ts
replyMenuKeyboard(lang) // resize_keyboard + persistent
```

Buttons (UZ):
- 🔍 Materiallarni qidirish
- 🔍 📦 Bir nechta mahsulot qidirish
- Шахсий кабинет 👤
- Qanday foydalanish ❓
- 📝 Fikr qoldirish | Ma'lumot 📖
- Til 🌐

Shown after onboarding via `Bo'limni tanlang:`. Restore anytime with `/menu`.

### Mini App UI (Menu Button)

- **Main menu** — rounded purple-bordered buttons (search, multi-search, account, help, feedback, language)
- **Welcome popup** — modal overlay on first visit
- **Bottom navigation** — Home, Search, Favorites, Orders, Profile
- **Hero banner** — Khorezm branding with glassmorphism
- **Product cards** — glass-style cards with call, map, cart, favorites
- **Theme sync** — reads `Telegram.WebApp.themeParams` for colors
- **Animations** — Framer Motion on buttons, modals, and cards

Set the bot Menu Button in BotFather to your Mini App URL:
```
https://your-domain.com/mini-app
```

Or run automatically on bot startup (also via CLI):
```bash
npm run setup:telegram-menu
# Requires TELEGRAM_BOT_TOKEN and WEB_APP_URL (HTTPS in production)
```

The bot sets Menu Button text to **🔍 Qidiruv** and registers `/app`, `/search` commands.

**Logo & hero:** `apps/web/public/logo.svg` and `hero-bg.svg` (construction skyline + Khiva-style silhouette).

Tech: Next.js + Tailwind CSS + Framer Motion + Lucide icons + Telegram WebApp SDK script.

## Partner API

```bash
curl -X POST http://localhost:3002/sync/prices \
  -H "Content-Type: application/json" \
  -H "X-API-Key: demo-key-urganch-01" \
  -d '{
    "items": [
      { "product_name": "Sement M500 50kg", "unit": "qop", "price": 71000, "stock_qty": 500, "sku": "SEM-M500-50" }
    ]
  }'
```

## CSV Import

Use the sample file at `supabase/seed/sample-price-list.csv` or upload via Store Admin panel.

Demo API keys for seeded stores:
- `demo-key-urganch-01` — Qurilish Market Urganch
- `demo-key-xiva-01` — Xiva Qurilish Do'koni

## Khorezm Launch Checklist

1. Register production bot with BotFather
2. Deploy Supabase project (cloud) and run migrations
3. Deploy web app to Vercel with env vars
4. Deploy bot webhook to Railway/Fly.io
5. Onboard 10–30 real stores using `/partner` command
6. Import real price lists via CSV or API
7. Set `SUPER_ADMIN_TELEGRAM_IDS` for application notifications

## Languages

- Uzbek (primary)
- Russian (secondary)

## Quick start (local)

After `npx supabase start`:

```bash
npm run db:apply      # apply schema + Khorezm seed (once)
npm run stop:all      # free ports 3000–3002 if needed
npm run start:all     # bot + web + sync-worker
```

Then send `/start` to your Telegram bot.

| Service   | URL |
|-----------|-----|
| Bot health | http://127.0.0.1:3001/health |
| Mini App   | http://127.0.0.1:3000/mini-app |
| Supabase Studio | http://127.0.0.1:54323 |

## Troubleshooting — bot not working

1. **One-command restart**:
   ```bash
   npm run stop:all && npm run start:all
   ```

2. **Run the fix script** (clears webhook, checks Supabase):
   ```bash
   ./scripts/fix-bot.sh
   npm run dev:bot
   ```

2. **Start from project root** — `.env` lives here, not in `apps/bot/`:
   ```bash
   cd building-materials-bot
   npm run dev:bot
   ```

3. **Webhook blocks local polling** — cleared automatically on startup, or manually:
   ```bash
   curl "https://api.telegram.org/bot<YOUR_TOKEN>/deleteWebhook"
   ```

4. **Supabase must be running** for search/orders:
   ```bash
   npx supabase start
   npx supabase db reset
   ```
   Update `.env` keys from `npx supabase status` if needed.

5. **Port 3001 already in use** — kill the old stuck bot:
   ```bash
   lsof -ti :3001 | xargs kill
   ```
