import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { apiMonitors, baselines } from "@/lib/db/schema";
import { and, eq } from "drizzle-orm";
import { extractStructureSummary } from "@/lib/monitor/http-client";
import { CANONICAL_HEALTHY_BASELINE } from "@/lib/monitor/canonical-demo";

export async function POST() {
    const session = await auth();
    const userId = session?.user?.id;

    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    try {
        const [existing] = await db
            .select({ id: apiMonitors.id })
            .from(apiMonitors)
            .where(
                and(
                    eq(apiMonitors.userId, userId),
                    eq(apiMonitors.discoverySource, "sandbox")
                )
            )
            .limit(1);

        if (existing) {
            return NextResponse.json(
                { monitorId: existing.id, alreadyExists: true },
                { status: 200 }
            );
        }

        const monitorId = await db.transaction(async (tx) => {
            const [monitor] = await tx
                .insert(apiMonitors)
                .values({
                    userId,
                    name: "Acme Payments API (Sandbox)",
                    baseUrl: "https://api.acmepayments.com/v1",
                    endpoint: "/payments",
                    method: "POST",
                    discoverySource: "sandbox",
                    monitoringEnabled: false,
                    lastStatus: "healthy",
                })
                .returning({ id: apiMonitors.id });

            const structureSummary = extractStructureSummary(CANONICAL_HEALTHY_BASELINE);

            const [baseline] = await tx
                .insert(baselines)
                .values({
                    monitorId: monitor.id,
                    responseBody: CANONICAL_HEALTHY_BASELINE,
                    structureSummary,
                    captureMethod: "sample",
                })
                .returning({ id: baselines.id });

            await tx
                .update(apiMonitors)
                .set({ activeBaselineId: baseline.id })
                .where(eq(apiMonitors.id, monitor.id));

            return monitor.id;
        });

        return NextResponse.json(
            { monitorId, alreadyExists: false },
            { status: 201 }
        );
    } catch (err) {
        console.error("[API /sandbox/provision] error:", err);
        return NextResponse.json(
            { error: "Failed to provision sandbox monitor" },
            { status: 500 }
        );
    }
}