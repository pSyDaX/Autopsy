import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { apiMonitors } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * DELETE /api/sandbox/monitor
 *
 * Deletes the current user's sandbox monitor (discoverySource: "sandbox")
 * along with its baseline, credentials, incidents, autopsy reports, and
 * pipeline events via DB cascade. Idempotent — returns success even if no
 * sandbox monitor exists.
 *
 * Strictly auth-guarded. Only the monitor's owner can delete it.
 */
export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const [sandbox] = await db
      .select({ id: apiMonitors.id })
      .from(apiMonitors)
      .where(
        and(
          eq(apiMonitors.userId, userId),
          eq(apiMonitors.discoverySource, "sandbox")
        )
      )
      .limit(1);

    if (!sandbox) {
      return NextResponse.json(
        { message: "No sandbox monitor found", deleted: false },
        { status: 200 }
      );
    }

    await db.delete(apiMonitors).where(eq(apiMonitors.id, sandbox.id));

    return NextResponse.json(
      { message: "Sandbox monitor deleted", deleted: true, monitorId: sandbox.id },
      { status: 200 }
    );
  } catch (err) {
    console.error("[API /sandbox/monitor] Error deleting sandbox monitor:", err);
    return NextResponse.json(
      { error: "Failed to delete sandbox monitor" },
      { status: 500 }
    );
  }
}
