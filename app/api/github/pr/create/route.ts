import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { apiMonitors, repositories, autopsyReports, incidents } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { getInstallationClient } from "@/lib/github/app";

interface PRCreateRequest {
  incidentId: string;
}

/**
 * POST /api/github/pr/create
 *
 * Creates a GitHub Pull Request from a Gemini-generated proposedPatch for an incident.
 *
 * Expected JSON body:
 *   - incidentId: string (the incident UUID)
 *
 * Flow:
 *   1. Verify auth + ownership (incident → monitor → repository)
 *   2. Load the autopsy report and extract proposedPatch
 *   3. Load the monitor + repository (installationId, owner, name, defaultBranch)
 *   4. Get an authenticated Octokit installation client
 *   5. Create a new branch from the default branch
 *   6. Create a PR with the proposedPatch inline in the PR body
 *   6. Return the PR URL and web URL
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ incidentId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const userId = session.user.id;

  try {
    const { incidentId } = await params;

    // 1. Load incident and verify ownership
    const [inc] = await db
      .select({
        id: incidents.id,
        monitorId: incidents.monitorId,
        severity: incidents.severity,
        isSimulation: incidents.isSimulation,
      })
      .from(incidents)
      .where(eq(incidents.id, incidentId));

    if (!inc) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    if (inc.isSimulation) {
      return NextResponse.json(
        { error: "PR creation is not supported for simulation incidents" },
        { status: 400 }
      );
    }

    // 2. Verify the monitor belongs to this user
    const [monitor] = await db
      .select({ id: apiMonitors.id, userId: apiMonitors.userId, repositoryId: apiMonitors.repositoryId })
      .from(apiMonitors)
      .where(eq(apiMonitors.id, inc.monitorId));

    if (!monitor || monitor.userId !== userId) {
      return NextResponse.json({ error: "Incident not found" }, { status: 404 });
    }

    // 3. Load the repository (installationId, owner, name, defaultBranch)
    const [repo] = await db
      .select({
        id: repositories.id,
        owner: repositories.owner,
        name: repositories.name,
        installationId: repositories.installationId,
        defaultBranch: repositories.defaultBranch,
      })
      .from(repositories)
      .where(eq(repositories.id, monitor.repositoryId));

    if (!repo) {
      return NextResponse.json({ error: "Repository not found for this monitor" }, { status: 404 });
    }

    // 4. Load the autopsy report to get the proposedPatch
    const [report] = await db
      .select({
        id: autopsyReports.id,
        proposedPatch: autopsyReports.proposedPatch,
        whatChanged: autopsyReports.whatChanged,
        rootCause: autopsyReports.rootCause,
        recommendedFix: autopsyReports.recommendedFix,
        confidence: autopsyReports.confidence,
      })
      .from(autopsyReports)
      .where(eq(autopsyReports.incidentId, incidentId))
      .limit(1);

    if (!report || !report.proposedPatch) {
      return NextResponse.json(
        { error: "No proposedPatch found in autopsy report. Gemini may not have generated one." },
        { status: 400 }
      );
    }

    const proposedPatch = report.proposedPatch as string;

    // 5. Get authenticated Octokit client for this repository's GitHub App installation
    const octokit = await getInstallationClient(repo.installationId || "");

    if (!octokit) {
      return NextResponse.json(
        { error: "GitHub App installation client unavailable. Ensure GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY are configured." },
        { status: 500 }
      );
    }

    // 6. Create a new branch from the default branch
    const branchName = `autopsy/incident-${inc.id}-fix`;
    const baseRef = repo.defaultBranch || "main";

    // Get current SHA of the base branch
    const branchRes = await octokit.rest.repos.getBranch({
      owner: repo.owner,
      repo: repo.name,
      branch: baseRef,
    });
    const baseSha = branchRes.data.commit.commit.tree.sha;

    // Create the new branch
    await octokit.rest.git.createRef({
      owner: repo.owner,
      repo: repo.name,
      ref: `refs/heads/${branchName}`,
      sha: baseSha,
    });

    // 7. Build the PR body with the patch inline
    const prTitle = `Autopsy report: ${inc.severity || "API contract drift"}`;

    const prBody = [
      "## Incident Analysis Summary",
      "",
      "- **Incident ID:** " + incidentId,
      "- **Severity:** " + (inc.severity || "unknown"),
      "- ** whatChanged:** " + (report.whatChanged || "Structural diff detected"),
      "- **Root cause:** " + (report.rootCause || "Under investigation"),
      "- **Recommended fix:** " + (report.recommendedFix || "See proposed patch below"),
      "- **Confidence:** " + (report.confidence || "low"),
      "",
      "## Proposed Patch (unified diff)",
      "```diff",
      proposedPatch,
      "```",
      "",
      "_This PR was generated automatically by API Autopsy from a Gemini incident analysis. " +
      "Review the changes below and merge when ready. The patch above shows the minimal " +
      "correct change needed to fix the API contract drift._",
    ].join("\n");

    // 8. Create the Pull Request
    const prCreation = await octokit.rest.pulls.create({
      owner: repo.owner,
      repo: repo.name,
      title: prTitle,
      body: prBody,
      head: branchName,
      base: baseRef,
      maintainer_can_modify: true,
    });

    // 9. Return success with PR URLs
    return NextResponse.json({
      success: true,
      prNumber: prCreation.data.number,
      prUrl: prCreation.data.html_url,
      branchName,
      baseBranch: baseRef,
      message: "Pull request created successfully. Review the changes and merge when ready.",
      whatChanged: report.whatChanged,
      confidence: report.confidence,
    });
  } catch (err) {
    console.error("[API GitHub PR Create] Error:", err);
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: "Failed to create GitHub PR: " + message }, { status: 500 });
  }
}