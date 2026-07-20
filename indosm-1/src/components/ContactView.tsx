import React, { useState } from 'react';
import { Mail, Send, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface ContactViewProps {
  theme: 'dark' | 'light';
  settings: WebsiteSettings | null;
}

export default function ContactView({ theme, settings }: ContactViewProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setSubmitting(true);
    // Simulate API contact submission
    setTimeout(() => {
      setSubmitting(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setTimeout(() => setSuccess(false), 5000);
    }, 1200);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center max-w-2xl mx-auto space-y-4 mb-16">
        <h1 className={`font-display font-bold text-3xl sm:text-5xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
          Contact Our Student Support Team
        </h1>
        <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
          Need help with UPI transaction matching, download links, or have questions about a course curriculum? Reach out to us anytime!
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
        {/* Contact Info Sidebar */}
        <div className="lg:col-span-2 space-y-8">
          <div className="space-y-3">
            <h3 className={`text-lg font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Direct Contact Details
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              We generally respond to student queries, invoice matching requests, and custom code bugs within 2 to 4 hours on business days.
            </p>
          </div>

          <div className="space-y-4">
            <div className={`p-4 rounded-xl border flex items-center gap-4 ${
              theme === 'dark' ? 'bg-[#111625]/30 border-gray-800' : 'bg-gray-50 border-gray-200'
            }`}>
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-mono tracking-wider text-gray-500 uppercase font-semibold">Support Email</p>
                <a
                  href={`mailto:${settings?.contactEmail || 'indosm.com@gmail.com'}`}
                  className={`text-sm font-semibold hover:underline ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}
                >
                  {settings?.contactEmail || 'indosm.com@gmail.com'}
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className={`lg:col-span-3 p-6 sm:p-8 rounded-2xl border ${
          theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-white border-gray-100 shadow-sm'
        }`}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Your name..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    theme === 'dark'
                      ? 'bg-gray-950 border-gray-800 text-white'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  placeholder="student@domain.com..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                    theme === 'dark'
                      ? 'bg-gray-950 border-gray-800 text-white'
                      : 'bg-white border-gray-200 text-gray-900'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Subject (Optional)
              </label>
              <input
                type="text"
                placeholder="UPI payment error, video lag, custom code bugs..."
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-950 border-gray-800 text-white'
                    : 'bg-white border-gray-200 text-gray-900'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Detailed Message *
              </label>
              <textarea
                required
                rows={5}
                placeholder="Briefly detail what you need assistance with..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                  theme === 'dark'
                    ? 'bg-gray-950 border-gray-800 text-white'
                    : 'bg-white border-gray-200 text-gray-900'
                }`}
              />
            </div>

            {success && (
              <div className={`p-4 rounded-xl text-xs flex items-center gap-2 border ${
                theme === 'dark' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-blue-50 border-blue-100 text-blue-700'
              }`}>
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                <span>Excellent! Your message was submitted. We will get back to you shortly.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting || !name || !email || !message}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/10 transition-all flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98]"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Support Message
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
