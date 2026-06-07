import { motion } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';

interface ResetModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ResetModal({ isOpen, onConfirm, onCancel }: ResetModalProps) {
  // Listen to Escape key to close the modal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onCancel}
        className="absolute inset-0 bg-slate-950/80 backdrop-blur-md"
        id="modal-backdrop"
      />

      {/* Modal Card */}
      <motion.div
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        exit={{ scale: 0.9, y: 20, opacity: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl shadow-rose-900/30"
        id="modal-card"
      >
        {/* Game Show Header Decorator */}
        <div className="h-2 bg-gradient-to-r from-pink-500 via-amber-500 to-pink-500" />

        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 rounded-full p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
          aria-label="Close modal"
          id="modal-close-btn"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 text-center">
          {/* Neon-like Alert Icon Container */}
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 text-rose-500 animate-pulse">
            <AlertTriangle className="h-8 w-8" />
          </div>

          <h3 className="font-display text-2xl font-bold tracking-tight text-white mb-2">
            Reset Current Board?
          </h3>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">
            This will permanently clear all called numbers and reset the tracker statistics. This action cannot be undone.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={onCancel}
              className="flex-1 rounded-2xl bg-slate-800 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-slate-700 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-slate-500"
              id="modal-cancel-btn"
            >
              No, Keep Game
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 flex items-center justify-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-500 shadow-lg shadow-rose-600/20 active:scale-95 transition-all outline-none focus:ring-2 focus:ring-rose-505"
              id="modal-confirm-btn"
            >
              <Trash2 className="h-4 w-4" />
              Yes, Reset Board
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
