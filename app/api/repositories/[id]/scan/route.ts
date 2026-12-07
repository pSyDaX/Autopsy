import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { repositories } from "@/lib/db/schema";
import { scanRepository } from "@/lib/scanner";
import { eq, and } from "drizzle-orm";

/**
 * POST /api/repositories/[id]/scan
 *
 * Streams scan progress via Server-Sent Events (text/event-stream) so the
 * frontend can show a live progress bar ("Scanning file 3 of 15") instead of
 * a blank loading spinner.
 *
 * Event stream format:
 *   event: started\ndata: { "total": <number> }\n\n
 *   event: progress\ndata: { "current": <n>, "total": <n>, "file": "<path>", "filesScanned": <n>, "filesIgnored": <n> }\n\n
 *   event: complete\ndata: <ScanResult>\n\n
 *   event: error\ndata: { "error": "<message>" }\n\n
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

    const [repo] = await db
      .select()
      .from(repositories)
      .where(and(eq(repositories.id, id), eq(repositories.userId, userId)))
      .limit(1);

    if (!repo) {
      return NextResponse.json({ error: "Repository not found" }, { status: 404 });
    }

    const isDev = process.env.NODE_ENV !== "production";
    const installationId =
      repo.installationId || (isDev ? "fixture-demo" : null);

    if (!installationId) {
      return NextResponse.json(
        { error: "Repository has no GitHub App installation" },
        { status: 400 }
      );
    }

    // ── SSE stream ─────────────────────────────────────────────────────────
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        const send = (event: string, data: unknown) => {
          controller.enqueue(
            encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
          );
        };

        try {
          send("started", { total: 0 });

          const result = await scanRepository(
            repo.id,
            repo.owner,
            repo.name,
            installationId,
            repo.defaultBranch || "main",
            (progress) => {
              if (progress.stage === "tree") {
                send("started", { total: progress.total });
              } else {
                send("progress", {
                  current: progress.current,
                  total: progress.total,
                  file: progress.file,
                  filesScanned: progress.filesScanned,
                  filesIgnored: progress.filesIgnored,
                });
              }
            }
          );

          send("complete", result);
          controller.close();
        } catch (err) {
          const message = err instanceof Error ? err.message : String(err);
          send("error", { error: message });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (error) {
    console.error("[API Scan] Error scanning repository:", error);
    return NextResponse.json(
      { error: "Failed to scan repository" },
      { status: 500 }
    );
  }
}
