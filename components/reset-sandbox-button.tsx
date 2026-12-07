"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw, Trash2, AlertTriangle } from "lucide-react";

interface ResetSandboxButtonProps {
  monitorId: string;
}

export function ResetSandboxButton({ monitorId }: ResetSandboxButtonProps) {
  const router = useRouter();
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReset() {
    setResetting(true);
    setError(null);
    try {
      const res = await fetch("/api/sandbox/monitor", {
        method: "DELETE",
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to reset sandbox");
      }

      // Refresh the page so the dashboard re-renders without the sandbox
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to reset sandbox");
    } finally {
      setResetting(false);
    }
  }

  if (error) {
    return (
      <div className="p-3 rounded-md bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs font-mono">
        {error}
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleReset();
      }}
      className="flex items-center gap-2"
    >
      <button
        type="submit"
        disabled={resetting}
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#141926] hover:bg-[#1a2233] border border-[#232c40] text-slate-300 hover:text-white text-xs font-medium transition-colors disabled:opacity-50"
      >
        {resetting ? (
          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <Trash2 className="w-3.5 h-3.5" />
        )}
        {resetting ? "Resetting..." : "Reset Sandbox"}
      </button>
      <AlertTriangle className="w-3.5 h-3.5 text-rose-400" aria-label="Deletes sandbox monitor and all related data" />
    </form>
  );
}
