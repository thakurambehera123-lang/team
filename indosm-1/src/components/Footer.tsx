import React, { useState } from 'react';
import { Mail, ArrowRight, Heart, Sparkles } from 'lucide-react';
import { WebsiteSettings } from '../types';
import { WebsiteLogo } from '../hooks/useWebsiteSettings';

interface FooterProps {
  settings: WebsiteSettings | null;
  theme: 'dark' | 'light';
  onNavigate: (view: string) => void;
}

export default function Footer({ settings, theme, onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const footerLinks = {
    products: [
      { label: 'Recorded Courses', view: 'courses' },
      { label: 'eBooks Catalog', view: 'ebooks' },
      { label: 'Digital Products', view: 'digital-products' }
    ],
    company: [
      { label: 'About Us', view: 'about' },
      { label: 'Contact Support', view: 'contact' },
      { label: 'Platform Status', view: 'home' }
    ],
    policies: [
      { label: 'Privacy Policy', view: 'privacy-policy' },
      { label: 'Terms & Conditions', view: 'terms' },
      { label: 'Refund Policy', view: 'refund-policy' }
    ]
  };

  return (
    <footer id="indosm_footer" className={`border-t transition-all duration-300 ${
      theme === 'dark' ? 'bg-[#0b0f19] border-gray-800 text-gray-400' : 'bg-gray-50 border-gray-100 text-gray-500'
    }`}>
      {/* Upper Newsletter Block */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className={`grid grid-cols-1 lg:grid-cols-3 gap-12 pb-12 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}>
          <div className="lg:col-span-2">
            <h3 className={`text-xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'} mb-2`}>
              Subscribe to the INDOSM Student Bulletin
            </h3>
            <p className="text-sm max-w-xl">
              Get direct alerts whenever high-quality recorded courses, revision booklets, cheat sheets, or prompt guides are launched. No spam, only premium educational resources.
            </p>
          </div>
          <div className="flex flex-col justify-center">
            {subscribed ? (
              <div className={`p-4 rounded-xl text-sm font-medium ${
                theme === 'dark' ? 'bg-blue-500/10 text-blue-400' : 'bg-blue-50 text-blue-700'
              } flex items-center gap-2 border border-blue-500/20`}>
                <Sparkles className="w-5 h-5 flex-shrink-0 animate-pulse" />
                <span>Excellent! You have successfully subscribed.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  required
                  placeholder="Your educational email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`flex-1 px-4 py-3 text-sm rounded-xl outline-none border focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all ${
                    theme === 'dark'
                      ? 'bg-gray-900 border-gray-800 text-white placeholder-gray-500'
                      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                />
                <button
                  type="submit"
                  className="px-4 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-sm transition-all flex items-center gap-1 shadow-md shadow-blue-600/10 active:scale-[0.98]"
                >
                  Join <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Links Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 py-12">
          {/* Brand Info */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2 text-left">
              <WebsiteLogo size="sm" />
              <span className={`font-display font-bold text-lg tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {settings?.name || 'INDOSM'}
              </span>
            </div>
            <p className="text-sm max-w-sm leading-relaxed">
              {settings?.footerText || 'INDOSM is a high-quality educational catalog. Learn skills that matter, build hands-on physical and digital systems, and boost your university or professional performance.'}
            </p>
            <div className="space-y-2.5 pt-2">
              <a
                href={`mailto:${settings?.contactEmail || 'indosm.com@gmail.com'}`}
                className={`flex items-center gap-2 text-xs hover:underline ${theme === 'dark' ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}
              >
                <Mail className="w-4 h-4 text-blue-500" />
                {settings?.contactEmail || 'indosm.com@gmail.com'}
              </a>
            </div>
          </div>

          {/* Links Column 1 */}
          <div>
            <h4 className={`text-xs font-mono font-bold tracking-wider uppercase mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
              Educational Products
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.products.map((link) => (
                <li key={link.view}>
                  <button
                    onClick={() => onNavigate(link.view)}
                    className="text-sm hover:underline text-left focus:outline-none hover:text-blue-500 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Column 2 */}
          <div>
            <h4 className={`text-xs font-mono font-bold tracking-wider uppercase mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
              Company
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.company.map((link) => (
                <li key={link.view}>
                  <button
                    onClick={() => onNavigate(link.view)}
                    className="text-sm hover:underline text-left focus:outline-none hover:text-blue-500 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Links Column 3 */}
          <div>
            <h4 className={`text-xs font-mono font-bold tracking-wider uppercase mb-4 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-900'}`}>
              Student Policies
            </h4>
            <ul className="space-y-2.5">
              {footerLinks.policies.map((link) => (
                <li key={link.view}>
                  <button
                    onClick={() => onNavigate(link.view)}
                    className="text-sm hover:underline text-left focus:outline-none hover:text-blue-500 transition-colors"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom copyright */}
        <div className={`pt-8 border-t flex flex-col md:flex-row items-center justify-between text-xs gap-4 ${
          theme === 'dark' ? 'border-gray-800' : 'border-gray-200'
        }`}>
          <p>© {new Date().getFullYear()} INDOSM. Built strictly for student skill development.</p>
          <div className="flex items-center gap-1.5 font-medium">
            <span>Learn Together</span>
            <span className="text-gray-600">•</span>
            <span>Build Together</span>
            <span className="text-gray-600">•</span>
            <span>Develop Together</span>
            <Heart className="w-3.5 h-3.5 text-blue-500 fill-blue-500 animate-pulse ml-1" />
          </div>
        </div>
      </div>
    </footer>
  );
}
