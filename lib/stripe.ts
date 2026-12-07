/**
 * Stripe Configuration — initialized once at module level.
 * The secret key is read from env vars; never committed to source control.
 */

import Stripe from "stripe";

// Validate required env vars
if (!process.env.STRIPE_SECRET_KEY) {
  console.warn("[Stripe] STRIPE_SECRET_KEY is not set — Stripe features will be disabled");
}

if (!process.env.STRIPE_WEBHOOK_SECRET) {
  console.warn("[Stripe] STRIPE_WEBHOOK_SECRET is not set — webhook handling will be disabled");
}

// The Stripe instance — created once, reused across requests
export const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2024-09-30",
      // Add extra headers if needed (e.g., for telemetry)
      // against: ["host", "user-agent"],
    })
  : null;

// Price IDs — map plan names to their Stripe Price IDs
// These should be created in the Stripe dashboard and the IDs copied here.
export const STRIPE_PRICE_IDS = {
  free: "price_1FreeTrial", // trial price or free price
  pro: "price_pro_monthly",
  enterprise: "price_enterprise_monthly",
} as const;

/**
 * Return the Price ID for a given plan name.
 * Returns null if the plan has no price configured.
 */
export function getPriceId(plan: "free" | "pro" | "enterprise"): string | null {
  return STRIPE_PRICE_IDS[plan] || null;
}

/**
 * Create a Stripe Checkout session for upgrading an organization's plan.
 *
 * This function is called from the frontend (e.g., button onClick).
 * It returns a URL that redirects the user to Stripe's payment page.
 *
 * @param plan - The plan the user is upgrading to ("pro" | "enterprise")
 * @param orgId - The organization ID (for metadata)
 * @param successUrl - URL to redirect after successful payment
 * @param cancelUrl - URL to redirect if user cancels
 */
export async function createCheckoutSession(
  plan: "pro" | "enterprise",
  orgId: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ sessionUrl: string; sessionId: string }> {
  if (!stripe) {
    throw new Error("Stripe is not configured — missing STRIPE_SECRET_KEY");
  }

  const priceId = getPriceId(plan);
  if (!priceId) {
    throw new Error(`Stripe Price ID not configured for plan: ${plan}`);
  }

  // Metadata passed to Stripe, readable in webhooks
  const metadata = {
    orgId,
    plan,
  };

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [
      {
        price: priceId,
        // quantity: 1, // default, can be overridden
      },
    ],
    metadata,
    success_url: successUrl,
    cancel_url: cancelUrl,
    // Optional: automatic tax collection, discounts, etc.
    // allow_promotion_codes: true,
    // expand: ["upcoming_invoice"],
  });

  return {
    sessionUrl: session.url || "",
    sessionId: session.id || "",
  };
}

/**
 * Handle Stripe webhook events.
 * This should be called from a route handler (e.g., POST /api/stripe/webhook).
 * Only processes events relevant to plan changes.
 *
 * @param req - Next.js Request object
 * @returns Response indicating event handling result
 */
export async function handleWebhookEvent(
  req: Request
): Promise<{ status: string; eventType: string; organizationId?: string }> {
  if (!stripe) {
    return { status: "error", eventType: "unknown", organizationId: null };
  }

  const sig = req.headers.get("stripe-signature") || "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      await req.text(),
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[Stripe] Webhook signature verification failed:", err);
    return { status: "error", eventType: "signature_failure" };
  }

  // ✅ Handle the event types we care about
  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stpe.Checkout.Session;
      // Metadata includes orgId and plan
      const orgId = session.metadata?.orgId;
      const plan = session.metadata?.plan;

      if (!orgId || !plan) {
        console.error("[Stripe] Webhook: missing metadata orgId or plan");
        return { status: "error", eventType: "missing_metadata" };
      }

      // TODO: Update the organization's plan in the DB
      // await db
      //   .update(organizations)
      //   .set({ plan, stripeSubscriptionId: session.subscription })
      //   .where(eq(organizations.id, orgId));

      console.log(`[Stripe] Webhook: org ${orgId} upgraded to plan ${plan}`);
      return {
        status: "success",
        eventType: "checkout_session_completed",
        organizationId: orgId,
      };
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object as Stripe.Invoice;
      // The subscription linked to this invoice
      const subscription = invoice.subscription
        ? await stripe.subscriptions.retrieve(invoice.subscription as string)
        : null;

      if (subscription && subscription.metadata?.orgId) {
        const orgId = subscription.metadata.orgId;
        const plan = subscription.metadata.plan;

        // TODO: Update org plan in DB
        // await db
        //   .update(organizations)
        //   .set({ plan, stripeSubscriptionId: subscription.id })
        //   .where(eq(organizations.id, orgId));

        console.log(
          `[Stripe] Webhook: org ${orgId} subscription renewed, plan: ${plan}`
        );
      }
      return {
        status: "success",
        eventType: "invoice_payment_succeeded",
        organizationId: subscription?.metadata?.orgId,
      };
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice;
      console.warn(
        "[Stripe] Webhook: payment failed for invoice",
        invoice.id,
        invoice.payment_status
      );
      return {
        status: "warning",
        eventType: "invoice_payment_failed",
      };
    }

    case "customer.subscription.deleted": {
      // User canceled their subscription
      const subscription = event.data.object as Stripe.Subscription;
      if (subscription.metadata?.orgId) {
        const orgId = subscription.metadata.orgId;
        // TODO: Optionally set plan to "free" or mark as past_due
        // await db
        //   .update(organizations)
        //   .set({ plan: "free", status: "past_due" })
        //   .where(eq(organizations.id, orgId));
        console.log(
          `[Stripe] Webhook: org ${orgId} subscription canceled`
        );
      }
      return {
        status: "success",
        eventType: "subscription_deleted",
      };
    }

    default:
      console.log(`[Stripe] Unhandled event type: ${event.type}`);
      return { status: "info", eventType: event.type };
  }
}

export default stripe;