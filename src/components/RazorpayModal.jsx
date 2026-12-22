import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CreditCard, Crown, Lock, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { useScrollLock } from '../utils/useScrollLock';

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayModal({ template, onClose, onUnlocked }) {
  useScrollLock(Boolean(template));
  const { user, unlockTemplate } = useAuth();
  const [processing, setProcessing] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [error, setError] = useState('');

  const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID?.trim();
  const templatePrice = Number(template?.price) || 30;

  const handleSuccess = async (paymentDetails) => {
    await unlockTemplate(template.id, { ...paymentDetails, amount: templatePrice });
    setCelebrating(true);
    setProcessing(false);
    setTimeout(() => {
      setCelebrating(false);
      onUnlocked?.(template);
      onClose();
    }, 1500);
  };

  const handlePayNow = async () => {
    if (!template) return;
    setError('');
    setProcessing(true);

    if (razorpayKey) {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        setError('Could not load Razorpay SDK. Check your connection or try Test Mode.');
        setProcessing(false);
        return;
      }

      const options = {
        key: razorpayKey,
        amount: templatePrice * 100,
        currency: 'INR',
        name: 'CVSetu',
        description: `Unlock ${template.name} Template (2 Months)`,
        image: '/logo.png',
        prefill: {
          email: user?.email || '',
          name: user?.user_metadata?.full_name || '',
        },
        theme: { color: '#f97316' },
        handler: (response) => {
          handleSuccess({
            paymentId: response.razorpay_payment_id,
            orderId: response.razorpay_order_id,
            signature: response.razorpay_signature,
          });
        },
        modal: {
          ondismiss: () => setProcessing(false),
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      return;
    }

    // Clean Test-Mode Fallback when VITE_RAZORPAY_KEY_ID is not configured
    setTimeout(() => {
      handleSuccess({
        paymentId: `pay_test_${Date.now().toString(36)}`,
        orderId: `order_test_${Date.now().toString(36)}`,
        signature: 'test_mode_verified',
      });
    }, 850);
  };

  return (
    <AnimatePresence>
      {template && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl bg-white dark:bg-[#111113] border border-neutral-200 dark:border-orange-500/30 shadow-2xl"
          >
            {celebrating ? (
              <div className="p-8 text-center space-y-3">
                <motion.div
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                  className="w-16 h-16 mx-auto rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center shadow-xl shadow-orange-500/35"
                >
                  <CheckCircle2 className="w-9 h-9" />
                </motion.div>
                <h3 className="font-display font-extrabold text-xl text-neutral-950 dark:text-white">
                  Template Unlocked!
                </h3>
                <p className="text-sm text-neutral-600 dark:text-neutral-300">
                  <strong>{template.name}</strong> is unlocked for <strong>2 months</strong> with unlimited PDF &amp; DOCX exports.
                </p>
              </div>
            ) : (
              <>
                <div className="px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between bg-neutral-50 dark:bg-[#18181b]">
                  <div className="flex items-center gap-2">
                    <Crown className="w-5 h-5 text-orange-500" />
                    <h2 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                      Unlock Premium Template
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 space-y-4">
                  <div className="p-4 rounded-xl bg-gradient-to-br from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/25 flex items-center justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-orange-500 to-amber-500 text-white mb-1.5">
                        <Sparkles className="w-2.5 h-2.5" />
                        PRO TEMPLATE
                      </span>
                      <h3 className="font-display font-bold text-base text-neutral-950 dark:text-white">
                        {template.name}
                      </h3>
                      <p className="text-xs text-neutral-500 dark:text-neutral-400">{template.tagline}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-display font-black text-2xl text-orange-600 dark:text-orange-400">
                        ₹{templatePrice}
                      </span>
                      <p className="text-[10px] text-neutral-500">Valid for 2 months</p>
                    </div>
                  </div>

                  <ul className="space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Removes &ldquo;CVSetu PRO Preview&rdquo; watermark immediately</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Unlimited vector A4 PDF &amp; editable Word (.docx) downloads for 2 months</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>No auto-renewal — re-unlock only if needed after 2 months</span>
                    </li>
                  </ul>

                  {!razorpayKey && (
                    <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-400 flex items-center gap-2">
                      <Lock className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                      <span>
                        Test Mode active (<code className="font-mono">VITE_RAZORPAY_KEY_ID</code> not set). Click below to simulate instant ₹30 unlock.
                      </span>
                    </div>
                  )}

                  {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}

                  <button
                    type="button"
                    disabled={processing}
                    onClick={handlePayNow}
                    className="w-full py-3 px-4 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-orange-500 via-orange-600 to-amber-500 hover:from-orange-400 hover:to-amber-400 shadow-lg shadow-orange-600/35 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-60"
                  >
                    <CreditCard className="w-4 h-4" />
                    <span>{processing ? 'Processing Payment...' : 'Pay ₹30 & Unlock Forever'}</span>
                  </button>

                  <p className="text-[11px] text-center text-neutral-400 flex items-center justify-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                    Secured by Razorpay Checkout
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
