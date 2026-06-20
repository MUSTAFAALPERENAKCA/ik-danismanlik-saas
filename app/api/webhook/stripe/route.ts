import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { invoices, organizations } from "@/db/schema";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;

/**
 * İki ayrı Stripe akışını dinler:
 * - invoice.* → başarı ücreti faturaları (İK firması → kendi müşterisi)
 * - customer.subscription.* → platform SaaS aboneliği (İK firması → platform)
 */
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
    case "customer.subscription.updated":
    case "customer.subscription.created": {
      const sub = event.data.object as Stripe.Subscription;
      await db
        .update(organizations)
        .set({
          stripeSubscriptionId: sub.id,
          subscriptionStatus: mapStripeStatus(sub.status),
        })
        .where(eq(organizations.stripeCustomerId, sub.customer as string));
      break;
    }
    case "customer.subscription.deleted": {
      const sub = event.data.object as Stripe.Subscription;
      await db
        .update(organizations)
        .set({ subscriptionStatus: "canceled" })
        .where(eq(organizations.stripeCustomerId, sub.customer as string));
      break;
    }
  }

  return NextResponse.json({ received: true });
}

function mapStripeStatus(
  status: Stripe.Subscription.Status,
): "trialing" | "active" | "past_due" | "canceled" {
  if (status === "trialing") return "trialing";
  if (status === "active") return "active";
  if (status === "past_due" || status === "unpaid") return "past_due";
  return "canceled";
}
