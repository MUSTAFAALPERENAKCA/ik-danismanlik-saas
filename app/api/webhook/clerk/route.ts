import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { db } from "@/db";
import { organizations } from "@/db/schema";

/**
 * Yeni İK firması platform.com üzerinden kayıt olup Clerk organization
 * oluşturduğunda tetiklenir → organizations tablosuna karşılık gelen satırı ekler.
 * Subdomain, organization oluşturma formunda Clerk public metadata'sına yazılır.
 */
export async function POST(req: NextRequest) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET!;
  const headers = {
    "svix-id": req.headers.get("svix-id")!,
    "svix-timestamp": req.headers.get("svix-timestamp")!,
    "svix-signature": req.headers.get("svix-signature")!,
  };
  const body = await req.text();

  interface ClerkOrgEvent {
    type: string;
    data: {
      id: string;
      name: string;
      slug: string;
      public_metadata?: { subdomain?: string };
    };
  }

  const wh = new Webhook(webhookSecret);
  let event: ClerkOrgEvent;
  try {
    event = wh.verify(body, headers) as ClerkOrgEvent;
  } catch {
    return NextResponse.json({ error: "Geçersiz webhook imzası" }, { status: 400 });
  }

  if (event.type === "organization.created") {
    const org = event.data;
    const subdomain = (org.public_metadata?.subdomain as string) ?? org.slug;
    await db.insert(organizations).values({
      clerkOrgId: org.id,
      name: org.name,
      subdomain,
    });
  }

  return NextResponse.json({ received: true });
}
