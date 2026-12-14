import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { organizations, organizationMembers, users } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * GET /api/settings/organization
 *
 * Returns the authenticated user's organization and plan info.
 */
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }
  const userId = session.user.id;

  try {
    // Find the user's active organization membership
    const [membership] = await db
      .select({
        organizationId: organizationMembers.organizationId,
        role: organizationMembers.role,
        status: organizationMembers.status,
      })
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

    // Fetch the organization details
    const [org] = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        plan: organizations.plan,
        status: organizations.status,
        stripeCustomerId: organizations.stripeCustomerId,
        stripeSubscriptionId: organizations.stripeSubscriptionId,
      })
      .from(organizations)
      .where(eq(organizations.id, membership.organizationId))
      .limit(1);

    if (!org) {
      return NextResponse.json(
        { error: "Organization not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      organization: org,
      membership: {
        role: membership.role,
        status: membership.status,
      },
    });
  } catch (err) {
    console.error("[API Settings Organization] Error:", err);
    return NextResponse.json(
      { error: "Failed to load organization" },
      { status: 500 }
    );
  }
}
