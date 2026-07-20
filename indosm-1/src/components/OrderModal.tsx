import React, { useState } from 'react';
import { X, CreditCard, ShieldCheck, Check, Copy, Upload, Image as ImageIcon, Sparkles, AlertCircle } from 'lucide-react';
import { User, WebsiteSettings } from '../types';
import { api } from '../services/api';
import ImageUpload from './ImageUpload';

interface OrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  user: User;
  settings: WebsiteSettings;
  product: {
    id: string;
    title: string;
    price: number;
    type: 'course' | 'ebook' | 'digital';
  };
  onOrderSuccess: () => void;
}

export default function OrderModal({
  isOpen,
  onClose,
  theme,
  user,
  settings,
  product,
  onOrderSuccess
}: OrderModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedUpi, setSelectedUpi] = useState<'upi1' | 'upi2'>('upi1');
  const [transactionId, setTransactionId] = useState('');
  const [copied, setCopied] = useState(false);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const currentUpiId = selectedUpi === 'upi1' ? settings.upi1 : settings.upi2;
  const currentQrCode = selectedUpi === 'upi1' ? settings.qr1 : settings.qr2;

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(currentUpiId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!transactionId.trim()) {
      setError('Transaction ID / UTR is strictly required for payment matching.');
      return;
    }

    if (transactionId.trim().length < 8) {
      setError('Please input a valid UPI UTR/Transaction ID (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await api.createOrder({
        productId: product.id,
        productType: product.type,
        transactionId: transactionId.trim(),
        selectedUpi: currentUpiId,
        screenshotUrl: screenshotBase64 || undefined
      });
      setStep(2); // Move to Success state
    } catch (err: any) {
      setError(err.message || 'Failed to submit payment details.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className={`w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden transition-all duration-300 ${
        theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100'
      }`}>
        {/* Header */}
        <div className={`flex items-center justify-between px-6 py-4 border-b ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-100'
        }`}>
          <div className="flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-blue-500" />
            <h3 className={`font-display font-bold text-lg ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Secure Student Checkout
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-500/5 transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Brief Summary Banner */}
        <div className={`px-6 py-3.5 flex items-center justify-between text-xs font-mono font-medium ${
          theme === 'dark' ? 'bg-gray-900/40 text-gray-400 border-b border-gray-800' : 'bg-gray-50 text-gray-600 border-b border-gray-100'
        }`}>
          <div className="truncate max-w-[70%]">
            <span className="text-gray-500 uppercase mr-1">Product:</span>
            <span className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{product.title}</span>
          </div>
          <div>
            <span className="text-gray-500 uppercase mr-1">Total:</span>
            <span className="text-blue-500 font-bold text-sm font-sans">₹{product.price}</span>
          </div>
        </div>

        {step === 1 ? (
          <form onSubmit={handleSubmitOrder} className="p-6 space-y-5">
            {/* Step Selection Banner */}
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setSelectedUpi('upi1')}
                className={`flex-1 p-3 rounded-xl border text-center transition-all focus:outline-none ${
                  selectedUpi === 'upi1'
                    ? 'border-blue-500 bg-blue-500/5 text-blue-500 font-semibold'
                    : theme === 'dark'
                    ? 'border-gray-800 bg-gray-900/50 text-gray-400 hover:border-gray-700'
                    : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                }`}
              >
                <span className="block text-xs text-gray-500 font-mono">UPI Option 1</span>
                <span className="text-xs truncate block mt-0.5">{settings.upi1}</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedUpi('upi2')}
                className={`flex-1 p-3 rounded-xl border text-center transition-all focus:outline-none ${
                  selectedUpi === 'upi2'
                    ? 'border-blue-500 bg-blue-500/5 text-blue-500 font-semibold'
                    : theme === 'dark'
                    ? 'border-gray-800 bg-gray-900/50 text-gray-400 hover:border-gray-700'
                    : 'border-gray-200 bg-gray-50 text-gray-600 hover:border-gray-300'
                }`}
              >
                <span className="block text-xs text-gray-500 font-mono">UPI Option 2</span>
                <span className="text-xs truncate block mt-0.5">{settings.upi2}</span>
              </button>
            </div>

            {/* Scan and QR details */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center">
              <div className="md:col-span-2 flex flex-col items-center justify-center">
                <div className="p-2 bg-white rounded-xl border border-gray-200 shadow-md">
                  <img
                    src={currentQrCode}
                    alt="UPI payment QR Code"
                    className="w-28 h-28 object-contain"
                  />
                </div>
                <span className="text-[10px] font-mono text-gray-500 mt-1.5 uppercase tracking-wider font-semibold">
                  Scan QR with GPay/PhonePe
                </span>
              </div>
              <div className="md:col-span-3 space-y-2.5">
                <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                  Scan the QR code or copy the UPI address to send exactly <strong className="text-blue-500 font-semibold text-sm">₹{product.price}</strong> from any UPI wallet.
                </p>
                <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-mono ${
                  theme === 'dark' ? 'bg-gray-900 border-gray-800 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'
                }`}>
                  <span className="truncate mr-2">{currentUpiId}</span>
                  <button
                    type="button"
                    onClick={handleCopyUPI}
                    className="p-1 rounded bg-blue-600 hover:bg-blue-500 text-white flex-shrink-0 transition-colors"
                    title="Copy UPI Address"
                  >
                    {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            </div>

            <hr className={theme === 'dark' ? 'border-gray-800' : 'border-gray-100'} />

            {/* Inputs */}
            <div className="space-y-3">
              <div>
                <label className={`block text-xs font-mono font-bold uppercase tracking-wider mb-1.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Transaction ID / UTR / Reference ID *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter the 12-digit transaction number..."
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono ${
                    theme === 'dark'
                      ? 'bg-gray-900 border-gray-800 text-white placeholder-gray-500'
                      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>

              <div>
                <ImageUpload
                  value={screenshotBase64 || ''}
                  onChange={(url) => setScreenshotBase64(url)}
                  theme={theme}
                  label="Payment Screenshot (Optional but recommended)"
                  maxSizeMB={5}
                />
              </div>
            </div>

            {/* Error messaging */}
            {error && (
              <div className={`p-3.5 rounded-xl text-xs flex items-start gap-2 border ${
                theme === 'dark' ? 'bg-red-500/10 border-red-500/20 text-red-400' : 'bg-red-50 border-red-100 text-red-700'
              }`}>
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 py-3 rounded-xl font-medium text-sm border transition-all ${
                  theme === 'dark'
                    ? 'border-gray-800 hover:bg-gray-900 text-gray-400'
                    : 'border-gray-200 hover:bg-gray-50 text-gray-600'
                }`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-3 rounded-xl font-medium text-sm bg-blue-600 hover:bg-blue-500 text-white transition-all shadow-lg shadow-blue-600/10 disabled:opacity-50 flex items-center justify-center gap-1.5 active:scale-[0.98]"
              >
                {submitting ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Submit Payment
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Success State */
          <div className="p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mx-auto animate-bounce">
              <Check className="w-8 h-8" />
            </div>

            <div className="space-y-2">
              <h4 className={`text-xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Payment Submitted Successfully!
              </h4>
              <p className="text-xs text-blue-500 font-mono font-bold tracking-wider">
                TRANSACTION REFI ID: {transactionId}
              </p>
              <p className={`text-xs leading-relaxed max-w-sm mx-auto ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                Thank you, <strong className={theme === 'dark' ? 'text-white' : 'text-gray-900'}>{user.name}</strong>! Your manual UPI payment is now in **Pending Verification** state.
              </p>
            </div>

            <div className={`p-4 rounded-xl text-xs text-left leading-relaxed ${
              theme === 'dark' ? 'bg-gray-900 border border-gray-800 text-gray-300' : 'bg-gray-50 border border-gray-100 text-gray-600'
            }`}>
              Our compliance administrators manually reconcile transaction IDs against bank settlements. Approval typically finishes in **1 to 2 hours**. You will receive an immediate notification here and lifetime download access will be unlocked.
            </div>

            <div className="pt-2">
              <button
                onClick={() => {
                  onOrderSuccess();
                  onClose();
                }}
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all shadow-md shadow-blue-600/10 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Go to Student Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
