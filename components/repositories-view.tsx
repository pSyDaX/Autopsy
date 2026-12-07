"use client";

import { useState, useCallback, useRef } from "react";
import {
  GitBranch,
  GitFork,
  RefreshCw,
  Plus,
  CheckCircle2,
  Search,
  ArrowRight,
  ShieldCheck,
  ExternalLink,
  Clock,
} from "lucide-react";
import { ApiCandidatesList } from "@/components/api-candidates-list";
import { ApiCandidate } from "@/lib/scanner/patterns";
import { useRouter } from "next/navigation";

export interface RepositoryItem {
  id: string;
  owner: string;
  name: string;
  fullName: string;
  installationId: string | null;
  defaultBranch: string | null;
  createdAt: string;
}

interface RepositoriesViewProps {
  initialRepositories: RepositoryItem[];
  githubAppSlug?: string;
  isDev?: boolean;
}

interface ScanProgressUI {
  current: number;
  total: number;
  file: string;
  filesScanned: number;
  filesIgnored: number;
}

export function RepositoriesView({
  initialRepositories,
  githubAppSlug,
  isDev = false,
}: RepositoriesViewProps) {
  const router = useRouter();
  const [repos, setRepos] = useState<RepositoryItem[]>(initialRepositories);
  const [connecting, setConnecting] = useState(false);
  const [scanningRepoId, setScanningRepoId] = useState<string | null>(null);
  const [scanProgress, setScanProgress] = useState<ScanProgressUI | null>(null);
  const [scanResults, setScanResults] = useState<{
    [repoId: string]: {
      candidates: ApiCandidate[];
      filesScanned: number;
      filesIgnored: number;
      scannedAt: string;
    };
  }>({});
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Connect the demo fixture repository
  async function handleConnectDemoRepo() {
    setConnecting(true);
    setError(null);
    try {
      const res = await fetch("/api/repositories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          owner: "acme-corp",
          name: "checkout-service",
          installationId: "fixture-demo-1001",
          defaultBranch: "main",
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to connect demo repository");
      }

      const newRepo = await res.json();
      setRepos((prev) => [newRepo, ...prev.filter((r) => r.id !== newRepo.id)]);
      
      // Auto-trigger scan on connection for seamless experience
      await handleScan(newRepo.id);
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to connect repository");
    } finally {
      setConnecting(false);
    }
  }

  // Trigger repository scan — consumes SSE progress stream for live feedback
  async function handleScan(repoId: string) {
    setScanningRepoId(repoId);
    setScanProgress({ current: 0, total: 0, file: "", filesScanned: 0, filesIgnored: 0 });
    setError(null);

    // Cancel any in-flight scan for this repo
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const ac = new AbortController();
    abortControllerRef.current = ac;

    try {
      const res = await fetch(`/api/repositories/${repoId}/scan`, {
        method: "POST",
        signal: ac.signal,
      });

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Scan request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Parse SSE events incrementally from the byte stream
      while (true) {
        if (ac.signal.aborted) {
          throw new Error("Scan cancelled");
        }

        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        // Split by double-newline (SSE event separator); keep trailing incomplete data
        const parts = buffer.split("\n\n");
        buffer = parts.pop() || "";

        for (const part of parts) {
          if (!part.trim()) continue;

          let eventType = "";
          let dataStr = "";

          for (const line of part.split("\n")) {
            if (line.startsWith("event: ")) {
              eventType = line.slice(7);
            } else if (line.startsWith("data: ")) {
              dataStr = line.slice(6);
            }
          }

          if (!eventType || !dataStr) continue;

          const data = JSON.parse(dataStr);

          if (eventType === "progress") {
            setScanProgress({
              current: data.current,
              total: data.total,
              file: data.file || "",
              filesScanned: data.filesScanned,
              filesIgnored: data.filesIgnored,
            });
          } else if (eventType === "complete") {
            setScanResults((prev) => ({
              ...prev,
              [repoId]: {
                candidates: data.candidates || [],
                filesScanned: data.filesScanned || 0,
                filesIgnored: data.filesIgnored || 0,
                scannedAt: data.scannedAt || new Date().toISOString(),
              },
            }));
            setScanProgress(null);
          } else if (eventType === "error") {
            throw new Error(data.error || "Scan failed");
          }
        }
      }
    } catch (err: any) {
      if (err.name === "AbortError") {
        return; // cancelled by a new scan — no error UI needed
      }
      setError(err.message || "Failed to scan repository");
      setScanProgress(null);
    } finally {
      setScanningRepoId(null);
      if (abortControllerRef.current === ac) {
        abortControllerRef.current = null;
      }
    }
  }

  return (
    <div className="space-y-6">
      {/* Header and Connect Buttons */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#181c28] pb-6">
        <div>
          <h1 className="text-xl font-bold text-slate-100 font-mono">Connected Repositories</h1>
          <p className="text-xs text-slate-400">
            Source code repositories scanned for API dependencies, outbound calls, and impact
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {githubAppSlug ? (
            <a
              href={`https://github.com/apps/${githubAppSlug}/installations/new`}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold tracking-wide transition-all shadow-md shadow-rose-950/30"
            >
              <GitBranch className="w-3.5 h-3.5" />
              Connect GitHub Repository
              <ExternalLink className="w-3 h-3 opacity-80" />
            </a>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141926] border border-amber-700/40 text-amber-300 text-xs font-mono">
              Set GITHUB_APP_SLUG env var to enable GitHub App install
            </span>
          )}

          {isDev && (
            <button
              onClick={handleConnectDemoRepo}
              disabled={connecting}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#141926] hover:bg-[#1a2235] border border-[#212a3d] text-slate-300 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
            >
              {connecting ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              Connect Demo Repo (Dev)
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-md bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {/* Empty State */}
      {repos.length === 0 ? (
        <div className="border border-dashed border-[#1f2535] bg-[#0c0e14] rounded-xl p-12 text-center space-y-4">
          <div className="w-12 h-12 rounded-full bg-[#151926] border border-[#232a3d] flex items-center justify-center text-slate-400 mx-auto">
            <GitFork className="w-6 h-6 text-slate-500" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">No repositories linked yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              {isDev
                ? "Connect a GitHub repository or load the dev fixture repository to run a deterministic code scan for outbound API integrations."
                : "Connect a GitHub repository to run a read-only code scan for outbound API integrations."}
            </p>
          </div>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {githubAppSlug ? (
              <a
                href={`https://github.com/apps/${githubAppSlug}/installations/new`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold transition-colors shadow-lg shadow-rose-950/40"
              >
                <GitBranch className="w-4 h-4" />
                Connect GitHub Repository
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141926] border border-amber-700/40 text-amber-300 text-xs font-mono">
                Set GITHUB_APP_SLUG env var to enable GitHub App install
              </span>
            )}

            {isDev && (
              <button
                onClick={handleConnectDemoRepo}
                disabled={connecting}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#141926] hover:bg-[#1a2235] border border-[#212a3d] text-slate-300 hover:text-white text-xs font-semibold transition-colors disabled:opacity-50"
              >
                <Plus className="w-4 h-4" />
                Connect Demo Fixture (Dev)
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Repository Cards */
        <div className="space-y-6">
          {repos.map((repo) => {
            const result = scanResults[repo.id];
            const isScanning = scanningRepoId === repo.id;

            return (
              <div
                key={repo.id}
                className="border border-[#1a202c] bg-[#0c1017] rounded-xl p-6 space-y-5"
              >
                {/* Repo Meta bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#161c28]">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-[#141926] border border-[#20293d] flex items-center justify-center text-slate-300">
                      <GitBranch className="w-4 h-4 text-rose-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-100 font-mono">
                          {repo.fullName}
                        </h2>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#131926] text-slate-400 border border-[#1d263b]">
                          branch: {repo.defaultBranch || "main"}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                        Installation: {repo.installationId || "Not linked"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleScan(repo.id)}
                      disabled={isScanning}
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-md bg-[#161c2a] hover:bg-[#1e273b] border border-[#232d42] text-xs font-mono font-medium text-slate-200 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 text-rose-400 ${
                          isScanning ? "animate-spin" : ""
                        }`}
                      />
                      {isScanning ? "Scanning code..." : "Scan Repository"}
                    </button>
                  </div>
                </div>

                {/* Live Scan Progress */}
                {isScanning && scanProgress && (
                  <div className="bg-[#080b10] border border-[#141a26] rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400">Scanning code</span>
                      <span className="text-rose-400">
                        {scanProgress.current} / {scanProgress.total}
                      </span>
                    </div>
                    <div className="w-full bg-[#141926] rounded-full h-2">
                      <div
                        className="bg-rose-600 h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${
                            (scanProgress.current / Math.max(scanProgress.total, 1)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                    {scanProgress.file && (
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                        <span
                          className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"
                        />
                        <span className="truncate max-w-[200px]">
                          {scanProgress.file}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
                      <Clock className="w-3 h-3" />
                      <span>
                        Scanned{" "}
                        <span className="text-slate-300">
                          {scanProgress.filesScanned}
                        </span>{" "}
                        • Ignored{" "}
                        <span className="text-slate-300">
                          {scanProgress.filesIgnored}
                        </span>
                      </span>
                    </div>
                  </div>
                )}

                {/* Scan Status Summary */}
                {result && (
                  <div className="flex items-center gap-4 text-xs font-mono bg-[#080b10] border border-[#141a26] p-3 rounded-lg text-slate-400 flex-wrap">
                    <div className="flex items-center gap-1.5 text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Scan complete</span>
                    </div>
                    <span>•</span>
                    <span>Scanned: <strong className="text-slate-200">{result.filesScanned}</strong> files</span>
                    <span>•</span>
                    <span>Ignored: <strong className="text-slate-200">{result.filesIgnored}</strong> (vendor/build/lockfiles)</span>
                    <span>•</span>
                    <span>Found: <strong className="text-rose-400">{result.candidates.length}</strong> API candidates</span>
                  </div>
                )}

                {/* Candidates List */}
                {result ? (
                  <ApiCandidatesList
                    candidates={result.candidates}
                    repositoryName={repo.fullName}
                    repositoryId={repo.id}
                  />
                ) : (
                  <div className="p-4 rounded-lg bg-[#080b10] border border-[#141a26] flex items-center justify-between">
                    <p className="text-xs text-slate-400 font-mono">
                      Repository linked. Ready to analyze source code for outbound API calls.
                    </p>
                    <button
                      onClick={() => handleScan(repo.id)}
                      disabled={isScanning}
                      className="text-xs font-mono text-rose-400 hover:text-rose-300 underline font-medium"
                    >
                      Run initial scan →
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
