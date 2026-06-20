import { auth } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { organizations } from "@/db/schema";

/**
 * Aktif kullanıcının bağlı olduğu organization'ın internal (uuid) id'sini döner.
 * Tüm panel API route'ları bunu çağırıp dönen organizationId'yi her query'de
 * filtre olarak kullanmalı — tenant isolation'ın tek garantisi budur.
 */
/** DEMO_MODE=true iken seed script'in oluşturduğu sabit demo organization kullanılır. */
const DEMO_ORG_CLERK_ID = "demo_org";

export async function requireOrgId(): Promise<string> {
  if (process.env.DEMO_MODE === "true") {
    const [org] = await db
      .select({ id: organizations.id })
      .from(organizations)
      .where(eq(organizations.clerkOrgId, DEMO_ORG_CLERK_ID))
      .limit(1);
    if (!org) throw new Error("Demo organization bulunamadı — önce seed script'i çalıştır.");
    return org.id;
  }

  const { orgId: clerkOrgId } = await auth();
  if (!clerkOrgId) {
    throw new Error("Aktif organization yok — kullanıcı bir İK firmasına bağlı değil.");
  }

  const [org] = await db
    .select({ id: organizations.id })
    .from(organizations)
    .where(eq(organizations.clerkOrgId, clerkOrgId))
    .limit(1);

  if (!org) {
    throw new Error(`Clerk organization ${clerkOrgId} için kayıtlı organization bulunamadı.`);
  }

  return org.id;
}

/**
 * Subdomain üzerinden (public /basvur sayfası için, auth gerekmez) organization çözer.
 */
export async function getOrgBySubdomain(subdomain: string) {
  const [org] = await db
    .select()
    .from(organizations)
    .where(eq(organizations.subdomain, subdomain))
    .limit(1);
  return org ?? null;
}
