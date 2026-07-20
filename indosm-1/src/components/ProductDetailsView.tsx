import React, { useState } from 'react';
import { ArrowLeft, Star, ShieldCheck, Sparkles, BookOpen, Clock, FileText, Download, Play, MessageSquare, AlertCircle } from 'lucide-react';
import { Course, eBook, DigitalProduct, User, WebsiteSettings } from '../types';
import ReviewsSection from './ReviewsSection';

interface ProductDetailsViewProps {
  type: 'course' | 'ebook' | 'digital';
  productId: string;
  theme: 'dark' | 'light';
  courses: Course[];
  ebooks: eBook[];
  digitalProducts: DigitalProduct[];
  user: User | null;
  settings: WebsiteSettings;
  onBack: () => void;
  onNavigate: (view: string, params?: any) => void;
  onOpenOrderModal: (product: { id: string; title: string; price: number; type: 'course' | 'ebook' | 'digital' }) => void;
  purchasedProductIds: string[];
}

export default function ProductDetailsView({
  type,
  productId,
  theme,
  courses,
  ebooks,
  digitalProducts,
  user,
  settings,
  onBack,
  onNavigate,
  onOpenOrderModal,
  purchasedProductIds
}: ProductDetailsViewProps) {
  const [activeSubTab, setActiveSubTab] = useState<'info' | 'curriculum' | 'reviews'>('info');

  const course = courses.find(c => c.id === productId);
  const ebook = ebooks.find(e => e.id === productId);
  const digital = digitalProducts.find(d => d.id === productId);

  const isPurchased = purchasedProductIds.includes(productId);

  const handleBuyClick = () => {
    if (!user) {
      alert('Please log in or sign up to buy resources.');
      return;
    }
    const target = type === 'course' ? course : type === 'ebook' ? ebook : digital;
    if (target) {
      onOpenOrderModal({
        id: target.id,
        title: target.title,
        price: target.price,
        type
      });
    }
  };

  if (type === 'course' && !course) {
    return <div className="p-8 text-center text-xs">Course not found.</div>;
  }
  if (type === 'ebook' && !ebook) {
    return <div className="p-8 text-center text-xs">eBook not found.</div>;
  }
  if (type === 'digital' && !digital) {
    return <div className="p-8 text-center text-xs">Digital resource not found.</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <button
        onClick={onBack}
        className={`flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider transition-all outline-none ${
          theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </button>

      {/* Course Detail Page */}
      {type === 'course' && course && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-semibold rounded bg-blue-600 text-white shadow-md">
                Recorded Video Course • {course.category}
              </span>
              <h1 className={`font-display font-bold text-2xl sm:text-4xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {course.title}
              </h1>
              <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {course.description}
              </p>

              {/* Course Meta Info */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-gray-800/10 dark:border-gray-800 text-xs">
                <div>
                  <p className="text-gray-500 font-mono text-[10px] uppercase">Instructor</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{course.instructor}</p>
                </div>
                <div>
                  <p className="text-gray-500 font-mono text-[10px] uppercase">Duration</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{course.duration}</p>
                </div>
                <div>
                  <p className="text-gray-500 font-mono text-[10px] uppercase">Rating</p>
                  <div className="flex items-center gap-1 text-amber-500 font-bold">
                    <Star className="w-4 h-4 fill-amber-500" />
                    <span>{course.rating.toFixed(1)} / 5.0</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-tabs switcher */}
            <div className="flex border-b border-gray-800/15 dark:border-gray-800 pb-2 gap-4">
              {[
                { id: 'info', label: 'Requirements' },
                { id: 'curriculum', label: `Curriculum (${course.curriculum?.length || 0})` },
                { id: 'reviews', label: 'Student Reviews' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveSubTab(tab.id as any)}
                  className={`text-xs font-semibold uppercase tracking-widest pb-1 transition-all outline-none border-b-2 ${
                    activeSubTab === tab.id
                      ? 'border-blue-500 text-blue-500'
                      : 'border-transparent text-gray-500 hover:text-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Sub tab details panel */}
            <div className="py-2">
              {activeSubTab === 'info' && (
                <div className={`p-5 rounded-2xl border space-y-4 ${
                  theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-gray-50 border-gray-100 shadow-sm'
                }`}>
                  <h4 className={`text-sm font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    What You Need Before Starting
                  </h4>
                  <ul className="space-y-2.5 text-xs text-gray-500 list-disc list-inside">
                    <li>Basic knowledge of software setups or terminal commands</li>
                    <li>Any modern laptop (Windows/Mac/Linux) to compile project source files</li>
                    <li>Willingness to spend 2-3 hours per week reading schematics and testing modules</li>
                    <li>No prior complex mathematics or circuitry required</li>
                  </ul>
                </div>
              )}

              {activeSubTab === 'curriculum' && (
                <div className="space-y-2">
                  {course.curriculum?.map((item, idx) => (
                    <div
                      key={item.id}
                      className={`p-3.5 rounded-xl border flex items-center justify-between text-xs transition-all ${
                        theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-white border-gray-100'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-6 h-6 rounded-lg bg-blue-600/15 text-blue-500 font-bold font-mono text-[11px] flex items-center justify-center">
                          {idx + 1}
                        </div>
                        <span className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                          {item.title}
                        </span>
                      </div>
                      <span className="text-gray-500 font-mono">{item.duration}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeSubTab === 'reviews' && (
                <ReviewsSection
                  productId={course.id}
                  theme={theme}
                  user={user}
                  hasPurchased={isPurchased}
                />
              )}
            </div>
          </div>

          {/* Right Buy Checkout Card */}
          <div className="lg:col-span-1">
            <div className={`p-6 rounded-2xl border space-y-6 sticky top-24 ${
              theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-lg'
            }`}>
              <div className="aspect-video bg-gray-900 rounded-xl overflow-hidden relative">
                <img
                  src={course.image}
                  alt={course.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    ₹{course.price}
                  </span>
                  {course.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">₹{course.originalPrice}</span>
                  )}
                  <span className="text-xs text-blue-500 font-semibold uppercase tracking-wider ml-auto">
                    Save {Math.round(((course.originalPrice! - course.price) / course.originalPrice!) * 100)}%
                  </span>
                </div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  LIFETIME ACADEMIC ACCESS LICENSE
                </p>
              </div>

              {isPurchased ? (
                <div className="space-y-2">
                  <div className={`p-3 rounded-xl text-center text-xs font-semibold ${
                    theme === 'dark' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    Payment verified & Access unlocked!
                  </div>
                  <button
                    onClick={() => onNavigate('course-player', { id: course.id })}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all"
                  >
                    Open Recorded Curriculum player
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleBuyClick}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all"
                >
                  Buy Course (Manual UPI)
                </button>
              )}

              <div className="space-y-3 pt-2 text-[11px] text-gray-500 border-t border-gray-800/10 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  <span>Full recorded video stream</span>
                </div>
                <div className="flex items-center gap-2">
                  <Download className="w-4 h-4 text-blue-500" />
                  <span>Downloadable code snippets & reference files</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-blue-500" />
                  <span>Verified course completion license badge</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* eBook Detail Page */}
      {type === 'ebook' && ebook && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cover & metadata column */}
          <div className="lg:col-span-1">
            <div className={`p-5 rounded-2xl border space-y-6 sticky top-24 ${
              theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-lg'
            }`}>
              <div className="aspect-[3/4] bg-gray-900 rounded-xl overflow-hidden relative">
                <img
                  src={ebook.cover}
                  alt={ebook.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    ₹{ebook.price}
                  </span>
                  {ebook.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">₹{ebook.originalPrice}</span>
                  )}
                </div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  PDF eBook Single-User License
                </p>
              </div>

              {isPurchased ? (
                <div className="space-y-2">
                  <div className={`p-3 rounded-xl text-center text-xs font-semibold ${
                    theme === 'dark' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    Access verified! File is ready in dashboard.
                  </div>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all"
                  >
                    Go to My Files Panel
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleBuyClick}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all"
                >
                  Buy eBook PDF (Manual UPI)
                </button>
              )}
            </div>
          </div>

          {/* Details & description column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-semibold rounded bg-blue-600 text-white shadow-md">
                eBook Book • {ebook.category}
              </span>
              <h1 className={`font-display font-bold text-2xl sm:text-4xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {ebook.title}
              </h1>
              <p className="text-xs text-blue-500 font-semibold">By {ebook.author}</p>
              <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {ebook.description}
              </p>

              <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-800/10 dark:border-gray-800 text-xs">
                <div>
                  <p className="text-gray-500 font-mono text-[10px] uppercase">Page Count</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{ebook.pages} Pages</p>
                </div>
                <div>
                  <p className="text-gray-500 font-mono text-[10px] uppercase">Format</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>High-Definition PDF</p>
                </div>
              </div>
            </div>

            {/* Reviews list */}
            <div className="border-t border-gray-800/10 dark:border-gray-800 pt-6">
              <ReviewsSection
                productId={ebook.id}
                theme={theme}
                user={user}
                hasPurchased={isPurchased}
              />
            </div>
          </div>
        </div>
      )}

      {/* Digital Product Detail Page */}
      {type === 'digital' && digital && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* cover details */}
          <div className="lg:col-span-1">
            <div className={`p-5 rounded-2xl border space-y-6 sticky top-24 ${
              theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-lg'
            }`}>
              <div className="aspect-video bg-gray-900 rounded-xl overflow-hidden relative">
                <img
                  src={digital.cover}
                  alt={digital.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-baseline gap-2">
                  <span className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    ₹{digital.price}
                  </span>
                  {digital.originalPrice && (
                    <span className="text-sm text-gray-500 line-through">₹{digital.originalPrice}</span>
                  )}
                </div>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">
                  Instant Archive Download License
                </p>
              </div>

              {isPurchased ? (
                <div className="space-y-2">
                  <div className={`p-3 rounded-xl text-center text-xs font-semibold ${
                    theme === 'dark' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-700'
                  }`}>
                    Access verified! File is ready in dashboard.
                  </div>
                  <button
                    onClick={() => onNavigate('dashboard')}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl transition-all"
                  >
                    Go to Dashboard Files
                  </button>
                </div>
              ) : (
                <button
                  onClick={handleBuyClick}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs rounded-xl shadow-lg shadow-blue-600/10 active:scale-[0.98] transition-all"
                >
                  Buy Code Package (Manual UPI)
                </button>
              )}
            </div>
          </div>

          {/* product details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
              <span className="px-2.5 py-1 text-[10px] font-mono tracking-wider uppercase font-semibold rounded bg-blue-600 text-white shadow-md">
                Digital Repository • {digital.category}
              </span>
              <h1 className={`font-display font-bold text-2xl sm:text-4xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {digital.title}
              </h1>
              <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                {digital.description}
              </p>

              <div className="grid grid-cols-3 gap-4 py-4 border-y border-gray-800/10 dark:border-gray-800 text-xs font-mono">
                <div>
                  <p className="text-gray-500 text-[10px] uppercase">File Type</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{digital.fileType}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] uppercase">Archive Size</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{digital.fileSize}</p>
                </div>
                <div>
                  <p className="text-gray-500 text-[10px] uppercase">Build Version</p>
                  <p className={`font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>{digital.version}</p>
                </div>
              </div>
            </div>

            {/* reviews section */}
            <div className="border-t border-gray-800/10 dark:border-gray-800 pt-6">
              <ReviewsSection
                productId={digital.id}
                theme={theme}
                user={user}
                hasPurchased={isPurchased}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
