import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomeView from './components/HomeView';
import AboutView from './components/AboutView';
import ContactView from './components/ContactView';
import PoliciesView from './components/PoliciesView';
import CourseCard from './components/CourseCard';
import BookCard from './components/BookCard';
import ProductCard from './components/ProductCard';
import ProductDetailsView from './components/ProductDetailsView';
import CoursePlayerView from './components/CoursePlayerView';
import DashboardView from './components/DashboardView';
import AdminPanel from './components/AdminPanel';
import AuthView from './components/AuthView';
import GlobalSearch from './components/GlobalSearch';
import OrderModal from './components/OrderModal';
import ConfirmationModal from './components/ConfirmationModal';
import { api } from './services/api';
import { WebsiteLogo, useWebsiteSettings } from './hooks/useWebsiteSettings';
import { Course, eBook, DigitalProduct, User, WebsiteSettings } from './types';
import { BookOpen, FileText, Download, Sparkles, Star, Search, ShieldAlert, ArrowRight, ShieldCheck, RefreshCw } from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [currentView, setCurrentView] = useState<string>('home');
  const [viewParams, setViewParams] = useState<any>({});
  const [user, setUser] = useState<User | null>(null);
  const [settings, setSettings] = useState<WebsiteSettings | null>(null);
  const liveSettings = useWebsiteSettings();

  useEffect(() => {
    if (liveSettings) {
      setSettings(liveSettings);
    }
  }, [liveSettings]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [ebooks, setEbooks] = useState<eBook[]>([]);
  const [digitalProducts, setDigitalProducts] = useState<DigitalProduct[]>([]);
  const [purchasedProductIds, setPurchasedProductIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Order Modals
  const [searchOpen, setSearchOpen] = useState(false);
  const [checkoutProduct, setCheckoutProduct] = useState<{
    id: string;
    title: string;
    price: number;
    type: 'course' | 'ebook' | 'digital';
  } | null>(null);

  // Tab category filter states for listings
  const [courseCategoryFilter, setCourseCategoryFilter] = useState('All');
  const [ebookCategoryFilter, setEbookCategoryFilter] = useState('All');
  const [digitalCategoryFilter, setDigitalCategoryFilter] = useState('All');

  // Load state on startup
  const bootstrapApp = async () => {
    try {
      setLoading(true);
      // Fetch initial website configuration, courses, ebooks, digital products
      const [webSettings, courseList, ebookList, digitalList] = await Promise.all([
        api.getSettings(),
        api.getCourses(),
        api.geteBooks(),
        api.getDigitalProducts()
      ]);

      setSettings(webSettings);
      setCourses(courseList);
      setEbooks(ebookList);
      setDigitalProducts(digitalList);

      // Check local storage for authenticated token
      const sessionUser = api.getCurrentUser();
      if (sessionUser) {
        setUser(sessionUser);
        // Load approved purchased products for this user
        const orders = await api.getMyOrders();
        const approvedIds = orders.filter(o => o.status === 'Approved').map(o => o.productId);
        setPurchasedProductIds(approvedIds);
      }
    } catch (e) {
      console.error('Error bootstrapping application parameters:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    bootstrapApp();
    // Default system theme is dark
    document.body.className = 'dark';
  }, []);

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    document.body.className = nextTheme;
  };

  const handleNavigate = (view: string, params: any = {}) => {
    setCurrentView(view);
    setViewParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = async (authenticatedUser: User) => {
    setUser(authenticatedUser);
    // Fetch user-specific purchases
    try {
      const orders = await api.getMyOrders();
      const approvedIds = orders.filter(o => o.status === 'Approved').map(o => o.productId);
      setPurchasedProductIds(approvedIds);
    } catch (e) {
      console.error(e);
    }

    if (authenticatedUser.role === 'Admin') {
      handleNavigate('admin');
    } else {
      handleNavigate('dashboard');
    }
  };

  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);

  const handleLogout = () => {
    setLogoutDialogOpen(true);
  };

  const handleConfirmLogout = () => {
    api.logout();
    setUser(null);
    setPurchasedProductIds([]);
    handleNavigate('home');
    setLogoutDialogOpen(false);
  };

  const handleOrderSuccess = async () => {
    // Reload purchased products from backend orders list
    try {
      const orders = await api.getMyOrders();
      const approvedIds = orders.filter(o => o.status === 'Approved').map(o => o.productId);
      setPurchasedProductIds(approvedIds);
    } catch (e) {
      console.error(e);
    }
    handleNavigate('dashboard');
  };

  const getFilteredCourses = () => {
    if (courseCategoryFilter === 'All') return courses;
    return courses.filter(c => c.category === courseCategoryFilter);
  };

  const getFilteredEbooks = () => {
    if (ebookCategoryFilter === 'All') return ebooks;
    return ebooks.filter(e => e.category === ebookCategoryFilter);
  };

  const getFilteredDigital = () => {
    if (digitalCategoryFilter === 'All') return digitalProducts;
    return digitalProducts.filter(d => d.category === digitalCategoryFilter);
  };

  // Get distinct categories
  const courseCategories = ['All', ...new Set(courses.map(c => c.category))];
  const ebookCategories = ['All', ...new Set(ebooks.map(e => e.category))];
  const digitalCategories = ['All', ...new Set(digitalProducts.map(d => d.category))];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f19] flex flex-col items-center justify-center space-y-4">
        <div className="animate-bounce">
          <WebsiteLogo size="lg" />
        </div>
        <div className="text-center space-y-1">
          <p className="text-xs font-semibold text-gray-200">Compiling Educational Catalog...</p>
          <p className="text-[10px] text-gray-500 font-mono">Loading Courses, eBooks and Digital Products</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex flex-col justify-between ${theme === 'dark' ? 'bg-[#0b0f19] text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      
      {/* Top Announcement Bar */}
      {(!settings || settings.announcementEnabled !== false) && (
        <div
          style={{
            backgroundColor: settings?.announcementBg || '#2563eb',
            color: settings?.announcementTextColor || '#ffffff',
            height: settings?.announcementHeight ? `${settings.announcementHeight}px` : 'auto',
            fontSize: settings?.announcementFontSize ? `${settings.announcementFontSize}px` : '11px',
            fontWeight: settings?.announcementBold !== false ? 'bold' : 'normal',
          }}
          className={`${
            settings?.announcementPosition === 'fixed' ? 'sticky top-0 z-40' : ''
          } py-2 px-4 text-center tracking-wide flex items-center justify-center gap-1.5 shadow-sm overflow-hidden select-none`}
        >
          <div className="max-w-7xl mx-auto flex items-center justify-center gap-1.5 overflow-hidden w-full relative">
            <div className={settings?.announcementScrolling ? 'animate-marquee-scroller inline-flex items-center gap-1.5' : 'flex items-center justify-center gap-1.5'}>
              <Sparkles className="w-3.5 h-3.5 animate-pulse flex-shrink-0" />
              <span>
                {settings?.announcementText || 'LIMITED ACADEMIC CATALOG: All recorded courses and revision guide PDFs include full lifetime access with direct UPI checkout!'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Sticky Navbar */}
      <Navbar
        user={user}
        settings={settings}
        currentView={currentView}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Main Routing Stage */}
      <main className="flex-1 pb-16">
        {currentView === 'home' && (
          <HomeView
            theme={theme}
            settings={settings}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'courses' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <div className="border-b border-gray-800/10 dark:border-gray-800 pb-5">
              <h1 className={`font-display font-bold text-3xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Recorded Video Courses
              </h1>
              <p className="text-xs text-gray-500 mt-1">Pre-recorded lessons with step-by-step schematics and full project codes.</p>
            </div>

            {/* Category selection */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {courseCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setCourseCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap outline-none ${
                    courseCategoryFilter === cat
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/40'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {getFilteredCourses().length === 0 ? (
              <p className="text-xs text-gray-500 py-12 text-center">No recorded courses available in this category.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {getFilteredCourses().map(c => (
                  <CourseCard key={c.id} course={c} theme={theme} onNavigate={handleNavigate} />
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'ebooks' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <div className="border-b border-gray-800/10 dark:border-gray-800 pb-5">
              <h1 className={`font-display font-bold text-3xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Student Revision eBooks & solved booklets
              </h1>
              <p className="text-xs text-gray-500 mt-1">Structured PDF booklets covering formulas, circuit diagrams, and interviews.</p>
            </div>

            {/* Category selection */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {ebookCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setEbookCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap outline-none ${
                    ebookCategoryFilter === cat
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/40'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {getFilteredEbooks().length === 0 ? (
              <p className="text-xs text-gray-500 py-12 text-center">No revision eBooks available in this category.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {getFilteredEbooks().map(e => (
                  <BookCard key={e.id} ebook={e} theme={theme} onNavigate={handleNavigate} />
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'digital-products' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
            <div className="border-b border-gray-800/10 dark:border-gray-800 pb-5">
              <h1 className={`font-display font-bold text-3xl ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                Developer Templates & source code repositories
              </h1>
              <p className="text-xs text-gray-500 mt-1">Instant download prompt packs, study guides, and full software zips.</p>
            </div>

            {/* Category selection */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {digitalCategories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setDigitalCategoryFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all whitespace-nowrap outline-none ${
                    digitalCategoryFilter === cat
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                      : theme === 'dark'
                      ? 'text-gray-400 hover:text-white hover:bg-gray-800/40'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {getFilteredDigital().length === 0 ? (
              <p className="text-xs text-gray-500 py-12 text-center">No templates available in this category.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {getFilteredDigital().map(d => (
                  <ProductCard key={d.id} product={d} theme={theme} onNavigate={handleNavigate} />
                ))}
              </div>
            )}
          </div>
        )}

        {currentView === 'about' && (
          <AboutView theme={theme} />
        )}

        {currentView === 'contact' && (
          <ContactView theme={theme} settings={settings} />
        )}

        {currentView === 'privacy-policy' && (
          <PoliciesView theme={theme} initialTab="privacy" />
        )}

        {currentView === 'terms' && (
          <PoliciesView theme={theme} initialTab="terms" />
        )}

        {currentView === 'refund-policy' && (
          <PoliciesView theme={theme} initialTab="refund" />
        )}

        {/* Product Details Router */}
        {currentView === 'course-details' && (
          <ProductDetailsView
            type="course"
            productId={viewParams.id}
            theme={theme}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            user={user}
            settings={settings!}
            onBack={() => handleNavigate('courses')}
            onNavigate={handleNavigate}
            onOpenOrderModal={setCheckoutProduct}
            purchasedProductIds={purchasedProductIds}
          />
        )}

        {currentView === 'ebook-details' && (
          <ProductDetailsView
            type="ebook"
            productId={viewParams.id}
            theme={theme}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            user={user}
            settings={settings!}
            onBack={() => handleNavigate('ebooks')}
            onNavigate={handleNavigate}
            onOpenOrderModal={setCheckoutProduct}
            purchasedProductIds={purchasedProductIds}
          />
        )}

        {currentView === 'digital-details' && (
          <ProductDetailsView
            type="digital"
            productId={viewParams.id}
            theme={theme}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            user={user}
            settings={settings!}
            onBack={() => handleNavigate('digital-products')}
            onNavigate={handleNavigate}
            onOpenOrderModal={setCheckoutProduct}
            purchasedProductIds={purchasedProductIds}
          />
        )}

        {/* Course video curriculum player */}
        {currentView === 'course-player' && (
          (() => {
            const course = courses.find(c => c.id === viewParams.id);
            if (!course) return <p className="text-center text-xs py-8">Course not found</p>;
            return (
              <CoursePlayerView
                course={course}
                theme={theme}
                onBack={() => handleNavigate('dashboard')}
              />
            );
          })()
        )}

        {/* Auth pages Router */}
        {(currentView === 'login' || currentView === 'signup' || currentView === 'forgot') && (
          <AuthView
            initialMode={currentView as any}
            theme={theme}
            onAuthSuccess={handleAuthSuccess}
            onNavigate={handleNavigate}
          />
        )}

        {/* Student Dashboard */}
        {currentView === 'dashboard' && user && (
          <DashboardView
            user={user}
            theme={theme}
            settings={settings}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            onNavigate={handleNavigate}
          />
        )}

        {/* Administrative Command center */}
        {currentView === 'admin' && user && user.role === 'Admin' && (
          <AdminPanel
            theme={theme}
            settings={settings!}
            courses={courses}
            ebooks={ebooks}
            digitalProducts={digitalProducts}
            onRefreshData={bootstrapApp}
          />
        )}
      </main>

      {/* Global Professional Footer */}
      <Footer
        settings={settings}
        theme={theme}
        onNavigate={handleNavigate}
      />

      {/* Global Interactive Search Overlay */}
      <GlobalSearch
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        theme={theme}
        courses={courses}
        ebooks={ebooks}
        digitalProducts={digitalProducts}
        onNavigate={handleNavigate}
      />

      {/* Global Order Checkout manual UPI Modal */}
      {checkoutProduct && user && (
        <OrderModal
          isOpen={!!checkoutProduct}
          onClose={() => setCheckoutProduct(null)}
          theme={theme}
          user={user}
          settings={settings!}
          product={checkoutProduct}
          onOrderSuccess={handleOrderSuccess}
        />
      )}

      {/* Logout warning confirmation dialog */}
      <ConfirmationModal
        isOpen={logoutDialogOpen}
        onClose={() => setLogoutDialogOpen(false)}
        onConfirm={handleConfirmLogout}
        title="Logout?"
        message="Are you sure you want to sign out of your account?"
        confirmText="Logout"
        cancelText="Cancel"
        theme={theme}
        isLogout={true}
      />
    </div>
  );
}
