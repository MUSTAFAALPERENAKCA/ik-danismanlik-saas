# Kadro AI — Freelance & Küçük Ajanslar için Açık Kaynak Aday Eşleştirme

Freelance İK danışmanları ve 2-10 kişilik butik recruitment ajansları için: iş arayanlar
CV'lerini doğrudan senin başvuru sayfana yükler, sen bir pozisyon açtığında yapay zeka
havuzdaki tüm CV'leri pozisyonla karşılaştırıp en uygun adayları (top 10/20/30, sen seçersin)
gerekçeli bir skorla önüne getirir. Her CV'yi tek tek okuma derdi yok.

**Tamamen açık kaynak (MIT) ve tek kullanıcılık.** Kendi sunucunda barındırırsın, kendi
markanla (`AGENCY_NAME`) çalışır, ihtiyacına göre fork'layıp düzenlersin. Birden fazla firmayı
ayrı ayrı barındıran bir SaaS değil — kendi işin için kendi kopyanı çalıştırdığın bir araç.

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
cp .env.example .env.local   # değerleri kendi bilgilerinle doldur
npx drizzle-kit push          # veritabanına şemayı uygula
npm run dev
```

Gerçek servis anahtarı olmadan, sahte verilerle arayüzü görmek istersen `DEMO_MODE=true`
ile çalıştırabilirsin (aşağıdaki "Demo Modu" bölümüne bak).

### Gerekli servisler

- **Postgres** — Neon, kendi sunucunda/Docker'da çalışan herhangi bir Postgres (`DATABASE_URL`)
- **Clerk** — basit auth, panelini sadece senin görebilmen için
- **Anthropic** — CV parse ve AI eşleştirme için Claude API key
- **Cloudflare R2** (veya herhangi bir S3-uyumlu storage) — CV PDF dosyalarının saklanması
- **Stripe** — opsiyonel, sadece kendi müşterine kestiğin başarı ücreti faturalandırmasını
  otomatikleştirmek istersen gerekir; kullanmayacaksan `app/api/fatura` ve `invoices`
  tablosunu hiç çağırmadan da projeyi kullanabilirsin.

### Demo Modu

`DEMO_MODE=true` ortam değişkeniyle çalıştırıldığında Clerk/Anthropic/Stripe/R2 anahtarı
gerekmeden, `db/seed.ts` ile doldurulmuş sahte verilerle panel render edilir — kendi
kopyanı kurduktan sonra arayüze hızlıca göz atmak için kullanışlı. **Production'da asla
açılmamalı.**

```bash
npm run db:seed   # .env.local'da DEMO_MODE=true ve bir Postgres bağlantısı olmalı
```

### Webhook'lar (opsiyonel — Stripe kullanıyorsan, lokal test için Stripe CLI gerekir)

- `app/api/webhook/stripe/route.ts` — başarı ücreti faturalarının ödenme/gecikme durumunu günceller

## Kendi İhtiyacına Göre Uyarlamak İçin

- Başarı ücreti / Stripe faturalandırma sektörüne uymuyorsa `app/api/fatura` ve `invoices`
  tablosunu kaldırabilirsin.
- AI eşleştirme prompt'u `lib/match.ts` içinde — kendi sektörüne/kriterlerine göre
  düzenleyebilirsin.
- `lib/cv.ts`'teki CV parse prompt'u da aynı şekilde özelleştirilebilir.

## Katkı

PR'lar ve issue'lar açık. Kendi kullanımın için yaptığın bir iyileştirmeyi geri katkı olarak
göndermek istersen memnuniyetle bakarım.

## Lisans

MIT — [`LICENSE`](./LICENSE). Dilediğin gibi kullan, değiştir, dağıt.
