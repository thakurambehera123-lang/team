import React, { useState, useEffect } from 'react';
import { ArrowRight, Star, ShieldCheck, Sparkles, Award, Users, BookOpen, Clock, Heart, MessageSquare, Camera, Check, X } from 'lucide-react';
import { Course, eBook, DigitalProduct, WebsiteSettings, Review } from '../types';
import { api } from '../services/api';
import CourseCard from './CourseCard';
import BookCard from './BookCard';
import ProductCard from './ProductCard';

interface HomeViewProps {
  theme: 'dark' | 'light';
  settings: WebsiteSettings | null;
  courses: Course[];
  ebooks: eBook[];
  digitalProducts: DigitalProduct[];
  onNavigate: (view: string, params?: any) => void;
}

export default function HomeView({
  theme,
  settings,
  courses,
  ebooks,
  digitalProducts,
  onNavigate
}: HomeViewProps) {
  const [statsData, setStatsData] = useState<{
    enrolledStudents: number;
    recordedCourses: number;
    ebooks: number;
    digitalProducts: number;
    averageRating: number;
  } | null>(null);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [activeReviewTab, setActiveReviewTab] = useState<'featured' | 'latest' | 'highest'>('featured');
  const [activeImagePreview, setActiveImagePreview] = useState<string | null>(null);

  // Take top 3 of each for featured listings
  const featuredCourses = courses.slice(0, 3);
  const featuredEbooks = ebooks.slice(0, 3);
  const featuredDigital = digitalProducts.slice(0, 3);

  // Fetch real-time statistics and approved reviews
  useEffect(() => {
    const fetchStatsAndReviews = async () => {
      try {
        const [stats, list] = await Promise.all([
          api.getStats(),
          api.getAllReviews()
        ]);
        
        setStatsData(stats);
        
        // Only show approved reviews on homepage
        const approved = (list || []).filter((r: Review) => r.isApproved);
        setReviews(approved);
      } catch (err) {
        console.error("Failed to load statistics/reviews on homepage:", err);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchStatsAndReviews();
  }, [courses, ebooks, digitalProducts]);

  // Statistics Display Config
  const statsShow = settings?.statsShow !== false;
  const statsTitle = settings?.statsTitle || 'INDOSM Platform Impact';
  const statsDescription = settings?.statsDescription || 'Our continuous development is measured by real academic achievements.';

  const displayStats = [
    {
      label: 'Enrolled Students',
      value: statsData ? `${statsData.enrolledStudents.toLocaleString()}+` : '45,000+',
      icon: <Users className="w-5 h-5 text-blue-500" />
    },
    {
      label: 'Recorded Courses',
      value: statsData ? `${statsData.recordedCourses}` : '25+',
      icon: <BookOpen className="w-5 h-5 text-blue-500" />
    },
    {
      label: 'eBooks & Guides',
      value: statsData ? `${statsData.ebooks}` : '150+',
      icon: <Clock className="w-5 h-5 text-blue-500" />
    },
    {
      label: 'Satisfaction Score',
      value: statsData ? `${statsData.averageRating}/5` : '4.9/5',
      icon: <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
    }
  ];

  // Filters for dynamic review testimonials
  const getFilteredReviews = () => {
    let list = [...reviews];
    if (activeReviewTab === 'featured') {
      list = list.filter(r => r.isFeatured || r.isPinned);
      // Sort pinned to top
      list.sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0));
    } else if (activeReviewTab === 'latest') {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (activeReviewTab === 'highest') {
      list.sort((a, b) => b.rating - a.rating);
    }
    return list.slice(0, 6); // Limit to top 6
  };

  const filteredReviews = getFilteredReviews();

  const categories = [
    { name: 'AI & Automation', count: '12 Products', desc: 'ChatGPT prompt codes, Claude artifact design & Gemini API integration' },
    { name: 'Electronics & Robotics', count: '8 Products', desc: 'Arduino circuits, motor controls, sensors, and hardware rover blueprint notes' },
    { name: 'Programming & Web Dev', count: '15 Products', desc: 'Master production Python codes, structural React systems & Next.js starter templates' },
    { name: 'Career & Placement Guides', count: '10 Products', desc: 'Solved numeric sheets, sample interviews, and core placement blueprints' }
  ];

  const faqs = [
    { q: 'Is there a lifetime subscription?', a: 'Yes! All recorded courses, eBooks, and digital resource templates purchased on INDOSM provide full lifetime access with absolutely zero monthly subscriptions.' },
    { q: 'How does manual UPI payment work?', a: 'Click the "Buy" button on any product. A secure popup will display our official UPI QR codes. Scan and pay from any app (GPay, PhonePe, Paytm, etc.). Submit your transaction ID. An administrator will verify it within 1 hour, and your download/learning access is granted.' },
    { q: 'Can I view lessons on mobile devices?', a: 'Yes, our platform is fully responsive. You can watch high-definition video lessons and read eBooks on desktop, tablet, and mobile with equal fidelity.' },
    { q: 'What if my payment fails or is rejected?', a: 'If you submitted a wrong transaction ID, your order will be marked Rejected. You can simply copy the correct transaction ID from your UPI app statement and submit a new request, or contact support directly.' }
  ];

  // Helper to draw letter avatar
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  };

  const renderHeroHeading = () => {
    if (settings?.heroHeading) {
      return <span dangerouslySetInnerHTML={{ __html: settings.heroHeading.replace(/\n/g, '<br />') }} />;
    }
    return (
      <>
        Learn Smarter. <br className="sm:hidden" />
        Build Faster. <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-blue-300">
          Grow Together.
        </span>
      </>
    );
  };

  return (
    <div className="space-y-16 sm:space-y-24 pb-12">
      
      {/* Hero Section */}
      <section 
        className="relative overflow-hidden pt-12 pb-16 sm:pb-24"
        style={settings?.heroBgImageUrl ? {
          backgroundImage: `radial-gradient(circle at center, rgba(11, 15, 25, 0.85) 0%, rgba(11, 15, 25, 0.98) 100%), url(${settings.heroBgImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        } : {}}
      >
        {/* Subtle decorative background circles */}
        {!settings?.heroBgImageUrl && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Support two layouts: dynamic with illustration or default centered */}
          {settings?.heroIllustrationUrl ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center text-left">
              <div className="lg:col-span-7 space-y-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-600/10 text-blue-500 border border-blue-500/15 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{settings?.heroBadge || 'AFFORDABLE PREMIUM STUDENT EDUCATION'}</span>
                </div>

                <h1 className={`font-display font-bold text-4xl sm:text-5xl tracking-tight leading-tight ${
                  theme === 'dark' ? 'text-white' : 'text-gray-900'
                }`}>
                  {renderHeroHeading()}
                </h1>

                <p className={`text-sm sm:text-base leading-relaxed ${
                  theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {settings?.heroDescription || 'INDOSM is a high-quality educational catalog. Get premium, highly structured recorded courses, interactive code guides, and specialized eBooks designed for school and engineering college students.'}
                </p>

                <div className="flex flex-col sm:flex-row items-center gap-4">
                  <button
                    onClick={() => {
                      if (settings?.heroPrimaryLink) {
                        onNavigate(settings.heroPrimaryLink);
                      } else {
                        onNavigate('courses');
                      }
                    }}
                    className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-semibold rounded-xl shadow-lg shadow-blue-600/15 transition-all flex items-center justify-center gap-2"
                  >
                    <span>{settings?.heroPrimaryText || 'Explore Recorded Courses'}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => {
                      if (settings?.heroSecondaryLink) {
                        onNavigate(settings.heroSecondaryLink);
                      } else {
                        onNavigate('ebooks');
                      }
                    }}
                    className={`w-full sm:w-auto px-8 py-4 rounded-xl font-semibold border transition-all flex items-center justify-center gap-2 ${
                      theme === 'dark'
                        ? 'border-gray-800 hover:bg-gray-800 text-gray-300 hover:text-white'
                        : 'border-gray-200 hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {settings?.heroSecondaryText || 'Browse Revision eBooks'}
                  </button>
                </div>
              </div>

              {/* Hero Illustration */}
              <div className="lg:col-span-5 flex justify-center">
                <div className={`relative p-3 rounded-3xl border ${
                  theme === 'dark' ? 'bg-[#111625]/60 border-gray-800/80 shadow-2xl' : 'bg-white border-gray-100 shadow-xl'
                } ${settings?.heroAnimationEnabled !== false ? 'animate-float' : ''}`}>
                  <img
                    src={settings.heroIllustrationUrl}
                    alt="Platform Graphic"
                    className="w-full max-w-[380px] sm:max-w-[420px] rounded-2xl object-cover h-[280px] sm:h-[340px]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>
          ) : (
            /* Centered default layout */
            <div className="text-center max-w-4xl mx-auto space-y-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-600/10 text-blue-500 border border-blue-500/15 mb-4 animate-pulse">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{settings?.heroBadge || 'AFFORDABLE PREMIUM STUDENT EDUCATION'}</span>
              </div>

              <h1 className={`font-display font-bold text-4xl sm:text-6xl tracking-tight leading-tight max-w-4xl mx-auto ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {renderHeroHeading()}
              </h1>

              <p className={`text-base sm:text-lg max-w-2xl mx-auto leading-relaxed ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {settings?.heroDescription || 'INDOSM is a high-quality educational catalog. Get premium, highly structured recorded courses, interactive code guides, and specialized eBooks designed for school and engineering college students.'}
              </p>

              <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
                <button
                  onClick={() => onNavigate('courses')}
                  className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-500 active:scale-[0.98] text-white font-semibold rounded-xl shadow-lg shadow-blue-600/15 transition-all flex items-center justify-center gap-2"
                >
                  <span>{settings?.heroPrimaryText || 'Explore Recorded Courses'}</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  onClick={() => onNavigate('ebooks')}
                  className={`w-full sm:w-auto px-8 py-4 rounded-xl font-semibold border transition-all flex items-center justify-center gap-2 ${
                    theme === 'dark'
                      ? 'border-gray-800 hover:bg-gray-800 text-gray-300 hover:text-white'
                      : 'border-gray-200 hover:bg-gray-50 text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {settings?.heroSecondaryText || 'Browse Revision eBooks'}
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Stats Counter */}
      {statsShow && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center max-w-xl mx-auto">
            <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {statsTitle}
            </h3>
            <p className="text-xs text-gray-500 mt-1">{statsDescription}</p>
          </div>
          <div className={`grid grid-cols-2 lg:grid-cols-4 gap-6 p-8 rounded-3xl border ${
            theme === 'dark' ? 'bg-[#111625] border-gray-800' : 'bg-white border-gray-100 shadow-md'
          }`}>
            {displayStats.map((st, idx) => (
              <div key={idx} className="text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center mx-auto border border-blue-500/20">
                  {st.icon}
                </div>
                <div>
                  <p className={`text-2xl sm:text-3xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    {st.value}
                  </p>
                  <p className="text-xs text-gray-500 font-medium">{st.label}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            What Do You Want to Learn?
          </h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            Choose from carefully curated curriculum fields aimed strictly at practical skills.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, idx) => (
            <div
              key={idx}
              className={`p-6 rounded-2xl border transition-all hover:scale-[1.01] ${
                theme === 'dark'
                  ? 'bg-gray-900/40 border-gray-800/80 hover:border-gray-700 hover:bg-gray-900'
                  : 'bg-white border-gray-100 shadow-sm hover:shadow-md'
              }`}
            >
              <span className="text-[10px] font-mono tracking-wider font-bold text-blue-500 bg-blue-500/5 px-2 py-1 rounded">
                {cat.count}
              </span>
              <h3 className={`font-display font-bold text-base mt-4 mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {cat.name}
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">{cat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Courses */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-gray-800/15 dark:border-gray-800 pb-5">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Featured Video Courses
            </h2>
            <p className="text-sm text-gray-500 mt-1">Pre-recorded lessons with step-by-step schematics and full project codes.</p>
          </div>
          <button
            onClick={() => onNavigate('courses')}
            className="text-sm font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-all group"
          >
            <span>View All Courses</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredCourses.map((c) => (
            <CourseCard key={c.id} course={c} theme={theme} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Featured eBooks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-gray-800/15 dark:border-gray-800 pb-5">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Revision eBooks
            </h2>
            <p className="text-sm text-gray-500 mt-1">Expert revision papers, interview Q&A booklets, and circuit diagrams.</p>
          </div>
          <button
            onClick={() => onNavigate('ebooks')}
            className="text-sm font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-all group"
          >
            <span>Browse eBooks</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredEbooks.map((b) => (
            <BookCard key={b.id} ebook={b} theme={theme} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Featured Digital Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-gray-800/15 dark:border-gray-800 pb-5">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Developer Templates & Source Code
            </h2>
            <p className="text-sm text-gray-500 mt-1">Instant download prompt pack JSONs, study guides, and zip project files.</p>
          </div>
          <button
            onClick={() => onNavigate('digital-products')}
            className="text-sm font-semibold text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-all group"
          >
            <span>Explore Digital Catalog</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredDigital.map((p) => (
            <ProductCard key={p.id} product={p} theme={theme} onNavigate={onNavigate} />
          ))}
        </div>
      </section>

      {/* Why Choose INDOSM */}
      <section className={`py-16 sm:py-24 border-y ${
        theme === 'dark' ? 'bg-[#111625]/30 border-gray-800' : 'bg-gray-50/50 border-gray-100'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Why Thousands of Students Trust INDOSM
            </h2>
            <p className="text-sm text-gray-500">Premium structured materials without commercial price tags.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-3 p-6 rounded-2xl bg-transparent text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mx-auto mb-4">
                <Award className="w-6 h-6" />
              </div>
              <h3 className={`font-display font-bold text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Premium Quality, Low Price
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                No expensive recurring monthly pricing. Pay only once for the recorded course or book you actually need, and get lifetime student access.
              </p>
            </div>

            <div className="space-y-3 p-6 rounded-2xl bg-transparent text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className={`font-display font-bold text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                100% Practical Focus
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                No long theoretical fluff. Each material is crafted to help you write code, design circuit layouts, and build functional prototypes immediately.
              </p>
            </div>

            <div className="space-y-3 p-6 rounded-2xl bg-transparent text-center">
              <div className="w-12 h-12 rounded-2xl bg-blue-600/10 border border-blue-500/20 text-blue-500 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className={`font-display font-bold text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Verified Manual Settlements
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                Support multiple secure UPI paths. Fast processing within 1-2 hours guarantees direct, lifetime unlock rights and invoice records.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Testimonials / Student Reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-gray-800/15 dark:border-gray-800 pb-5">
          <div>
            <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Loved by Academic and Self Learners
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Read verified student feedback from our actual database. Currently averaging {' '}
              <span className="font-bold text-blue-500">{statsData ? statsData.averageRating : '4.9'}/5 stars</span>.
            </p>
          </div>

          {/* Testimonial filter tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-gray-950/40 border border-gray-800/60 self-start sm:self-auto select-none">
            {(['featured', 'latest', 'highest'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveReviewTab(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                  activeReviewTab === tab
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-gray-500 hover:text-gray-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {reviewsLoading ? (
          <div className="py-12 text-center">
            <span className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin inline-block" />
          </div>
        ) : filteredReviews.length === 0 ? (
          <div className={`p-10 rounded-2xl border text-center ${
            theme === 'dark' ? 'bg-[#111625]/20 border-gray-800' : 'bg-gray-50 border-gray-100'
          }`}>
            <MessageSquare className="w-10 h-10 mx-auto text-gray-600 mb-2 stroke-[1.2]" />
            <p className="text-xs text-gray-500">No approved reviews matching selection in the system.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {filteredReviews.map((r) => (
              <div
                key={r.id}
                className={`p-6 rounded-2xl border flex flex-col justify-between space-y-6 transition-all duration-300 hover:translate-y-[-2px] ${
                  theme === 'dark' 
                    ? r.isPinned 
                      ? 'bg-blue-600/[0.03] border-blue-500/20 shadow-blue-500/5 shadow-md' 
                      : 'bg-gray-900/40 border-gray-800' 
                    : 'bg-white border-gray-100 shadow-sm'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            s <= r.rating ? 'text-amber-500 fill-amber-500' : 'text-gray-700'
                          }`}
                        />
                      ))}
                    </div>
                    {r.isPinned && (
                      <span className="text-[9px] uppercase tracking-wider font-bold text-blue-500 bg-blue-500/10 border border-blue-500/15 px-1.5 py-0.5 rounded">
                        Pinned
                      </span>
                    )}
                  </div>

                  <span className="text-[10px] font-mono tracking-wide block text-blue-500 font-semibold leading-relaxed">
                    Reviewed {r.productType === 'course' ? 'Course' : r.productType === 'ebook' ? 'eBook' : 'Digital Product'}: <span className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>{r.productTitle}</span>
                  </span>

                  {r.title && (
                    <h4 className={`text-xs font-bold leading-snug ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {r.title}
                    </h4>
                  )}

                  <p className={`text-xs leading-relaxed italic ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                    "{r.reviewText}"
                  </p>

                  {/* Attachment Thumbnails */}
                  {r.images && r.images.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap pt-1.5">
                      {r.images.map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt="Student attachment"
                          onClick={() => setActiveImagePreview(img)}
                          className="w-12 h-12 rounded-lg object-cover cursor-zoom-in border border-gray-800/10 hover:opacity-85 transition-opacity"
                          referrerPolicy="no-referrer"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-3 border-t border-gray-800/10 dark:border-gray-800/40 pt-4">
                  {/* Circle Letter Avatar */}
                  <div className="w-9 h-9 rounded-full bg-blue-600/10 text-blue-500 font-bold text-xs flex items-center justify-center border border-blue-500/15">
                    {getInitials(r.userName)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h4 className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                        {r.userName}
                      </h4>
                      <span className="inline-flex items-center text-[8px] bg-blue-500/10 text-blue-500 border border-blue-500/10 px-1 py-0.2 rounded-full">
                        Verified
                      </span>
                    </div>
                    <p className="text-[9px] text-gray-500">{new Date(r.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Lightbox for review image attachments */}
      {activeImagePreview && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
          <button
            onClick={() => setActiveImagePreview(null)}
            className="absolute top-4 right-4 p-2 bg-gray-900/60 text-white hover:bg-gray-800 rounded-full transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={activeImagePreview}
            alt="Student attachment preview"
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
            referrerPolicy="no-referrer"
          />
        </div>
      )}

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-2">
          <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-gray-500">Everything you need to know about purchasing and learning.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((f, idx) => (
            <div
              key={idx}
              className={`p-5 rounded-2xl border ${
                theme === 'dark' ? 'bg-[#111625]/20 border-gray-800' : 'bg-white border-gray-100 shadow-sm'
              }`}
            >
              <h4 className={`text-sm font-bold mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                {f.q}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Block */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className={`p-8 sm:p-12 rounded-3xl border text-center relative overflow-hidden ${
          theme === 'dark'
            ? 'bg-gradient-to-b from-[#131a31] to-[#0f1424] border-gray-800 shadow-2xl'
            : 'bg-gradient-to-b from-blue-50 to-white border-blue-100 shadow-md'
        }`}>
          <div className="absolute inset-0 bg-blue-600/[0.02] blur-xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className={`text-2xl sm:text-4xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              Ready to Upgrade Your Engineering & Software Skills?
            </h2>
            <p className={`text-xs sm:text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Create your student account today. Instantly access standard recorded guides, schematic designs, prompt files, and templates to excel in your academic classes and coding interviews.
            </p>
            <div className="pt-2">
              <button
                onClick={() => onNavigate('signup')}
                className="px-8 py-3.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold rounded-xl text-sm transition-all shadow-md shadow-blue-600/10 active:scale-[0.98] inline-flex items-center gap-1.5"
              >
                Get Started Now <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
