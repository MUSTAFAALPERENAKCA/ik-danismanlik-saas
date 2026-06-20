import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { candidates } from "@/db/schema";
import { extractCvText, parseCvWithAi } from "@/lib/cv";
import { uploadCv } from "@/lib/r2";
import { getOrgBySubdomain } from "@/lib/org";

/**
 * Hem public /basvur sayfası (source=self-apply) hem panel manuel ekleme
 * (source=manual) bu endpoint'i kullanır. Tenant, subdomain header'ından
 * veya body'deki organizationId'den (panel çağrısı) belirlenir.
 */
export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("cv") as File | null;
  const source = (formData.get("source") as string) ?? "manual";
  const organizationIdOverride = formData.get("organizationId") as string | null;

  if (!file) {
    return NextResponse.json({ error: "CV dosyası gerekli" }, { status: 400 });
  }

  let organizationId = organizationIdOverride;
  if (!organizationId) {
    const subdomain = req.headers.get("x-tenant-subdomain") ?? "";
    const org = await getOrgBySubdomain(subdomain);
    if (!org) {
      return NextResponse.json({ error: "Firma bulunamadı" }, { status: 404 });
    }
    organizationId = org.id;
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const cvText = await extractCvText(buffer);
  const parsed = await parseCvWithAi(cvText);

  const cvKey = `${organizationId}/cv/${randomUUID()}.pdf`;
  await uploadCv(cvKey, buffer, file.type || "application/pdf");

  const [candidate] = await db
    .insert(candidates)
    .values({
      organizationId,
      source: source === "self-apply" ? "self-apply" : "manual",
      firstName: parsed.firstName,
      lastName: parsed.lastName,
      email: parsed.email,
      phone: parsed.phone,
      linkedinUrl: parsed.linkedinUrl,
      currentTitle: parsed.currentTitle,
      currentCompany: parsed.currentCompany,
      yearsExperience: parsed.yearsExperience,
      skills: parsed.skills,
      education: parsed.education,
      cvKey,
      cvText,
    })
    .returning();

  return NextResponse.json({ candidate });
}
