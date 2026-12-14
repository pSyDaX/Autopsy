import { NextResponse } from "next/server";
import { handleDodoWebhookEvent } from "@/lib/dodo";

/**
 * POST /api/dodo/webhook
 *
 * Dodo Payments webhook endpoint.
 * Must be configured in the Dodo Payments dashboard with this URL:
 *   https://your-domain.com/api/dodo/webhook
 *
 * Only POST method is supported.
 */
export async function POST(req: Request) {
  const result = await handleDodoWebhookEvent(req);

  // Always return 200 to acknowledge receipt to Dodo Payments
  return NextResponse.json({ received: true, ...result }, { status: 200 });
}

// Support GET for testing
export async function GET() {
  return NextResponse.json({
    status: "dodo_webhook_endpoint_active",
    message: "Send POST requests with Dodo signature header",
  });
}
