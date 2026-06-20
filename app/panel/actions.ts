"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomUUID } from "crypto";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { clients, positions, candidates, applications } from "@/db/schema";
import { requireOrgId } from "@/lib/org";
import { extractCvText, parseCvWithAi } from "@/lib/cv";
import { uploadCv } from "@/lib/r2";
import { matchPositionCandidates } from "@/lib/matchService";

export async function createClient(formData: FormData) {
  const organizationId = await requireOrgId();
  await db.insert(clients).values({
    organizationId,
    name: String(formData.get("name")),
    industry: String(formData.get("industry") ?? "") || null,
    size: String(formData.get("size") ?? "") || null,
    contactName: String(formData.get("contactName") ?? "") || null,
    contactEmail: String(formData.get("contactEmail") ?? "") || null,
    contactPhone: String(formData.get("contactPhone") ?? "") || null,
  });
  revalidatePath("/panel/musteri");
  redirect("/panel/musteri");
}

export async function createPosition(formData: FormData) {
  const organizationId = await requireOrgId();
  const requirements = String(formData.get("requirements") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const niceToHave = String(formData.get("niceToHave") ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await db.insert(positions).values({
    organizationId,
    clientId: String(formData.get("clientId") ?? "") || null,
    title: String(formData.get("title")),
    seniority: String(formData.get("seniority") ?? "") || null,
    location: String(formData.get("location") ?? "") || null,
    remote: (formData.get("remote") as "ofis" | "hibrit" | "uzaktan") || null,
    salaryMin: Number(formData.get("salaryMin")) || null,
    salaryMax: Number(formData.get("salaryMax")) || null,
    currency: String(formData.get("currency") ?? "TL"),
    description: String(formData.get("description") ?? "") || null,
    requirements,
    niceToHave,
    feePct: Number(formData.get("feePct")) || 15,
  });
  revalidatePath("/panel/pozisyon");
  redirect("/panel/pozisyon");
}

export async function addCandidateManual(formData: FormData) {
  const organizationId = await requireOrgId();
  const file = formData.get("cv") as File | null;

  let cvKey: string | null = null;
  let cvText: string | null = null;

  if (file && file.size > 0) {
    const buffer = Buffer.from(await file.arrayBuffer());
    cvText = await extractCvText(buffer);
    cvKey = `${organizationId}/cv/${randomUUID()}.pdf`;
    await uploadCv(cvKey, buffer, file.type || "application/pdf");
  }

  await db.insert(candidates).values({
    organizationId,
    source: "manual",
    firstName: String(formData.get("firstName")),
    lastName: String(formData.get("lastName") ?? "") || null,
    email: String(formData.get("email") ?? "") || null,
    phone: String(formData.get("phone") ?? "") || null,
    linkedinUrl: String(formData.get("linkedinUrl") ?? "") || null,
    currentTitle: String(formData.get("currentTitle") ?? "") || null,
    currentCompany: String(formData.get("currentCompany") ?? "") || null,
    yearsExperience: Number(formData.get("yearsExperience")) || null,
    cvKey,
    cvText,
  });
  revalidatePath("/panel/aday");
  redirect("/panel/aday");
}

/** PDF yüklenip AI ile otomatik alan çıkarımı istenirse kullanılır (manuel ekleme ekranında "AI ile doldur"). */
export async function parseCvForManualEntry(formData: FormData) {
  const file = formData.get("cv") as File | null;
  if (!file || file.size === 0) return null;
  const buffer = Buffer.from(await file.arrayBuffer());
  const cvText = await extractCvText(buffer);
  const parsed = await parseCvWithAi(cvText);
  return parsed;
}

export async function runMatch(positionId: string, topN: number) {
  const organizationId = await requireOrgId();
  await matchPositionCandidates(organizationId, positionId, topN);
  revalidatePath(`/panel/pozisyon/${positionId}`);
}

export async function updateApplicationStatus(
  applicationId: string,
  status: "aday" | "shortlist" | "gorusme" | "teklif" | "kabul" | "red" | "ise-baslama",
) {
  const organizationId = await requireOrgId();
  await db
    .update(applications)
    .set({ status })
    .where(and(eq(applications.id, applicationId), eq(applications.organizationId, organizationId)));
  revalidatePath("/panel/pozisyon");
}
