# Kadro AI — Freelance & Küçük Ajanslar için Açık Kaynak Aday Eşleştirme

Freelance İK danışmanları ve 2-10 kişilik butik recruitment ajansları için: iş arayanlar
CV'lerini doğrudan senin başvuru sayfana yükler, sen bir pozisyon açtığında yapay zeka
havuzdaki tüm CV'leri pozisyonla karşılaştırıp en uygun adayları (top 10/20/30, sen seçersin)
gerekçeli bir skorla önüne getirir. Her CV'yi tek tek okuma derdi yok.

**Tamamen açık kaynak (MIT).** Kendi ajansın/freelance işin için ihtiyacın olduğu şekilde
fork'la, düzenle, kendi sunucunda barındır. Çoklu-firma SaaS olarak da, tek kişilik kullanım
için sadeleştirilmiş haliyle de kullanılabilir şekilde tasarlandı.

## Ekran Görüntüleri

| | |
|---|---|
| ![Pozisyon eşleştirme — AI skorları](screenshots/05-pozisyon-eslestirme.png) | ![Aday havuzu](screenshots/06-aday-havuzu.png) |
| Pozisyon detayında AI'ın adayları nasıl skorladığı ve gerekçelendirdiği | Hibrit aday havuzu — adaylar kendi başvurur, sen de manuel ekleyebilirsin |
| ![Genel bakış](screenshots/03-panel-genel-bakis.png) | ![Faturalar](screenshots/08-faturalar.png) |
| Panel genel bakış | Başarı ücreti faturalandırma takibi |

Daha fazla ekran görüntüsü: [`screenshots/`](./screenshots)

## Neden bu proje?

Bir freelance recruiter ayda 10-15 pozisyonla çalışıyorsa, her pozisyon için gelen 30-50
CV'nin gerçekten uygun olanı genelde 5 tanedir. Geri kalan zaman, sonunda eleyeceğin CV'leri
okumaya gidiyor. Bu proje tam olarak bu adımı otomatikleştirmek için var: havuzu sen
büyütüyorsun (adaylar kendi başvuruyor + sen manuel ekliyorsun), AI eşleştirmeyi yapıyor,
sen sadece shortlist'i değerlendiriyorsun.

## Kurulum

```bash
git clone https://github.com/MUSTAFAALPERENAKCA/ik-danismanlik-saas.git
cd ik-danismanlik-saas
npm install
cp .env.example .env.local   # değerleri doldur
npx drizzle-kit push          # veritabanına şemayı uygula
npm run dev
```

Gerçek servis anahtarı olmadan, sahte verilerle arayüzü görmek istersen `DEMO_MODE=true`
ile çalıştırabilirsin (aşağıdaki "Demo Modu" bölümüne bak).

### Gerekli servisler

- **Postgres** — Neon (production) veya kendi sunucunda/Docker'da çalışan herhangi bir
  Postgres (`DATABASE_URL`)
- **Clerk** — auth + Organizations özelliği (tek kişilik kullanımda tek bir organization
  yeterli, çoklu firma için her firma kendi organization'ı olur)
- **Anthropic** — CV parse ve AI eşleştirme için Claude API key
- **Cloudflare R2** (veya herhangi bir S3-uyumlu storage) — CV PDF dosyalarının saklanması
- **Stripe** — opsiyonel. Sadece başarı ücreti faturalandırmasını ve/veya çoklu-firma SaaS
  aboneliğini kullanmak istiyorsan gerekir; tek kişilik kullanımda bu kısmı hiç çağırmadan
  da projeyi kullanabilirsin.

### Demo Modu

`DEMO_MODE=true` ortam değişkeniyle çalıştırıldığında Clerk/Anthropic/Stripe/R2 anahtarı
gerekmeden, `db/seed.ts` ile doldurulmuş sahte verilerle panel render edilir — fork'ladıktan
sonra arayüze hızlıca göz atmak veya kendi ekran görüntülerini almak için kullanışlı.
**Production'da asla açılmamalı.**

```bash
npm run db:seed   # .env.local'da DEMO_MODE=true ve yerel bir Postgres olmalı
```

### Webhook'lar (lokal test için Stripe CLI / ngrok gerekir)

- `app/api/webhook/clerk/route.ts` — yeni organization oluşunca `organizations` tablosuna satır ekler
- `app/api/webhook/stripe/route.ts` — invoice ödemeleri ve subscription durum değişiklikleri

## Mimari Notu — Tenant İzolasyonu

Çoklu-firma kullanımda tüm panel sorguları `lib/org.ts`'teki `requireOrgId()` ile aktif
kullanıcının organization'ını çözüp her query'de `organizationId` filtresi olarak
kullanmalı. Yeni bir route/server action eklerken bu kontrolü atlamayın.

## Kendi İhtiyacına Göre Uyarlamak İçin

- Tek kişilik kullanım yetiyorsa: `organizations` tablosunu ve multi-tenant kontrollerini
  kaldırıp tek bir sabit organization ile çalışabilirsin (demo modundaki yaklaşımın aynısı).
- Başarı ücreti / Stripe faturalandırma sektörüne uymuyorsa `app/api/fatura` ve `invoices`
  tablosunu kaldırabilirsin.
- AI eşleştirme prompt'u `lib/match.ts` içinde — kendi sektörüne/kriterlerine göre
  düzenleyebilirsin.

## Katkı

PR'lar ve issue'lar açık. Kendi kullanımın için yaptığın bir iyileştirmeyi geri katkı olarak
göndermek istersen memnuniyetle bakarım.

## Lisans

MIT — [`LICENSE`](./LICENSE). Dilediğin gibi kullan, değiştir, dağıt.
