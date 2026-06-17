# Khorezm Launch Guide

This guide covers onboarding 10–30 real building material stores in Khorezm for public launch.

## Pre-launch (you)

1. **Create Telegram bot** via [@BotFather](https://t.me/BotFather)
   - Bot name: `Arzon Qurilish` (or your brand)
   - Username: e.g. `@ArzonQurilishBot`
   - Menu Button → Web App → `https://your-domain.com/mini-app`

2. **Deploy Supabase (cloud)**
   ```bash
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   ```

3. **Deploy apps**
   - Web → Vercel (`apps/web`)
   - Bot → Railway/Fly.io (`apps/bot`, set `WEBHOOK_URL`)
   - Sync worker → Railway (`apps/sync-worker`)

4. **Set environment variables** (production)
   - `TELEGRAM_BOT_TOKEN`
   - `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_*`
   - `WEB_APP_URL` (production domain)
   - `SUPER_ADMIN_TELEGRAM_IDS` (your Telegram user ID)

## Store recruitment script (Uzbek)

```
Assalomu alaykum! Men Arzon Qurilish loyihasidan qo'ng'iroq qilyapman.
Bu Telegram bot orqali mijozlar sizning do'koningizdagi qurilish materiallarini qidiradi va narxlarni taqqoslaydi.

Bepul ro'yxatdan o'tish — faqat narxlar ro'yxatini CSV fayl orqali yuborasiz.
Bot: @ArzonQurilishBot

Qiziqsangiz, telefon raqamingiz va do'kon manzilingizni yuboring.
```

## Store onboarding steps

| Step | Action | Who |
|------|--------|-----|
| 1 | Store sends `/partner` in bot or calls you | Store owner |
| 2 | You approve in Admin panel | Super admin |
| 3 | Store gets API key automatically | System |
| 4 | Import price list via CSV or API | Store owner |
| 5 | Test search for their products | You |
| 6 | Link `owner_telegram_id` for order notifications | Super admin |

## Sample price lists

Pre-built CSV templates in `supabase/seed/`:

| File | Store | API Key |
|------|-------|---------|
| `sample-price-list.csv` | Qurilish Market Urganch | `demo-key-urganch-01` |
| `store-urganch-arzon-sement.csv` | Arzon Sement Urganch | `demo-key-urganch-02` |
| `store-xiva-qurilish.csv` | Xiva Qurilish Do'koni | `demo-key-xiva-01` |
| `store-hazorasp.csv` | Hazorasp Sement Savdo | `demo-key-hazorasp-01` |

## Import price list

```bash
curl -X POST https://your-sync-worker/import/csv \
  -H "Content-Type: application/json" \
  -H "X-API-Key: STORE_API_KEY" \
  -d @- << 'EOF'
{
  "csv": "product_name,category,brand,unit,price,stock_qty,sku\nSement M500 50kg,sement,Akhangar,qop,72000,500,SEM-M500-50"
}
EOF
```

Or use the Store Admin panel at `/admin/store`.

## Target cities (Phase 1)

1. **Urganch** — 8–12 stores (priority)
2. **Xiva** — 3–5 stores
3. **Hazorasp** — 2–3 stores
4. **Shovot, Gurlan** — 1–2 stores each

## Launch criteria

- [ ] 10+ approved stores with active price lists
- [ ] Search returns results in < 2 seconds
- [ ] Orders reach store Telegram within 30 seconds
- [ ] Mini App opens from bot Menu Button
- [ ] 5 real contractor test users completed a search

## Post-launch

- Monitor complaints via bot report button
- Remind stores to update prices weekly (CSV or API)
- Expand to other Khorezm districts, then other regions
