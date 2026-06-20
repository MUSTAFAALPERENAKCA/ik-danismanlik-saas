# İK Danışmanlık AI Eşleştirme Platformu

Multi-tenant SaaS: İK danışmanlık firmaları kendi subdomain'leriyle çalışır, iş arayanlar
CV'lerini doğrudan firmaların başvuru sayfasından yükler, danışman pozisyon açtığında AI
havuzdaki CV'leri skorlayıp top-N (10/20/30) shortlist çıkarır.

Detaylı mimari ve karar gerekçeleri için: [`23-ik-danismanlik.md`](./23-ik-danismanlik.md)
(orijinal spec) ve proje geçmişindeki plan dosyası.

## Kurulum

```bash
npm install
cp .env.example .env.local   # değerleri doldur
npx drizzle-kit push          # Neon veritabanına şemayı uygula
npm run dev
```

### Gerekli servisler

- **Neon** — PostgreSQL veritabanı (`DATABASE_URL`)
- **Clerk** — auth + Organizations özelliği aktif edilmeli (her İK firması bir organization)
- **Anthropic** — CV parse ve AI eşleştirme için Claude API key
- **Cloudflare R2** — CV PDF dosyalarının saklanması
- **Stripe** — hem platform SaaS aboneliği (subscription) hem İK firmasının kendi
  müşterisine kestiği başarı ücreti faturaları (invoice) için kullanılır, webhook'lar
  bu ikisini ayrı event tipleriyle işler (`app/api/webhook/stripe/route.ts`)

### Webhook'lar (lokal test için Stripe CLI / ngrok gerekir)

- `app/api/webhook/clerk/route.ts` — yeni organization oluşunca `organizations` tablosuna satır ekler
- `app/api/webhook/stripe/route.ts` — invoice ödemeleri ve subscription durum değişiklikleri

## Mimari Notu — Tenant İzolasyonu

Tüm panel sorguları `lib/org.ts`'teki `requireOrgId()` ile aktif kullanıcının organization'ını
çözüp her query'de `organizationId` filtresi olarak kullanmalı. Bu proje için tek garanti
budur — yeni bir route/server action eklerken bu kontrolü atlamayın.

## Faz Durumu

- [x] Faz 1 — Next.js iskeleti, şema, panel CRUD, public başvuru sayfası, AI CV parse + eşleştirme
- [ ] Faz 2 — Clerk Organizations ile gerçek multi-tenant onboarding + subdomain routing testleri
- [ ] Faz 3 — Stripe subscription billing + plan limitleri
- [ ] Faz 4 — Email bildirimleri, n8n workflow'ları
