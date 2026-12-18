import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  return (
    <div className="no-print fixed bottom-20 left-4 right-4 sm:left-auto sm:bottom-5 sm:right-5 z-50 pointer-events-none flex justify-center sm:justify-end">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-neutral-950 dark:bg-neutral-900 text-white shadow-xl shadow-black/30 border border-neutral-800 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0, rotate: -45 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 22, delay: 0.05 }}
              className={toast.type === 'info' ? 'text-orange-400' : 'text-emerald-400'}
            >
              {toast.type === 'info' ? <Info className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
            </motion.div>
            <span className="text-sm font-medium pr-1">{toast.message}</span>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
