import { ArrowLeft, Database, FileText, Lock, Scale, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from './Navbar';

const LEGAL_NAV_ROUTES = {
  home: '/',
  templates: '/templates',
  features: '/features',
  guide: '/guide',
  faq: '/faq',
  privacy: '/privacy-policy',
  terms: '/terms-of-service',
};

export default function LegalPage({
  mode = 'privacy',
  theme,
  onToggleTheme,
  onStartBuilder,
  onOpenAuth,
  onOpenDashboard,
  onNotify,
}) {
  const navigate = useNavigate();
  const isPrivacy = mode === 'privacy';

  const handleSelectTab = (tabId) => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    navigate(LEGAL_NAV_ROUTES[tabId] || '/');
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip flex flex-col bg-neutral-50 dark:bg-transparent bg-ember-surface text-neutral-900 dark:text-neutral-100 transition-colors">
      <Navbar
        theme={theme}
        activeTab={isPrivacy ? 'privacy' : 'terms'}
        onSelectTab={handleSelectTab}
        onToggleTheme={onToggleTheme}
        onStartBuilder={onStartBuilder}
        onOpenAuth={onOpenAuth}
        onOpenDashboard={onOpenDashboard}
        onNotify={onNotify}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="mb-6">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/80 dark:bg-neutral-900/80 border border-neutral-200/80 dark:border-orange-900/40 text-xs font-semibold text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 shadow-xs transition-all cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-orange-500" />
            <span>Back to Home</span>
          </button>
        </div>

        <article className="rounded-3xl bg-white dark:bg-[#1a1411]/90 dark:backdrop-blur-md border border-neutral-200 dark:border-orange-950/60 shadow-xl overflow-hidden">
          <div className="px-6 sm:px-8 py-6 border-b border-neutral-200 dark:border-orange-950/60 bg-neutral-50/70 dark:bg-[#2a1107]/50 flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-orange-500/15 border border-orange-500/30 flex items-center justify-center shrink-0">
              {isPrivacy ? (
                <ShieldCheck className="w-5 h-5 text-orange-500" />
              ) : (
                <Scale className="w-5 h-5 text-orange-500" />
              )}
            </div>
            <div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-neutral-950 dark:text-white">
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </h1>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                Effective Date: December 2026 · CVSetu Resume Builder
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-6 text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            {isPrivacy ? (
              <>
                <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/50 flex gap-3">
                  <Lock className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-orange-950 dark:text-orange-300">
                      Privacy-First Resume Building
                    </p>
                    <p className="text-xs text-orange-900/80 dark:text-orange-200/80 mt-1">
                      CVSetu lets you preview templates as a guest without creating an account. Your resume data is never sold, rented, or shared with third-party ad networks.
                    </p>
                  </div>
                </div>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white flex items-center gap-2">
                    <Database className="w-4 h-4 text-orange-500" />
                    1. Information We Collect
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Account Information:</strong> When you sign up directly with Email or via Google OAuth, we store your name, email address, authentication provider, and optional profile photo.
                    </li>
                    <li>
                      <strong>Resume Content:</strong> Personal details, work experience, education, skills, projects, and optional resume photo you enter into the CVSetu Builder.
                    </li>
                    <li>
                      <strong>Payment Records:</strong> If you unlock a PRO template, Razorpay processes the payment and we store the transaction reference, template ID, amount, and unlock expiry date (2 months). We never store card or UPI PIN details.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    2. Local Storage &amp; Cloud Sync
                  </h2>
                  <p>
                    Your active resume draft auto-saves in your browser&apos;s{' '}
                    <code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">
                      localStorage
                    </code>{' '}
                    so you don&apos;t lose work on refresh. Signed-in users can save, rename, duplicate, and manage resumes in <strong>My Cloud Resumes</strong>.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    3. On-Device PDF &amp; Word (.docx) Exports
                  </h2>
                  <p>
                    Both A4 vector PDF exports and editable Word (<code className="px-1.5 py-0.5 rounded bg-neutral-100 dark:bg-black/50 border border-neutral-200 dark:border-orange-950/60 text-orange-700 dark:text-orange-300 text-xs">.docx</code>) downloads are generated directly in your browser. No external document-conversion server reads your resume.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    4. Your Controls &amp; Account Deletion
                  </h2>
                  <p>
                    You can update your profile name, photo, or password anytime from the <strong>My Profile</strong> page, or permanently delete your account and saved cloud resumes.
                  </p>
                </section>
              </>
            ) : (
              <>
                <div className="p-4 rounded-2xl bg-orange-50 dark:bg-orange-950/40 border border-orange-200/80 dark:border-orange-800/50 flex gap-3">
                  <FileText className="w-5 h-5 text-orange-600 dark:text-orange-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-orange-950 dark:text-orange-300">
                      Clear, Pay-Per-Template Terms
                    </p>
                    <p className="text-xs text-orange-900/80 dark:text-orange-200/80 mt-1">
                      CVSetu does not lock you into recurring monthly subscriptions. Free templates are free to use, and PRO templates are unlocked individually for 2 months per payment.
                    </p>
                  </div>
                </div>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    1. Acceptance of Terms
                  </h2>
                  <p>
                    By accessing or using CVSetu, creating an account, or unlocking a template, you agree to these Terms &amp; Conditions and our Privacy Policy.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    2. Free &amp; PRO Template Access (2-Month Validity)
                  </h2>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Free Templates:</strong> Available to signed-in users for editing and exporting to PDF and Word (.docx) at no cost.
                    </li>
                    <li>
                      <strong>PRO Templates:</strong> Each PRO template requires a per-template payment (e.g., ₹30 via Razorpay). Unlocking a PRO template grants you access to remove the preview watermark and export that template for <strong>2 months</strong> from the purchase date.
                    </li>
                    <li>
                      <strong>No Auto-Renewal:</strong> We do not charge recurring subscription fees. After the 2-month access period ends, that PRO template automatically locks again and requires a new payment if you wish to continue exporting it.
                    </li>
                  </ul>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    3. Ownership of Your Resume Content
                  </h2>
                  <p>
                    You retain full ownership of all personal information, text, and images you upload or enter into CVSetu. CVSetu claims no intellectual property rights over your resumes.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    4. Acceptable Use
                  </h2>
                  <p>
                    You agree not to misuse CVSetu, attempt to bypass template access controls, scrape templates or assets, or access administrative routes without authorization.
                  </p>
                </section>

                <section className="space-y-2">
                  <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                    5. Payments &amp; Refunds
                  </h2>
                  <p>
                    Because PRO template unlocks provide immediate digital access and export capability, payments are non-refundable once unlocked, except in cases of verified duplicate charges or failed transactions where access was not granted.
                  </p>
                </section>
              </>
            )}
          </div>
        </article>
      </main>
    </div>
  );
}
