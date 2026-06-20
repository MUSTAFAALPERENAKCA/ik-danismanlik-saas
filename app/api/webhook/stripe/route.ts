import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices } from "@/db/schema";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

/** Başarı ücreti faturalarının (invoices) ödenme/gecikme durumunu günceller. */
export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    return NextResponse.json({ error: `Webhook doğrulama hatası: ${err}` }, { status: 400 });
  }

  switch (event.type) {
    case "invoice.paid": {
      const invoice = event.data.object as Stripe.Invoice;
      await db
        .update(invoices)
        .set({ status: "odendi", paidAt: new Date() })
        .where(eq(invoices.stripeInvoiceId, invoice.id!));
      break;
    }
    case "invoice.marked_uncollectible":
    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      await db
        .update(invoices)
        .set({ status: "gecikti" })
        .where(eq(invoices.stripeInvoiceId, invoice.id!));
      break;
    }
  }

  return NextResponse.json({ received: true });
}
