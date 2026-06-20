import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import Stripe from "stripe";
import { db } from "@/db";
import { applications, invoices, positions, clients } from "@/db/schema";
import { requireOrgId } from "@/lib/org";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

/**
 * applications.status = "ise-baslama" olunca tetiklenir.
 * amount = offerAmount × 12 × feePct / 100 (yıllık brüt maaş üzerinden başarı ücreti)
 */
export async function POST(req: NextRequest) {
  const organizationId = await requireOrgId();
  const { applicationId }: { applicationId: string } = await req.json();

  const [application] = await db
    .select()
    .from(applications)
    .where(
      and(eq(applications.id, applicationId), eq(applications.organizationId, organizationId)),
    )
    .limit(1);

  if (!application || application.status !== "ise-baslama" || !application.offerAmount) {
    return NextResponse.json(
      { error: "Geçersiz başvuru veya henüz işe başlamadı" },
      { status: 400 },
    );
  }

  const [position] = await db
    .select()
    .from(positions)
    .where(eq(positions.id, application.positionId!))
    .limit(1);

  if (!position) {
    return NextResponse.json({ error: "Pozisyon bulunamadı" }, { status: 404 });
  }

  const [client] = await db
    .select()
    .from(clients)
    .where(eq(clients.id, position.clientId!))
    .limit(1);

  const amount = Math.round(
    (application.offerAmount * 12 * (position.feePct ?? 15)) / 100,
  );

  let stripeInvoiceId: string | null = null;
  if (client?.contactEmail) {
    const customer = await stripe.customers.create({
      email: client.contactEmail,
      name: client.name,
    });
    const stripeInvoice = await stripe.invoices.create({
      customer: customer.id,
      collection_method: "send_invoice",
      days_until_due: 30,
    });
    await stripe.invoiceItems.create({
      customer: customer.id,
      invoice: stripeInvoice.id,
      amount: amount * 100,
      currency: (position.currency ?? "try").toLowerCase(),
      description: `${position.title} pozisyonu — başarı ücreti`,
    });
    const finalized = await stripe.invoices.finalizeInvoice(stripeInvoice.id!);
    await stripe.invoices.sendInvoice(stripeInvoice.id!);
    stripeInvoiceId = finalized.id ?? null;
  }

  const [invoice] = await db
    .insert(invoices)
    .values({
      organizationId,
      positionId: position.id,
      amount,
      stripeInvoiceId,
      status: "kesildi",
    })
    .returning();

  return NextResponse.json({ invoice });
}
