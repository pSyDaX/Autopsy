import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { repositories } from "@/lib/db/schema";
import { scanRepository } from "@/lib/scanner";
import { eq, and } from "drizzle-orm";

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

    const scanResult = await scanRepository(
      repo.id,
      repo.owner,
      repo.name,
      installationId,
      repo.defaultBranch || "main"
    );

    return NextResponse.json({
      repository: repo,
      ...scanResult,
    });
  } catch (error) {
    console.error("[API Scan] Error scanning repository:", error);
    return NextResponse.json(
      { error: "Failed to scan repository" },
      { status: 500 }
    );
  }
}
