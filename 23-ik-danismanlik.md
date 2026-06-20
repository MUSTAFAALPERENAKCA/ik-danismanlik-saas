# 23 — İK / Yetenek Danışmanlığı Aday Takibi Sistemi

> Freelance İK danışmanı veya küçük ajans için aday tarama + müşteri pozisyon + görüşme planı + faturalandırma.

## Proje Özeti

Bireysel İK danışmanı / yetenek avcısı için **pozisyon yönetimi + CV havuzu + AI eşleştirme + görüşme takip + başarı ücreti**. Müşteri pozisyon açıyor, danışman CV'leri sisteme yüklüyor, AI pozisyonla eşleştirme yapıyor, shortlist oluşturuyor, görüşmeleri organize ediyor. İşe alım gerçekleşince başarı ücreti faturalandırılıyor.

## Hedef Müşteri

- Bireysel freelance recruiter / yetenek avcısı
- 2-10 kişilik butik İK ajansı
- Aylık 5-30 aktif pozisyon
- Acı nokta: Excel + Notion + LinkedIn DM kaos, kimin CV'si nerede belli değil

## Fiyat Modeli

- Kurulum: **$700-$1,100**
- Aylık: **$120-$200**

## Teknoloji Yığını

Next.js 16, Clerk, Neon+Drizzle, Stripe (invoice), Anthropic Claude (CV parse + eşleştirme), R2 (CV PDF).

## .env

```
AGENCY_NAME=Kadro Danışmanlık
ANTHROPIC_API_KEY=xxx
SUCCESS_FEE_PCT=15
```

## Veritabanı Şeması

```typescript
export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  industry: text("industry"),
  size: text("size"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
});

export const positions = pgTable("positions", {
  id: uuid("id").defaultRandom().primaryKey(),
  clientId: uuid("client_id").references(() => clients.id),
  title: text("title").notNull(),
  seniority: text("seniority"),
  location: text("location"),
  remote: text("remote", { enum: ["ofis", "hibrit", "uzaktan"] }),
  salaryMin: integer("salary_min"),
  salaryMax: integer("salary_max"),
  currency: text("currency").default("TL"),
  description: text("description"),
  requirements: jsonb("requirements").$type<string[]>().default([]),
  niceToHave: jsonb("nice_to_have").$type<string[]>().default([]),
  status: text("status", { enum: ["aktif", "kapandi", "iptal"] }).default("aktif"),
  feePct: integer("fee_pct").default(15),
  createdAt: timestamp("created_at").defaultNow(),
});

export const candidates = pgTable("candidates", {
  id: uuid("id").defaultRandom().primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name"),
  email: text("email"),
  phone: text("phone"),
  linkedinUrl: text("linkedin_url"),
  currentTitle: text("current_title"),
  currentCompany: text("current_company"),
  yearsExperience: integer("years_experience"),
  skills: jsonb("skills").$type<string[]>().default([]),
  education: text("education"),
  cvKey: text("cv_key"),
  cvText: text("cv_text"), // AI parsed
  tags: jsonb("tags").$type<string[]>().default([]),
  notes: text("notes"),
  addedAt: timestamp("added_at").defaultNow(),
});

export const applications = pgTable("applications", {
  id: uuid("id").defaultRandom().primaryKey(),
  positionId: uuid("position_id").references(() => positions.id),
  candidateId: uuid("candidate_id").references(() => candidates.id),
  aiScore: integer("ai_score"), // 0-100
  aiReasoning: text("ai_reasoning"),
  status: text("status", {
    enum: ["aday", "shortlist", "gorusme", "teklif", "kabul", "red", "ise-baslama"]
  }).default("aday"),
  rejectReason: text("reject_reason"),
  interviewNotes: text("interview_notes"),
  offerAmount: integer("offer_amount"),
  startDate: date("start_date"),
});

export const invoices = pgTable("invoices", {
  id: uuid("id").defaultRandom().primaryKey(),
  positionId: uuid("position_id").references(() => positions.id),
  amount: integer("amount").notNull(),
  stripeInvoiceId: text("stripe_invoice_id"),
  status: text("status", { enum: ["kesildi", "odendi", "gecikti", "iade"] }).default("kesildi"),
  issuedAt: timestamp("issued_at").defaultNow(),
  paidAt: timestamp("paid_at"),
});
```

## Sayfa Yapısı

```
app/
├── page.tsx                          # Danışman profili + hizmetler
├── panel/
│   ├── page.tsx                      # Açık pozisyon + ilerleme
│   ├── pozisyon/page.tsx             # Tüm pozisyonlar
│   ├── pozisyon/[id]/page.tsx        # Pipeline (aday → shortlist → ...)
│   ├── pozisyon/yeni/page.tsx
│   ├── aday/page.tsx                 # CV havuzu + filtre
│   ├── aday/[id]/page.tsx            # CV + uygulamalar + not
│   ├── aday/yeni/page.tsx            # CV upload (AI parse)
│   ├── musteri/page.tsx
│   └── fatura/page.tsx               # Stripe invoice listesi
└── api/
    ├── cv/parse/route.ts             # PDF → AI → candidate field'ları
    ├── eslestir/[positionId]/route.ts # AI shortlist öner
    ├── fatura/kes/route.ts           # Stripe invoice
    └── webhook/stripe/route.ts
```

## Kritik İş Akışları

### 1. CV upload + AI parse
- Danışman PDF CV upload
- `/api/cv/parse` → Anthropic: isim, email, telefon, deneyim, beceri
- `candidates` insert, `cvText` kaydedilir (arama için)

### 2. Pozisyon + AI eşleştirme
- Yeni pozisyon açılır, gereksinimler yazılır
- `/api/eslestir/[positionId]` → tüm havuzdaki adayları AI ile skor
- Top 10 shortlist, her biri için "neden uyuyor" açıklaması
- Danışman review → shortlist'e ilerlet

### 3. Pipeline
- `applications.status` → aday/shortlist/gorusme/teklif/kabul/ise-baslama
- Kanban UI (drag-drop)
- Her aşamada müşteriye email bildirim (opsiyonel)

### 4. Başarı ücreti
- status=ise-baslama + startDate → `invoices` otomatik kesil
- amount = offerAmount × 12 × feePct
- Stripe invoice customer'a gönderilir

## AI Prompt (CV ↔ Pozisyon Eşleştirme)

```
Pozisyon:
- Başlık: {{position.title}}
- Gereksinim: {{position.requirements}}
- Ek: {{position.niceToHave}}
- Seniority: {{position.seniority}}

Aday (CV özeti):
{{candidate.cvText}}

JSON dön:
{
  "score": 0-100,
  "reasoning": "2-3 cümle Türkçe: eşleşen / eksik kısımlar",
  "strengths": ["...", "..."],
  "gaps": ["...", "..."]
}

Gerçekçi skorla. 80+ yüksek uyum, 50-80 orta, 50 altı düşük. Skoru şişirme.
```

## n8n Workflow'ları

1. **Yeni Aday Havuzu Otomatik Eşleştirme** — aday eklenince açık pozisyonlara puanla
2. **Pozisyon Açık 14 Gün** — ilerleme yoksa alert
3. **Faturayı Kes + 30 Gün Sonra Gecikti** — otomatik hatırlat
4. **LinkedIn Entegrasyonu** — (opsiyonel) LinkedIn'e ekli linklerden periyodik güncelleme

## Kabul Kriterleri

- [ ] CV upload → AI parse → candidate row
- [ ] Pozisyon + AI eşleştirme top N listeler
- [ ] Pipeline kanban drag-drop status değiştirir
- [ ] ise-baslama statüsü otomatik Stripe invoice keser
- [ ] Müşteri portali (opsiyonel v2) CV'leri görür

## Satış Senaryosu

"Aylık kaç pozisyonla çalışıyorsun? 15 mi? Her pozisyon için 30-50 CV inceliyorsun, bunun 5'i gerçekten uygun. Yani ayda 750 CV'ye bakıp 75 kişiye odaklanıyorsun. AI ile bu 750 → otomatik 10 top eşleşme. Kalan zaman = daha çok pozisyon almak = daha çok başarı ücreti. $900 kurulum, aylık $150. Tek bir başarılı yerleştirme sistemi 10 yıl besler."
