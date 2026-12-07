import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { incidents, apiMonitors, autopsyReports } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

interface AlertWebhook {
  url: string;
  type: "slack" | "discord" | "custom";
  headers?: Record<string, string>;
}

/**
 * POST /api/incidents/alerts
 *
 * Dispatches an incident alert to configured webhook URLs.
 * Expects JSON body:
 *   - incidentId: string (the incident UUID)
 *   - webhookUrls: AlertWebhook[]
 *
 * Only the monitor owner can trigger alerts for their incidents.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const { id } = await params;

    // Load incident with all fields needed for alert payload
    const [incident] = await db
      .select({
        id: incidents.id,
        monitorId: incidents.monitorId,
        severity: incidents.severity,
        isSimulation: incidents.isSimulation,
        status: incidents.status,
        createdAt: incidents.createdAt,
      })
      .from(incidents)
      .where(eq(incidents.id, id));

    if (!incident) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    // Verify the monitor belongs to this user
    const [monitor] = await db
      .select({ id: apiMonitors.id, userId: apiMonitors.userId, name: apiMonitors.name })
      .from(apiMonitors)
      .where(eq(apiMonitors.id, incident.monitorId));

    if (!monitor || monitor.userId !== userId) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    const body = await req.json();
    const { webhookUrls }: { webhookUrls: AlertWebhook[] } = body;

    if (!webhookUrls || !Array.isArray(webhookUrls) || webhookUrls.length === 0) {
      return NextResponse.json({ error: "No webhook URLs configured" }, { status: 400 });
    }

    // Load monitor details for payload
    const monitorRows = await db
      .select({ name: apiMonitors.name, endpoint: apiMonitors.endpoint, method: apiMonitors.method })
      .from(apiMonitors)
      .where(eq(apiMonitors.id, incident.monitorId));

    const m = monitorRows[0];

    // Build the incident payload - keep it simple, only include defined values
    const payload: Record<string, unknown> = {
      incidentId: incident.id,
      monitorId: incident.monitorId,
      severity: incident.severity,
      isSimulation: incident.isSimulation,
      status: incident.status,
      createdAt: incident.createdAt.toISOString(),
      monitorName: m?.name,
      monitorEndpoint: m?.endpoint,
      monitorMethod: m?.method,
    };

    // Add autopsy data if available (non-simulation incidents)
    if (!incident.isSimulation) {
      const [report] = await db
        .select({
          whatChanged: autopsyReports.whatChanged,
          rootCause: autopsyReports.rootCause,
          recommendedFix: autopsyReports.recommendedFix,
          proposedPatch: autopsyReports.proposedPatch,
          confidence: autopsyReports.confidence,
          confidenceEvidence: autopsyReports.confidenceEvidence,
        })
        .from(autopsyReports)
        .where(eq(autopsyReports.incidentId, incident.id))
        .limit(1);

      if (report) {
        ;(payload as Record<string, unknown>).whatChanged = report.whatChanged;
        ;(payload as Record<string, unknown>).rootCause = report.rootCause;
        ;(payload as Record<string, unknown>).recommendedFix = report.recommendedFix;
        ;(payload as Record<string, unknown>).proposedPatch = report.proposedPatch;
        ;(payload as Record<string, unknown>).confidence = report.confidence;
        ;(payload as Record<string, unknown>).confidenceEvidence =
          report.confidenceEvidence instanceof Array
            ? report.confidenceEvidence
            : [];
      }
    }

    // Dispatch to each webhook
    const results = await Promise.allSettled(
      webhookUrls.map(async (webhook, i) => {
        try {
          const init: RequestInit = {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(webhook.headers || {}),
            },
            body: JSON.stringify(payload),
          };

          const res = await fetch(webhook.url, init);
          return {
            status: "fulfilled",
            value: {
              url: webhook.url,
              type: webhook.type,
              status: res.status,
              ok: res.ok,
              statusText: res.statusText,
            },
          };
        } catch (err) {
          return {
            status: "rejected",
            reason: err instanceof Error ? err.message : String(err),
          };
        }
      })
    );

    return NextResponse.json({
      incidentId: incident.id,
      alertsSent: results.length,
      results,
    });
  } catch (err) {
    console.error("[API Incidents Alerts] Error:", err);
    return NextResponse.json({ error: "Failed to dispatch alerts" }, { status: 500 });
  }
}
