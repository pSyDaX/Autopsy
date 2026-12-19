"use client";

import { Settings, Shield, Key, MessageCircle, Loader2, CircleX, CheckCircle, CreditCard, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface SettingsPageProps {
  organizationId?: string;
}

interface OrganizationResponse {
  organization: {
    id: string;
    name: string;
    slug: string;
    plan: string;
    status: string;
    stripeCustomerId: string | null;
    stripeSubscriptionId: string | null;
  };
  membership: {
    role: string;
    status: string;
  };
}

export default function SettingsPage() {
  const router = useRouter();
  const [plan, setPlan] = useState<"free" | "pro" | "enterprise" | "unknown">("unknown");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dodoLoading, setDodoLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // 1. Fetch organization plan on mount
  useEffect(() => {
    const fetchOrganization = async () => {
      try {
        const res = await fetch("/api/settings/organization", {
          credentials: "include", // important for next-auth session
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) {
          if (res.status === 401) {
            setError("Unauthorized — please sign in again");
          } else if (res.status === 404) {
            setError("No organization found — contact support");
          } else if (res.status === 500) {
            setError("Failed to load organization from database");
          } else {
            setError(`Failed to load organization (status: ${res.status})`);
          }
          setLoading(false);
          return;
        }

        const data: OrganizationResponse = await res.json();
        setPlan((data.organization.plan || "free") as "free" | "pro" | "enterprise");
      } catch (err) {
        console.error("[Settings] Fetch org error:", err);
        setError("Failed to connect to server — please try again");
      } finally {
        setLoading(false);
      }
    };

    fetchOrganization();
  }, []);

  const handleUpgrade = async (targetPlan: "pro" | "enterprise") => {
    setDodoLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Create Dodo Payments payment session
      const { checkoutUrl } = await fetch("/api/dodo/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ plan: targetPlan }),
      }).then((res) => res.json());

      if (checkoutUrl) {
        // Redirect to Dodo Payments
        window.location.href = checkoutUrl;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (err: any) {
      console.error("[Settings] Upgrade error:", err);
      setError(err?.message || "Failed to start upgrade");
    } finally {
      setDodoLoading(false);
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
            {plan === "free" && (
              <div className="p-4 rounded-lg bg-[#0f121a] border border-rose-900/30">
                <h3 className="font-medium text-rose-300 mb-2">Ready for more?</h3>
                <p className="text-sm text-slate-400">
                  You've reached the 3-monitor limit on the Free plan. Upgrade to access unlimited monitors and full features.
                </p>
                <button
                  onClick={() => handleUpgrade("pro")}
                  disabled={dodoLoading}
                  className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {dodoLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin me-2" />
                      <span>Upgrading to Pro</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3.5 h-3.5 me-2" />
                      <span>Upgrade to Pro ($29/mo)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {plan === "pro" && (
              <div className="p-4 bg-amber-950/20 border border-amber-800/30">
                <h3 className="font-medium text-amber-300 mb-2">At capacity</h3>
                <p className="text-sm text-amber-300">
                  You've reached the 25-monitor limit on the Pro plan. Upgrade to Enterprise for unlimited monitors and advanced features.
                </p>
                <button
                  onClick={() => handleUpgrade("enterprise")}
                  disabled={dodoLoading}
                  className="w-full py-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {dodoLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin me-2" />
                      <span>Upgrading to Enterprise</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-3.5 h-3.5 me-2" />
                      <span>Upgrade to Enterprise ($99/mo)</span>
                    </>
                  )}
                </button>
              </div>
            )}

            {plan === "enterprise" && (
              <div className="p-4 bg-emerald-950/20 border border-emerald-800/30">
                <h3 className="font-medium text-emerald-300 mb-2">Enterprise Plan</h3>
                <p className="text-sm text-emerald-300">
                  You're on the Enterprise plan. Unlimited monitors and all features are available.
                </p>
              </div>
            )}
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

      {/* Footer links */}
      <div className="mt-8 pt-6 border-t border-[#1a1f2c] flex justify-between text-[10px] text-slate-500 font-mono">
        <Link
          href="/privacy"
          className="hover:text-slate-300 transition-colors"
        >
          Privacy Policy
        </Link>
        <Link
          href="/terms"
          className="hover:text-slate-300 transition-colors"
        >
          Terms of Service
        </Link>
        <Link
          href="/dashboard"
          className="hover:text-slate-300 transition-colors"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}