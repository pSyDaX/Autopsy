/**
 * Dodo Payments Configuration — initialized once at module level.
 * The API key is read from env vars; never committed to source control.
 *
 * Dodo Payments API docs: https://docs.dodopayments.com
 *
 * Required env vars:
 *   DODO_API_KEY        — Your Dodo Payments API key
 *   DODO_WEBHOOK_SECRET — Webhook signing secret (optional, for signature verification)
 *   NEXT_PUBLIC_BASE_URL — Your app's public URL
 */

import { db } from "@/lib/db/client";
import { organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

// Dodo Payments API base URL
const DODO_API_BASE = "https://api.dodopayments.com";

// Validate required env vars
if (!process.env.DODO_API_KEY) {
  console.warn("[Dodo] DODO_API_KEY is not set — payment features will be disabled");
}

if (!process.env.DODO_WEBHOOK_SECRET) {
  console.warn("[Dodo] DODO_WEBHOOK_SECRET is not set — webhook signature verification will be disabled");
}

// Price mapping — map plan names to Dodo payment link/product IDs
// These should be created in the Dodo Payments dashboard and the IDs copied here.
export const DODO_PLAN_PRICES: Record<
  "free" | "pro" | "enterprise",
  { amount: number; currency: string; dodoLinkId?: string }
> = {
  free: { amount: 0, currency: "USD" },
  pro: { amount: 2900, currency: "USD", dodoLinkId: "pdt_0NeuKT06kjv4f5FSxgLRz" },
  enterprise: { amount: 9900, currency: "USD", dodoLinkId: "pdt_0NeuKj8mFltSDCfHBZnUW" },
} as const;

/**
 * Return the price config for a given plan name.
 */
export function getPlanPrice(
  plan: "free" | "pro" | "enterprise"
): { amount: number; currency: string; dodoLinkId?: string } | null {
  return DODO_PLAN_PRICES[plan] || null;
}

/**
 * Create a Dodo Payments payment session/link for upgrading an organization's plan.
 *
 * This function calls the Dodo Payments API to create a payment link that the
 * user can pay to upgrade their plan. It returns a checkout URL that redirects
 * the user to Dodo's payment page.
 *
 * @param plan - The plan the user is upgrading to ("pro" | "enterprise")
 * @param orgId - The organization ID (passed as metadata)
 * @param successUrl - URL to redirect after successful payment
 * @param cancelUrl - URL to redirect if user cancels
 */
export async function createDodoPaymentSession(
  plan: "pro" | "enterprise",
  orgId: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ checkoutUrl: string; sessionId: string }> {
  if (!process.env.DODO_API_KEY) {
    throw new Error("Dodo Payments is not configured — missing DODO_API_KEY");
  }

  const planPrice = getPlanPrice(plan);
  if (!planPrice) {
    throw new Error(`Dodo Payments price not configured for plan: ${plan}`);
  }

  const requestBody: Record<string, unknown> = {
    amount: planPrice.amount,
    currency: planPrice.currency,
    metadata: {
      orgId,
      plan,
      product: "api-autopsy",
    },
    success_url: successUrl,
    cancel_url: cancelUrl,
    description: `API Autopsy ${plan} plan upgrade`,
  };

  // If we have a pre-created Dodo link ID for this plan, use it
  if (planPrice.dodoLinkId) {
    requestBody["link_id"] = planPrice.dodoLinkId;
  }

  const response = await fetch(`${DODO_API_BASE}/v1/payment-links`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.DODO_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");
    console.error("[Dodo] Payment session creation failed:", errorBody);
    throw new Error(`Dodo Payments API error: ${response.status}`);
  }

  const data = await response.json();

  // Dodo Payments response structure may vary — adapt to your dashboard's actual format
  const checkoutUrl = data.checkout_url || data.url || data.payment_link_url || data.link_url;
  const sessionId = data.id || data.payment_link_id || data.session_id || "";

  if (!checkoutUrl) {
    throw new Error("Dodo Payments did not return a checkout URL");
  }

  return { checkoutUrl, sessionId };
}

/**
 * Handle Dodo Payments webhook events.
 * Updates the organization's plan in the database on payment events.
 *
 * Dodo Payments sends webhooks with a signature header for verification.
 * Common event types: payment.succeeded, payment.failed, subscription.created, etc.
 */
export async function handleDodoWebhookEvent(
  req: Request
): Promise<{ status: string; eventType: string; organizationId?: string }> {
  if (!process.env.DODO_API_KEY) {
    return { status: "error", eventType: "unknown", organizationId: null };
  }

  const sig = req.headers.get("dodo-signature") || req.headers.get("x-dodo-signature") || "";

  let body: string;
  try {
    body = await req.text();
  } catch {
    return { status: "error", eventType: "parse_error" };
  }

  // Signature verification (if webhook secret is configured)
  if (process.env.DODO_WEBHOOK_SECRET) {
    // Dodo Payments typically uses HMAC-SHA256 with the webhook secret
    // You may need to adjust this based on Dodo's actual signature format
    try {
      const crypto = await import("crypto");
      const hmac = crypto.createHmac("sha256", process.env.DODO_WEBHOOK_SECRET);
      hmac.update(body);
      const expectedSig = hmac.digest("hex");

      if (sig !== expectedSig && sig !== `sha256=${expectedSig}`) {
        console.error("[Dodo] Webhook signature verification failed");
        return { status: "error", eventType: "signature_failure" };
      }
    } catch (err) {
      console.error("[Dodo] Webhook signature check error:", err);
      return { status: "error", eventType: "signature_check_error" };
    }
  }

  let event: Record<string, unknown>;
  try {
    event = JSON.parse(body);
  } catch {
    return { status: "error", eventType: "invalid_json" };
  }

  const eventType = (event.event_type || event.type || event.name || "unknown") as string;

  switch (eventType) {
    case "payment.succeeded":
    case "payment.success":
    case "checkout.session.completed":
    case "payment_link.paid": {
      const data = event.data || event;
      const metadata = data.metadata || {};
      const orgId = metadata.orgId || data.orgId || metadata.customer_id;
      const plan = metadata.plan || data.plan;

      if (!orgId || !plan) {
        console.error("[Dodo] Webhook: missing metadata orgId or plan", { metadata });
        return { status: "error", eventType: "missing_metadata" };
      }

      try {
        await db
          .update(organizations)
          .set({
            plan: plan as any,
            stripeSubscriptionId: data.subscription_id || data.payment_id || null,
          })
          .where(eq(organizations.id, orgId));

        console.log(`[Dodo] Webhook: org ${orgId} upgraded to plan ${plan}`);
        return {
          status: "success",
          eventType: "payment_succeeded",
          organizationId: orgId,
        };
      } catch (dbErr) {
        console.error("[Dodo] Webhook DB update failed:", dbErr);
        return { status: "error", eventType: "db_update_failed", organizationId: orgId };
      }
    }

    case "invoice.payment_succeeded":
    case "payment.completed": {
      const data = event.data || event;
      const metadata = data.metadata || {};
      const orgId = metadata.orgId || data.orgId;
      const plan = metadata.plan || data.plan;

      if (orgId && plan) {
        try {
          await db
            .update(organizations)
            .set({
              plan: plan as any,
              stripeSubscriptionId: data.subscription_id || data.payment_id || null,
            })
            .where(eq(organizations.id, orgId));

          console.log(
            `[Dodo] Webhook: org ${orgId} subscription renewed, plan: ${plan}`
          );
        } catch (dbErr) {
          console.error("[Dodo] Webhook DB update failed:", dbErr);
          return { status: "error", eventType: "db_update_failed", organizationId: orgId };
        }
      }
      return {
        status: "success",
        eventType: "payment_succeeded",
        organizationId: orgId,
      };
    }

    case "payment.failed":
    case "payment.failure":
    case "invoice.payment_failed": {
      const data = event.data || event;
      console.warn(
        "[Dodo] Webhook: payment failed",
        data.payment_id || data.invoice_id || data.id,
        data.status
      );
      return {
        status: "warning",
        eventType: "payment_failed",
      };
    }

    case "subscription.canceled":
    case "subscription.deleted": {
      const data = event.data || event;
      const metadata = data.metadata || {};
      const orgId = metadata.orgId || data.orgId;

      if (orgId) {
        try {
          await db
            .update(organizations)
            .set({
              plan: "free",
              status: "past_due",
              stripeSubscriptionId: null,
            })
            .where(eq(organizations.id, orgId));
          console.log(`[Dodo] Webhook: org ${orgId} subscription canceled`);
        } catch (dbErr) {
          console.error("[Dodo] Webhook DB update failed:", dbErr);
          return { status: "error", eventType: "db_update_failed", organizationId: orgId };
        }
      }
      return {
        status: "success",
        eventType: "subscription_deleted",
      };
    }

    default:
      console.log(`[Dodo] Unhandled event type: ${eventType}`);
      return { status: "info", eventType: eventType };
  }
}

export default { createDodoPaymentSession, handleDodoWebhookEvent };
