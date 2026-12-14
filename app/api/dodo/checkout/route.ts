import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { organizations, organizationMembers } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { createDodoCheckoutSession } from "@/lib/dodo";

interface CheckoutBody {
  plan: "pro" | "enterprise";
}

/**
 * POST /api/dodo/checkout
 *
 * Creates a Dodo Payments Checkout Session for upgrading the organization's plan.
 * Expects JSON body: { plan: "pro" | "enterprise" }
 *
 * Returns: { checkoutUrl: string, sessionId: string }
 */
export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    const userId = session.user.id;

    const body = await req.json();
    const { plan } = body as CheckoutBody;

    if (!process.env.DODO_PAYMENTS_API_KEY) {
      return NextResponse.json(
        { error: "Dodo Payments is not configured" },
        { status: 503 }
      );
    }

    if (!["pro", "enterprise"].includes(plan)) {
      return NextResponse.json(
        { error: "Invalid plan specified" },
        { status: 400 }
      );
    }

    // Find the user's active organization membership
    const [membership] = await db
      .select({ organizationId: organizationMembers.organizationId })
      .from(organizationMembers)
      .where(
        and(
          eq(organizationMembers.userId, userId),
          eq(organizationMembers.status, "active")
        )
      )
      .limit(1);

    if (!membership) {
      return NextResponse.json(
        { error: "No active organization found" },
        { status: 404 }
      );
    }

    // Get the organization name for the customer record
    const [org] = await db
      .select({ name: organizations.name })
      .from(organizations)
      .where(eq(organizations.id, membership.organizationId))
      .limit(1);

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

    const { checkoutUrl, sessionId } = await createDodoCheckoutSession(
      plan,
      membership.organizationId,
      org?.name || "API Autopsy Customer",
      `${baseUrl}/dashboard/settings?success=1`,
      `${baseUrl}/dashboard/settings?canceled=1`
    );

    return NextResponse.json({ checkoutUrl, sessionId });
  } catch (err) {
    console.error("[API Dodo Checkout] Error:", err);
    return NextResponse.json(
      { error: "Failed to create payment session" },
      { status: 500 }
    );
  }
}
