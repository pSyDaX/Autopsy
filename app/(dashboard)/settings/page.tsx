"use client";

import { Settings, Shield, Key, MessageCircle, Loader2, CircleX, CheckCircle, BankCard, CreditCard, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

interface SettingsPageProps {
  organizationId?: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<"free" | "pro" | "enterprise" | "unknown">("unknown");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stripeLoading, setStripeLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // 1. Fetch organization plan on mount
  useEffect(() => {
    // In production, this would fetch from your API
    // For now, simulate based on env or default
    const savedPlan = localStorage.getItem("autopsy_plan");
    if (savedPlan) {
      setPlan(savedPlan as "free" | "pro" | "enterprise");
    }
    setLoading(false);
  }, []);

  // 2. Determine upgrade button content based on plan
  let upgradeButton: React.ReactNode;
  if (plan === "free") {
    upgradeButton = (
      <div className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors disabled:opacity-50">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Upgrading to Pro
      </div>
    );
  } else if (plan === "pro") {
    upgradeButton = (
      <div className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium transition-colors disabled:opacity-50">
        <Loader2 className="w-3.5 h-3.5 animate-spin" /> Upgrading to Enterprise
      </div>
    );
  } else {
    upgradeButton = <div>Select a plan to see upgrade options</div>;
  }

  const handleUpgrade = async (targetPlan: "pro" | "enterprise") => {
    setStripeLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Create Stripe checkout session
      const { sessionUrl } = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: targetPlan }),
      }).then((res) => res.json());

      if (sessionUrl) {
        // Redirect to Stripe
        window.location.href = sessionUrl;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err: any) {
      console.error("[Settings] Upgrade error:", err);
      setError(err?.message || "Failed to start upgrade");
    } finally {
      setStripeLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl w-full mx-auto">
      <div className="border-b border-[#181c28] pb-6">
        <h1 className="text-xl font-bold text-slate-100 font-mono">
          <Settings className="w-4 h-4 text-emerald-400" /> Settings & Billing
        </h1>
        <p className="text-xs text-slate-400">Manage your plan, upgrade, and view billing status</p>
      </div>

      {loading && (
        <div className="border border-[#1a1f2c] bg-[#0c0e14] rounded-lg p-5">
          <p className="text-center text-slate-400">Loading settings...</p>
        </div>
      )}

      {!loading && !success && !error && (
        <div className="space-y-4">
          {/* Current Plan Display */}
          <div className="border border-[#1a1f2c] bg-[#0c0e14] rounded-lg p-6">
            <div className="flex items-center gap-3">
              <CircleX className="w-5 h-5 text-rose-400" />
              <span className="text-sm text-slate-400 font-mono">Current Plan:</span>
              <span className={`font-mono text-slate-200 ${plan === "free" ? "text-rose-400" : plan === "pro" ? "text-emerald-400" : "text-amber-400"}`}>
                {plan}
              </span>
            </div>

            <p className="text-xs text-slate-400 mt-1">
              {plan === "free"
                ? "Up to 3 monitors, 30-day incident history, community support"
                : plan === "pro"
                ? "Unlimited monitors, 1-year incident history, email/SMS alerts, Gemini autopsy reports"
                : "Unlimited everything, priority support, custom onboarding, audit logs"}
            </p>
          </div>

          {/* Upgrade CTA Section */}
          <div className="mt-4 space-y-3">
            {upgradeButton}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-6 p-3 rounded-md bg-rose-950/40 border border-rose-800/50 text-rose-300 text-xs font-mono">
          {error}
        </div>
      )}

      {success && (
        <div className="mt-6 p-4 bg-emerald-950/20 border border-emerald-800/30">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <p className="text-sm text-emerald-300">Upgrade successful! Your plan has been updated.</p>
          <button
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-medium transition-colors"
          >
            <RefreshCw className="w-3 h-3 animate-spin" /> Return to dashboard
          </button>
        </div>
      )}
    </div>
  );
}