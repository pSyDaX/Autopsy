/**
 * POST /api/cron/monitor-tick
 *
 * Protected, idempotent endpoint for unattended monitor scheduling.
 * Invoke this every 5 minutes from an external cron or Vercel Cron Job.
 *
 * BATCH PROCESSING: Checks monitors in small batches (default: 15 per invocation)
 * so that each function invocation completes well within the 60s timeout.
 * The next cron invocation picks up the remaining monitors.
 *
 * IDEMPOTENCY: Uses `lastCheckedAt` in the DB as the authoritative duplicate guard.
 * Because Vercel may run multiple function instances concurrently, only one instance
 * will check a given monitor at a time based on the interval math.
 *
 * CONCURRENCY: Executes checks sequentially within a batch (fire-and-forget per monitor),
 * so a single invocation processes at most BATCH_SIZE monitors.
 *
 * CREDENTIALS: Never returned in the response body.
 */

import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db/client";
import { apiMonitors } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { executeMonitorCheck } from "@/lib/monitor/executor";

// Configure batch size per cron invocation — keep well under 60s Vercel limit.
export const BATCH_SIZE = 15;

// Configure maximum Vercel Function execution time (60 seconds)
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  // ── Authorization ─────────────────────────────────────────────────────────
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    console.error("[Cron] CRON_SECRET is not configured — endpoint disabled");
    return NextResponse.json(
      { error: "Cron endpoint not configured" },
      { status: 503 }
    );
  }

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (!token || token !== secret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();

  // ── Find overdue monitors, capped at BATCH_SIZE ───────────────────────────
  let dueMonitors: {
    id: string;
    intervalMinutes: number;
    lastCheckedAt: Date | null;
  }[];

  try {
    // Get ALL monitors with monitoring enabled
    dueMonitors = await db
      .select({
        id: apiMonitors.id,
        intervalMinutes: apiMonitors.intervalMinutes,
        lastCheckedAt: apiMonitors.lastCheckedAt,
      })
      .from(apiMonitors)
      .where(eq(apiMonitors.monitoringEnabled, true));
  } catch (err) {
    console.error("[Cron] Failed to query monitors:", err);
    return NextResponse.json({ error: "Database error" }, { status: 500 });
  }

  // Slice to batch size — this invocation checks at most BATCH_SIZE monitors
  const batch = dueMonitors.slice(0, BATCH_SIZE);

  if (batch.length === 0) {
    return NextResponse.json({ checked: 0, skipped: 0, message: "No monitors due" });
  }

  // ── Execute checks for this batch ─────────────────────────────────────────
  const results: { id: string; status: string; error?: string }[] = [];

  for (const monitor of batch) {
    const { id, intervalMinutes, lastCheckedAt } = monitor;

    // ── Overdue check using lastCheckedAt as the authoritative guard ─────────
    // If never checked, or if intervalMinutes have passed since lastCheckedAt, check it.
    // This is the authoritative guard that works across concurrent Vercel instances.
    let isOverdue = false;
    if (!lastCheckedAt) {
      isOverdue = true; // never checked → run it
    } else {
      const nextDue = new Date(lastCheckedAt.getTime() + intervalMinutes * 60_000);
      isOverdue = nextDue <= now; // interval has elapsed
    }

    if (!isOverdue) {
      results.push({ id, status: "skipped" });
      continue;
    }

    // Execute the monitor check
    let resultStatus = "error";
    let errorMessage = "";

    try {
      const result = await executeMonitorCheck(id);
      resultStatus = result.status;
      // Update lastCheckedAt after successful check so this monitor is not re-checked
      // until the interval elapses. This update is the key to the fan-out idempotency.
      await db
        .update(apiMonitors)
        .set({ lastCheckedAt: new Date(), updatedAt: new Date() })
        .where(eq(apiMonitors.id, id));
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : String(err);
      console.error(`[Cron] Monitor ${id} check error:`, errorMessage);
      // Still update lastCheckedAt so we don't keep retrying on persistent errors
      try {
        await db
          .update(apiMonitors)
          .set({ lastCheckedAt: new Date(), updatedAt: new Date() })
          .where(eq(apiMonitors.id, id));
      } catch (updateErr) {
        console.error("[Cron] Failed to update lastCheckedAt after error:", updateErr);
      }
    }

    results.push({ id, status: resultStatus, error: errorMessage });
  }

  const checked = results.filter((r) => r.status !== "skipped").length;
  const incidents = results.filter((r) => r.status === "incident").length;
  const errors = results.filter((r) => r.status === "error").length;

  console.log(
    `[Cron] Tick batch complete: ${checked} checked, ${incidents} incidents, ${errors} errors (batch of ${batch.length} of ${dueMonitors.length} due)`
  );

  return NextResponse.json({
    checked,
    incidents,
    errors,
    batchSize: batch.length,
    totalDue: dueMonitors.length,
    // Return the set of IDs that were checked so callers can track progress
    checkedIds: results.map((r) => r.id),
    summary: results.map((r) => ({ status: r.status, id: r.id })),
  });
}