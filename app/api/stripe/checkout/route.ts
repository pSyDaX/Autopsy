import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

interface CheckoutBody {
  plan: "pro" | "enterprise";
}

/**
 * POST /api/stripe/checkout
 *
 * Creates a Stripe Checkout session for upgrading the organization's plan.
 * Expects JSON body: { plan: "pro" | "enterprise" }
 *
 * Returns: { sessionUrl: string }
 */
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { plan } = body as CheckoutBody;

    if (!stripe) {
      return NextResponse.json(
        { error: "Stripe is not configured" },
        { status: 503 }
      );
    }

    if (!["pro", "enterprise"].includes(plan)) {
      return NextResponse.json(
        { error: "Invalid plan specified" },
        { status: 400 }
      );
    }

    // In a real app, you'd identify the organization from the authenticated user/session
    // For now, use a placeholder org ID. In production, pass the org ID from the frontend.
    const orgId = "org_" + Math.random().toString(36).substr(2, 9);

    const { sessionUrl, sessionId } = await stripe.createCheckoutSession(
      plan,
      orgId,
      "/dashboard/settings?success=1",
      "/dashboard/settings?canceled=1"
    );

    return NextResponse.json({ sessionUrl, sessionId });
  } catch (err) {
    console.error("[API Stripe Checkout] Error:", err);
    return NextResponse.json(
      { error: "Failed to create checkout session" },
      { status: 500 }
    );
  }
}