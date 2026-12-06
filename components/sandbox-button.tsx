"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

export function SandboxButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleProvision() {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/sandbox/provision", {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to start sandbox");
        setLoading(false);
        return;
      }

      router.push(`/apis/${data.monitorId}`);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={handleProvision}
        disabled={loading}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#141926] hover:bg-[#1a2233] border border-[#232c40] text-slate-200 text-xs font-semibold tracking-wide transition-colors font-mono disabled:opacity-60"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-rose-400" />
        ) : (
          <Sparkles className="w-4 h-4 text-rose-400" />
        )}
        {loading ? "Starting Sandbox..." : "Try Interactive Sandbox"}
      </button>

      {error && (
        <p className="text-xs text-rose-400 font-mono">{error}</p>
      )}
    </div>
  );
}