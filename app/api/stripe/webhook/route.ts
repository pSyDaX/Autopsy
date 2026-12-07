import { NextResponse } from "next/server";
import { handleWebhookEvent } from "@/lib/stripe";

/**
 * POST /api/stripe/webhook
 *
 * Stripe webhook endpoint.
 * Must be configured in the Stripe dashboard with this URL:
 *   https://your-domain.com/api/stripe/webhook
 *
 * The Stripe CLI or dashboard can forward events to this endpoint.
 * Only POST method is supported.
 */
export async function POST(req: Request) {
  const result = await handleWebhookEvent(req);

  // Always return 200 to Acknowledge receipt to Stripe
  // The actual processing logic is in handleWebhookEvent
  return NextResponse.json({ received: true, ...result }, { status: 200 });
}

// Also support GET for testing (not recommended in production)
export async function GET() {
  return NextResponse.json({
    status: "stripe_webhook_endpoint_active",
    message: "Send POST requests with Stripe signature header",
  });
}