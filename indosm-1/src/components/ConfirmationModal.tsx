import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  theme?: 'dark' | 'light';
  isLogout?: boolean;
}

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm Delete',
  cancelText = 'Cancel',
  theme = 'dark',
  isLogout = false
}: ConfirmationModalProps) {
  const [loading, setLoading] = React.useState(false);

  // Keyboard accessibility: ESC key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, loading]);

  const handleConfirmClick = async () => {
    setLoading(true);
    try {
      await onConfirm();
      onClose();
    } catch (error) {
      console.error('Error executing delete action:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              if (!loading) onClose();
            }}
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: 'spring', duration: 0.3 }}
            className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl overflow-hidden z-10 ${
              theme === 'dark'
                ? 'bg-[#0f1424] border-red-500/10 text-white'
                : 'bg-white border-gray-200 text-gray-900'
            }`}
          >
            {/* Close Button */}
            {!loading && (
              <button
                onClick={onClose}
                className={`absolute top-4 right-4 p-1 rounded-lg transition-all ${
                  theme === 'dark' ? 'text-gray-500 hover:text-white hover:bg-white/5' : 'text-gray-400 hover:text-gray-900 hover:bg-gray-100'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <div className="flex items-start gap-4">
              {/* Alert Warning Circle Accent */}
              <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 animate-pulse" />
              </div>

              <div className="space-y-2">
                <h3 className={`font-display font-bold text-base leading-snug ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {title}
                </h3>
                <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                  {message}
                </p>
              </div>
            </div>

            {/* Action controls */}
            <div className="mt-6 flex justify-end gap-3 pt-3 border-t border-gray-800/10 dark:border-gray-800/50">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className={isLogout
                  ? "px-5 py-2.5 text-xs font-semibold rounded-xl bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-md shadow-blue-600/15 disabled:opacity-40 active:scale-[0.98]"
                  : `px-4 py-2 text-xs font-semibold rounded-xl border transition-all ${
                    theme === 'dark'
                      ? 'border-gray-800 hover:bg-gray-900 text-gray-400 disabled:opacity-40'
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600 disabled:opacity-40'
                  }`
                }
              >
                {cancelText}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmClick}
                className="px-5 py-2.5 text-xs font-semibold rounded-xl bg-red-600 hover:bg-red-500 text-white transition-all shadow-md shadow-red-600/15 disabled:opacity-50 flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                {loading ? (
                  <>
                    <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {isLogout ? 'Signing out...' : 'Processing...'}
                  </>
                ) : (
                  confirmText
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
