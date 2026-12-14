/**
 * Dodo Payments Integration — official API-compatible implementation.
 *
 * Environment URLs:
 *   Test Mode:  https://test.dodopayments.com
 *   Live Mode:  https://live.dodopayments.com
 *
 * Required env vars:
 *   DODO_PAYMENTS_API_KEY   — starts with dodo_test_ or dodo_live_
 *   DODO_PAYMENTS_WEBHOOK_KEY — starts with whsec_
 *   NEXT_PUBLIC_BASE_URL    — your app's public URL
 */

import { db } from "@/lib/db/client";
import { organizations } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import crypto from "crypto";

// ── Configuration ───────────────────────────────────────────────────────────

const isProd = process.env.NODE_ENV === "production";
const DODO_API_BASE = isProd
  ? "https://live.dodopayments.com"
  : "https://test.dodopayments.com";

if (!process.env.DODO_PAYMENTS_API_KEY) {
  console.warn(
    "[Dodo] DODO_PAYMENTS_API_KEY is not set — payment features will be disabled"
  );
}

if (!process.env.DODO_PAYMENTS_WEBHOOK_KEY) {
  console.warn(
    "[Dodo] DODO_PAYMENTS_WEBHOOK_KEY is not set — webhook signature verification will be disabled"
  );
}

// Product IDs from your Dodo dashboard (Products page)
export const DODO_PLAN_PRODUCT_IDS: Record<
  "free" | "pro" | "enterprise",
  string | null
> = {
  free: null,
  pro: "pdt_0NeuKT06kjv4f5FSxgLRz",
  enterprise: "pdt_0NeuKj8mFltSDCfHBZnUW",
} as const;

export function getProductId(
  plan: "free" | "pro" | "enterprise"
): string | null {
  return DODO_PLAN_PRODUCT_IDS[plan] || null;
}

/**
 * Create a Dodo Payments Checkout Session for upgrading an organization's plan.
 *
 * POST https://{test,live}.dodopayments.com/checkouts
 * Body: { product_cart, customer, return_url, cancel_url, metadata }
 *
 * Returns: { session_id, checkout_url }
 */
export async function createDodoCheckoutSession(
  plan: "pro" | "enterprise",
  orgId: string,
  orgName: string,
  successUrl: string,
  cancelUrl: string
): Promise<{ sessionId: string; checkoutUrl: string }> {
  if (!process.env.DODO_PAYMENTS_API_KEY) {
    throw new Error(
      "Dodo Payments is not configured — missing DODO_PAYMENTS_API_KEY"
    );
  }

  const productId = getProductId(plan);
  if (!productId) {
    throw new Error(`Dodo Payments product not configured for plan: ${plan}`);
  }

  const requestBody = {
    product_cart: [
      {
        product_id: productId,
        quantity: 1,
      },
    ],
    customer: {
      email: `${orgId}@api-autopsy.local`, // placeholder email; Dodo requires email
      name: orgName || "API Autopsy Customer",
    },
    return_url: successUrl,
    cancel_url: cancelUrl,
    metadata: {
      orgId,
      plan,
      product: "api-autopsy",
    },
  };

  const response = await fetch(`${DODO_API_BASE}/checkouts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => "Unknown error");
    console.error("[Dodo] Checkout session creation failed:", errorBody);
    throw new Error(`Dodo Payments API error: ${response.status}`);
  }

  const data = await response.json();

  const sessionId = data.session_id;
  const checkoutUrl = data.checkout_url;

  if (!sessionId || !checkoutUrl) {
    throw new Error(
      "Dodo Payments did not return a valid checkout session"
    );
  }

  return { sessionId, checkoutUrl };
}

/**
 * Verify a Dodo Payments webhook signature using the Standard Webhooks spec.
 *
 * Headers: webhook-id, webhook-signature, webhook-timestamp
 * Signature: HMAC-SHA256 of "{id}.{timestamp}.{rawBody}" with the webhook secret key
 *
 * Returns the parsed event payload if valid, throws otherwise.
 */
export function verifyDodoWebhookSignature(
  rawBody: string,
  headers: Record<string, string | string[] | undefined>
): any {
  const webhookId = Array.isArray(headers["webhook-id"])
    ? headers["webhook-id"][0]
    : headers["webhook-id"];
  const webhookSignature = Array.isArray(headers["webhook-signature"])
    ? headers["webhook-signature"][0]
    : headers["webhook-signature"];
  const webhookTimestamp = Array.isArray(headers["webhook-timestamp"])
    ? headers["webhook-timestamp"][0]
    : headers["webhook-timestamp"];

  if (!webhookId || !webhookSignature || !webhookTimestamp) {
    throw new Error("Missing required webhook headers");
  }

  const webhookSecret = process.env.DODO_PAYMENTS_WEBHOOK_KEY;
  if (!webhookSecret) {
    throw new Error("DODO_PAYMENTS_WEBHOOK_KEY is not configured");
  }

  // Standard Webhooks: remove "whsec_" prefix if present, then base64-decode
  const secretString = webhookSecret.startsWith("whsec_")
    ? webhookSecret.slice("whsec_".length)
    : webhookSecret;
  let signingKey: Buffer;
  try {
    signingKey = Buffer.from(secretString, "base64");
  } catch {
    // If not valid base64, use the raw string as the key
    signingKey = Buffer.from(secretString, "utf8");
  }

  // Build signed content: {id}.{timestamp}.{body}
  const signedContent = `${webhookId}.${webhookTimestamp}.${rawBody}`;

  // Compute HMAC-SHA256 and base64-encode
  const hmac = crypto.createHmac("sha256", signingKey);
  hmac.update(signedContent, "utf8");
  const expectedSignature = hmac.digest("base64");

  // The webhook-signature header contains one or more space-separated signatures
  // in the form "v1,<base64-signature>"
  const signatures = webhookSignature.split(" ");
  let valid = false;
  for (const sig of signatures) {
    const parts = sig.split(",");
    if (parts.length === 2 && parts[0] === "v1") {
      // Constant-time comparison
      if (timingSafeEqual(parts[1], expectedSignature)) {
        valid = true;
        break;
      }
    }
  }

  if (!valid) {
    throw new Error("Invalid webhook signature");
  }

  // Parse and return the payload
  return JSON.parse(rawBody);
}

/**
 * Constant-time string comparison to prevent timing attacks.
 */
function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) {
    return false;
  }
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

/**
 * Handle Dodo Payments webhook events.
 * Updates the organization's plan in the database on payment events.
 *
 * Supported event types:
 *   - payment.succeeded
 *   - subscription.active
 *   - subscription.renewed
 *   - subscription.cancelled
 *   - subscription.past_due
 *   - subscription.on_hold
 *   - payment.failed
 */
export async function handleDodoWebhookEvent(
  rawBody: string,
  headers: Record<string, string | string[] | undefined>
): Promise<{ status: string; eventType: string; organizationId?: string }> {
  if (!process.env.DODO_PAYMENTS_API_KEY) {
    return { status: "error", eventType: "unknown", organizationId: null };
  }

  // Verify signature first
  let event: any;
  try {
    event = verifyDodoWebhookSignature(rawBody, headers);
  } catch (err) {
    console.error("[Dodo] Webhook signature verification failed:", err);
    return { status: "error", eventType: "signature_failure" };
  }

  const eventType = event.type as string;
  const data = event.data || {};

  switch (eventType) {
    case "payment.succeeded":
    case "subscription.active": {
      const metadata = data.metadata || {};
      const orgId = metadata.orgId || data.orgId;
      const plan = metadata.plan || data.plan;

      if (!orgId || !plan) {
        console.error(
          "[Dodo] Webhook: missing metadata orgId or plan",
          { metadata }
        );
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
          eventType: eventType,
          organizationId: orgId,
        };
      } catch (dbErr) {
        console.error("[Dodo] Webhook DB update failed:", dbErr);
        return { status: "error", eventType: "db_update_failed", organizationId: orgId };
      }
    }

    case "subscription.renewed": {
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
        eventType: eventType,
        organizationId: orgId,
      };
    }

    case "payment.failed":
    case "subscription.failed": {
      const dataObj = event.data || event;
      console.warn(
        "[Dodo] Webhook: payment failed",
        dataObj.payment_id || dataObj.invoice_id || dataObj.id,
        dataObj.status
      );
      return {
        status: "warning",
        eventType: eventType,
      };
    }

    case "subscription.cancelled": {
      const dataObj = event.data || event;
      const metadata = dataObj.metadata || {};
      const orgId = metadata.orgId || dataObj.orgId;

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
        eventType: eventType,
      };
    }

    default:
      console.log(`[Dodo] Unhandled event type: ${eventType}`);
      return { status: "info", eventType: eventType };
  }
}

export default { createDodoCheckoutSession, handleDodoWebhookEvent };
