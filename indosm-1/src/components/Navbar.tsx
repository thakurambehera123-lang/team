import React, { useState, useEffect } from 'react';
import { Menu, X, Search, Sun, Moon, User, LogOut, ShieldCheck, Sparkles } from 'lucide-react';
import { User as UserType, WebsiteSettings } from '../types';
import { WebsiteLogo } from '../hooks/useWebsiteSettings';

interface NavbarProps {
  user: UserType | null;
  settings: WebsiteSettings | null;
  currentView: string;
  onNavigate: (view: string, params?: any) => void;
  onLogout: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
}

export default function Navbar({
  user,
  settings,
  currentView,
  onNavigate,
  onLogout,
  theme,
  onToggleTheme,
  onOpenSearch
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { label: 'Courses', view: 'courses' },
    { label: 'eBooks', view: 'ebooks' },
    { label: 'Digital Products', view: 'digital-products' },
    { label: 'About', view: 'about' },
    { label: 'Contact', view: 'contact' }
  ];

  const handleItemClick = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  return (
    <header
      id="indosm_navbar"
      className={`sticky top-0 z-40 transition-all duration-300 ${
        isScrolled
          ? theme === 'dark'
            ? 'bg-[#0b0f19]/90 backdrop-blur-md border-b border-gray-800/80 shadow-lg'
            : 'bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-lg'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleItemClick('home')}
              className="flex items-center gap-2 text-left focus:outline-none group"
            >
              <WebsiteLogo size="md" className="group-hover:opacity-90 transition-opacity" />
              <div>
                <span className={`font-display font-bold text-xl sm:text-2xl tracking-tight block ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  {settings?.name || 'INDOSM'}
                </span>
                <span className="text-[9px] font-mono tracking-widest uppercase block text-blue-500 font-semibold -mt-1">
                  Education
                </span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => handleItemClick(item.view)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-all focus:outline-none ${
                    isActive
                      ? 'text-blue-500 bg-blue-500/5'
                      : theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-gray-800/40'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/60'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Action Buttons */}
          <div className="hidden sm:flex items-center gap-2 md:gap-3">
            {/* Search Button */}
            <button
              onClick={onOpenSearch}
              className={`p-2.5 rounded-xl transition-all focus:outline-none ${
                theme === 'dark'
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title="Search catalog"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              className={`p-2.5 rounded-xl transition-all focus:outline-none ${
                theme === 'dark'
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-gray-100'
              }`}
              title={theme === 'dark' ? 'Light Theme' : 'Dark Theme'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Divider */}
            <span className={`h-5 w-[1px] ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`} />

            {/* User State actions */}
            {user ? (
              <div className="flex items-center gap-2">
                {user.role === 'Admin' ? (
                  <button
                    onClick={() => handleItemClick('admin')}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 text-xs font-semibold uppercase tracking-wider transition-all border border-red-500/20"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Admin Panel
                  </button>
                ) : (
                  <button
                    onClick={() => handleItemClick('dashboard')}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                      theme === 'dark'
                        ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/20'
                        : 'bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Dashboard
                  </button>
                )}

                <button
                  onClick={onLogout}
                  className={`p-2.5 rounded-xl transition-all focus:outline-none ${
                    theme === 'dark'
                      ? 'text-gray-400 hover:text-red-400 hover:bg-red-500/5'
                      : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                  }`}
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleItemClick('login')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all focus:outline-none ${
                    theme === 'dark'
                      ? 'text-gray-300 hover:text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => handleItemClick('signup')}
                  className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-[0.98] transition-all text-white text-sm font-medium shadow-md shadow-blue-600/10"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile Buttons */}
          <div className="flex items-center gap-1 sm:hidden">
            <button
              onClick={onOpenSearch}
              className={`p-2 rounded-xl transition-all ${
                theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500'
              }`}
            >
              <Search className="w-5 h-5" />
            </button>
            <button
              onClick={onToggleTheme}
              className={`p-2 rounded-xl transition-all ${
                theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-xl transition-all ${
                theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-500'
              }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className={`sm:hidden border-t ${theme === 'dark' ? 'bg-[#0b0f19] border-gray-800' : 'bg-white border-gray-100'} px-4 py-4 space-y-3 shadow-2xl`}>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = currentView === item.view;
              return (
                <button
                  key={item.view}
                  onClick={() => handleItemClick(item.view)}
                  className={`px-4 py-3 rounded-lg text-left text-sm font-medium transition-all ${
                    isActive
                      ? 'text-blue-500 bg-blue-500/5'
                      : theme === 'dark'
                      ? 'text-gray-300 hover:text-white hover:bg-gray-800/40'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <hr className={theme === 'dark' ? 'border-gray-800' : 'border-gray-100'} />

          <div className="pt-2 space-y-2">
            {user ? (
              <>
                <div className="px-4 py-2 flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                      {user.name}
                    </p>
                    <p className="text-xs text-gray-400">{user.email}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    user.role === 'Admin' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                  }`}>
                    {user.role}
                  </span>
                </div>
                {user.role === 'Admin' ? (
                  <button
                    onClick={() => handleItemClick('admin')}
                    className="w-full text-center py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold uppercase tracking-wider transition-all"
                  >
                    Admin Panel
                  </button>
                ) : (
                  <button
                    onClick={() => handleItemClick('dashboard')}
                    className="w-full text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold uppercase tracking-wider transition-all"
                  >
                    My Dashboard
                  </button>
                )}
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full text-center py-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800 text-sm font-medium transition-all"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleItemClick('login')}
                  className={`py-2.5 rounded-xl text-center text-sm font-medium border ${
                    theme === 'dark'
                      ? 'border-gray-800 text-gray-300 hover:bg-gray-800/40'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => handleItemClick('signup')}
                  className="py-2.5 rounded-xl text-center text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white shadow-md shadow-blue-600/10"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
