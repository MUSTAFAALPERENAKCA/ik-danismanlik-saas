import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { candidates } from "@/db/schema";
import { extractCvText, parseCvWithAi } from "@/lib/cv";
import { uploadCv } from "@/lib/r2";

/**
 * Hem public /basvur sayfası (source=self-apply) hem panel manuel ekleme
 * (source=manual) bu endpoint'i kullanır.
 */
export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get("cv") as File | null;
  const source = (formData.get("source") as string) ?? "manual";

  if (!file) {
    return NextResponse.json({ error: "CV dosyası gerekli" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const cvText = await extractCvText(buffer);
  const parsed = await parseCvWithAi(cvText);

  const cvKey = `cv/${randomUUID()}.pdf`;
  await uploadCv(cvKey, buffer, file.type || "application/pdf");

  const [candidate] = await db
    .insert(candidates)
    .values({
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
