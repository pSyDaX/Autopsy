import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="p-8 max-w-2xl w-full mx-auto space-y-8 font-sans">
      <div className="border-b border-[#181c28] pb-6">
        <h1 className="text-xl font-bold text-slate-100 font-mono">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-400">
          Last updated: December 14, 2026
        </p>
      </div>

      <div className="prose prose-slate max-w-none">
        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Introduction
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Welcome to API Autopsy ("we," "our," "us"). This Privacy Policy
          explains how we collect, use, disclose, and protect your information
          when you use our service.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Information We Collect
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We may collect the following types of information:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>
            <strong>Account information:</strong> GitHub ID, username, avatar
            URL, and email address (when you sign in with GitHub)
          </li>
          <li>
            <strong>Repository data:</strong> File paths, code snippets, and
            API endpoint references from repositories you connect via GitHub App
          </li>
          <li>
            <strong>Monitor configuration:</strong> API endpoints, base URLs,
            and authentication credentials (encrypted at rest)
          </li>
          <li>
            <strong>Incident data:</strong> API response diffs, incident
            reports, and AI-generated autopsy reports
          </li>
          <li>
            <strong>Usage data:</strong> IP addresses, browser type, and
            interaction with our service
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          How We Use Your Information
        </h2>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>
            To authenticate you and manage your account
          </li>
          <li>
            To scan your connected repositories for API integrations
          </li>
          <li>
            To monitor API endpoints and detect contract changes
          </li>
          <li>
            To generate incident autopsies and proposed fixes
          </li>
          <li>
            To process payments through Dodo Payments
          </li>
          <li>
            To communicate with you about your account and service updates
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Information Sharing
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We do not sell your personal information. We may share data with:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>
            <strong>Dodo Payments</strong> — for processing subscription
            payments
          </li>
          <li>
            <strong>GitHub</strong> — for OAuth authentication and repository
            scanning
          </li>
          <li>
            <strong>Google Gemini</strong> — for AI-powered incident analysis
            (structural diffs only, no credentials)
          </li>
          <li>
            <strong>Service providers</strong> — hosting, analytics, and
            infrastructure
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Data Security
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We implement appropriate security measures to protect your
          information:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>
            API credentials are encrypted at rest using AES-256-GCM
          </li>
          <li>
            Decryption happens strictly in-memory during monitor execution
          </li>
          <li>
            Session tokens are signed and encrypted via NextAuth
          </li>
          <li>
            No credentials are stored in plaintext or returned to the client
          </li>
        </ul>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Your Rights
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          You may request access to, correction of, or deletion of your
          personal data. Contact us at the email below to exercise these
          rights.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Third-Party Services
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Our service integrates with:
        </p>
        <ul className="list-disc list-inside text-sm text-slate-400 space-y-2 mt-3">
          <li>
            <strong>GitHub</strong> — OAuth and repository scanning
          </li>
          <li>
            <strong>Dodo Payments</strong> — subscription billing
          </li>
          <li>
            <strong>Google Gemini</strong> — AI autopsy analysis
          </li>
          <li>
            <strong>Supabase</strong> — PostgreSQL database hosting
          </li>
        </ul>
        <p className="text-sm text-slate-400 mt-3">
          Please review each provider's privacy policy for their data
          practices.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Changes to This Policy
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          We may update this Privacy Policy from time to time. We will notify
          you of any changes by posting the new policy on this page with an
          updated "Last updated" date.
        </p>

        <h2 className="text-lg font-semibold text-slate-100 mt-6 mb-3">
          Contact Us
        </h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          If you have questions about this Privacy Policy, please contact us
          at: <strong>privacy@api-autopsy.com</strong>
        </p>
      </div>

      <div className="mt-8 pt-6 border-t border-[#1a1f2c] flex items-center justify-between text-xs text-slate-500 font-mono">
        <Link
          href="/dashboard"
          className="hover:text-slate-300 transition-colors"
        >
          ← Back to Dashboard
        </Link>
        <Link
          href="/"
          className="hover:text-slate-300 transition-colors"
        >
          API Autopsy Home →
        </Link>
      </div>
    </div>
  );
}