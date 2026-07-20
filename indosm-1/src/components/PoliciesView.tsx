import React, { useState } from 'react';
import { ShieldCheck, Scale, RefreshCw, Cookie } from 'lucide-react';

interface PoliciesViewProps {
  theme: 'dark' | 'light';
  initialTab?: 'privacy' | 'terms' | 'refund';
}

export default function PoliciesView({ theme, initialTab = 'privacy' }: PoliciesViewProps) {
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms' | 'refund'>(initialTab);

  const tabs = [
    { id: 'privacy', label: 'Privacy Policy', icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'terms', label: 'Terms & Conditions', icon: <Scale className="w-4 h-4" /> },
    { id: 'refund', label: 'Refund Policy', icon: <RefreshCw className="w-4 h-4" /> }
  ] as const;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      {/* Tab Switcher */}
      <div className="flex border-b border-gray-800/15 dark:border-gray-800 pb-2 overflow-x-auto gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all whitespace-nowrap outline-none ${
              activeTab === tab.id
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                : theme === 'dark'
                ? 'text-gray-400 hover:text-white hover:bg-gray-800/40'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Policies Contents */}
      <div className={`p-6 sm:p-8 rounded-2xl border leading-relaxed space-y-6 ${
        theme === 'dark' ? 'bg-[#0f1424] border-gray-800 text-gray-300' : 'bg-white border-gray-100 text-gray-700 shadow-sm'
      }`}>
        {activeTab === 'privacy' && (
          <div className="space-y-4">
            <h2 className={`text-xl sm:text-2xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              INDOSM Student Privacy Policy
            </h2>
            <p className="text-xs text-gray-500">Effective Date: July 20, 2026</p>
            <p className="text-xs sm:text-sm">
              We respect your academic privacy and are dedicated to safeguarding any sensitive information collected on INDOSM. This Privacy Policy details how we aggregate, manage, and secure your credentials.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              1. Information We Collect
            </h4>
            <p className="text-xs sm:text-sm">
              We collect your full name, student email address, and payment credentials (such as UPI reference ID numbers and submitted transaction screenshot images) purely to provision, match, and authorize learning catalog downloads.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              2. Data Protection & Security
            </h4>
            <p className="text-xs sm:text-sm">
              Passwords are encrypted and stored inside a protected database layer. Screenshot uploads and details submitted are protected and never disclosed, shared, or processed by unauthorized external telemetry scrapers.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              3. Analytics & Third-Party Integrations
            </h4>
            <p className="text-xs sm:text-sm">
              This platform does not deploy third-party advertising cookie trackers or behavior profiling SDKs. We believe students deserve a calm, commercial-free workspace.
            </p>
          </div>
        )}

        {activeTab === 'terms' && (
          <div className="space-y-4">
            <h2 className={`text-xl sm:text-2xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              INDOSM Terms & Conditions
            </h2>
            <p className="text-xs text-gray-500">Last Updated: July 20, 2026</p>
            <p className="text-xs sm:text-sm">
              By accessing, browsing, registering on, or purchasing digital catalogs from INDOSM, you explicitly consent to adhere to the terms described below.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              1. Learning Access License
            </h4>
            <p className="text-xs sm:text-sm">
              Upon verifying your manual UPI payment transaction, INDOSM grants you a non-exclusive, non-transferable, single-user lifetime license to download the ZIP templates, eBooks, notes, and watch recorded course video lessons.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              2. Strict Anti-Distribution Constraint
            </h4>
            <p className="text-xs sm:text-sm">
              You are **strictly forbidden** from reselling, publishing, distributing on public GitHub repositories, or hosting on external cloud folders any of INDOSM's premium PDFs, study guides, zip archives, or recorded video streams. Violations will result in immediate permanent account suspension without any refund entitlements.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              3. Verification Liabilities
            </h4>
            <p className="text-xs sm:text-sm">
              Since all orders utilize manual UPI processing, students are liable for submitting correct 12-digit reference numbers. Faking transaction reference numbers to hijack catalog resources is a criminal offense and will be logged.
            </p>
          </div>
        )}

        {activeTab === 'refund' && (
          <div className="space-y-4">
            <h2 className={`text-xl sm:text-2xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              INDOSM Refund Policy
            </h2>
            <p className="text-xs text-gray-500">Updated: July 20, 2026</p>
            <p className="text-xs sm:text-sm">
              We aim for complete transparency. Since our resources are digital, downloadable, and instantly copyable, please review our refund structure carefully.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              1. Digital Downloads Exclusion
            </h4>
            <p className="text-xs sm:text-sm">
              eBooks, templates, prompt pack files, and ZIP codes are instantly downloadable upon order verification. Once an order is approved and downloads are unlocked, we **do not offer refunds** for these products under any circumstances.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              2. Recorded Courses Exceptions
            </h4>
            <p className="text-xs sm:text-sm">
              For recorded video courses, if you have not marked more than 1 lesson as complete and file an email request within **48 hours** of purchase approval, our billing team will review and refund the payment into your source bank account.
            </p>
            <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mt-4`}>
              3. Settlement Timelines
            </h4>
            <p className="text-xs sm:text-sm">
              Approved refunds will be processed via bank settlement to your original paying UPI handle within **5 to 7 working days**.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
