import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
  date,
} from "drizzle-orm/pg-core";

// Her İK danışmanlık firması bir organization (tenant)
export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkOrgId: text("clerk_org_id").notNull().unique(),
  name: text("name").notNull(),
  subdomain: text("subdomain").notNull().unique(),
  plan: text("plan", { enum: ["starter", "pro", "agency"] }).default("starter"),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status", {
    enum: ["trialing", "active", "past_due", "canceled"],
  }).default("trialing"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const clients = pgTable("clients", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id)
    .notNull(),
  name: text("name").notNull(),
  industry: text("industry"),
  size: text("size"),
  contactName: text("contact_name"),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const positions = pgTable("positions", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id)
    .notNull(),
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
  status: text("status", { enum: ["aktif", "kapandi", "iptal"] }).default(
    "aktif",
  ),
  feePct: integer("fee_pct").default(15),
  createdAt: timestamp("created_at").defaultNow(),
});

export const candidates = pgTable("candidates", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id)
    .notNull(),
  source: text("source", { enum: ["self-apply", "manual"] }).default(
    "manual",
  ),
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
  organizationId: uuid("organization_id")
    .references(() => organizations.id)
    .notNull(),
  positionId: uuid("position_id").references(() => positions.id),
  candidateId: uuid("candidate_id").references(() => candidates.id),
  aiScore: integer("ai_score"), // 0-100
  aiReasoning: text("ai_reasoning"),
  status: text("status", {
    enum: [
      "aday",
      "shortlist",
      "gorusme",
      "teklif",
      "kabul",
      "red",
      "ise-baslama",
    ],
  }).default("aday"),
  rejectReason: text("reject_reason"),
  interviewNotes: text("interview_notes"),
  offerAmount: integer("offer_amount"),
  startDate: date("start_date"),
});

// İK firmasının kendi müşterisine kestiği başarı ücreti faturası (platform geliriyle ilgisi yok)
export const invoices = pgTable("invoices", {
  id: uuid("id").defaultRandom().primaryKey(),
  organizationId: uuid("organization_id")
    .references(() => organizations.id)
    .notNull(),
  positionId: uuid("position_id").references(() => positions.id),
  amount: integer("amount").notNull(),
  stripeInvoiceId: text("stripe_invoice_id"),
  status: text("status", {
    enum: ["kesildi", "odendi", "gecikti", "iade"],
  }).default("kesildi"),
  issuedAt: timestamp("issued_at").defaultNow(),
  paidAt: timestamp("paid_at"),
});
