import { auth } from "@/lib/auth";
import { db } from "@/lib/db/client";
import { repositories } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { RepositoriesView, RepositoryItem } from "@/components/repositories-view";
import { redirect } from "next/navigation";

export default async function RepositoriesPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }
  const userId = session.user.id;

  let userRepos: RepositoryItem[] = [];
  if (userId) {
    const records = await db
      .select()
      .from(repositories)
      .where(eq(repositories.userId, userId))
      .orderBy(desc(repositories.createdAt));

    userRepos = records.map((r) => ({
      id: r.id,
      owner: r.owner,
      name: r.name,
      fullName: r.fullName,
      installationId: r.installationId,
      defaultBranch: r.defaultBranch,
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const githubAppSlug =
    process.env.GITHUB_APP_SLUG || process.env.NEXT_PUBLIC_GITHUB_APP_SLUG;
  const isDev = process.env.NODE_ENV !== "production";

  return (
    <div className="p-8 max-w-6xl w-full mx-auto">
      <RepositoriesView
        initialRepositories={userRepos}
        githubAppSlug={githubAppSlug}
        isDev={isDev}
      />
    </div>
  );
}
