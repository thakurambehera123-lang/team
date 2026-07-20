import React, { useState, useEffect, useRef } from 'react';
import { Search, X, BookOpen, FileText, Download, ArrowRight, CornerDownRight } from 'lucide-react';
import { Course, eBook, DigitalProduct } from '../types';

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  courses: Course[];
  ebooks: eBook[];
  digitalProducts: DigitalProduct[];
  onNavigate: (view: string, params?: any) => void;
}

export default function GlobalSearch({
  isOpen,
  onClose,
  theme,
  courses,
  ebooks,
  digitalProducts,
  onNavigate
}: GlobalSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{
    courses: Course[];
    ebooks: eBook[];
    digitalProducts: DigitalProduct[];
  }>({ courses: [], ebooks: [], digitalProducts: [] });

  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close on Escape, focus on open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 100);
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Click outside to close
  const handleOverlayClick = (e: React.MouseEvent) => {
    if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
      onClose();
    }
  };

  // Instant filtering
  useEffect(() => {
    if (!query.trim()) {
      setResults({ courses: [], ebooks: [], digitalProducts: [] });
      return;
    }

    const q = query.toLowerCase();

    const filteredCourses = courses.filter(
      c => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.instructor.toLowerCase().includes(q)
    );

    const filteredEbooks = ebooks.filter(
      b => b.title.toLowerCase().includes(q) || b.description.toLowerCase().includes(q) || b.author.toLowerCase().includes(q)
    );

    const filteredDigital = digitalProducts.filter(
      d => d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
    );

    setResults({
      courses: filteredCourses,
      ebooks: filteredEbooks,
      digitalProducts: filteredDigital
    });
  }, [query, courses, ebooks, digitalProducts]);

  const handleResultClick = (view: string, params: any) => {
    onNavigate(view, params);
    setQuery('');
    onClose();
  };

  const hasResults = results.courses.length > 0 || results.ebooks.length > 0 || results.digitalProducts.length > 0;

  if (!isOpen) return null;

  return (
    <div
      onClick={handleOverlayClick}
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[10vh] px-4"
    >
      <div
        ref={modalRef}
        className={`w-full max-w-2xl rounded-2xl shadow-2xl border overflow-hidden transition-all duration-300 ${
          theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100'
        }`}
      >
        {/* Input Bar */}
        <div className={`flex items-center gap-3 px-4 py-4 border-b ${theme === 'dark' ? 'border-gray-800' : 'border-gray-100'}`}>
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search ChatGPT, Python, eBooks, codes, study sheets..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className={`flex-1 text-base outline-none bg-transparent ${theme === 'dark' ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'}`}
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-md text-gray-400 hover:bg-gray-800 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className={`px-2.5 py-1 rounded text-xs font-semibold ${theme === 'dark' ? 'bg-gray-800 text-gray-400' : 'bg-gray-100 text-gray-500'}`}
          >
            ESC
          </button>
        </div>

        {/* Results / Content */}
        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-6">
          {!query.trim() ? (
            <div className="space-y-4">
              <h4 className="text-xs font-mono font-bold tracking-wider text-gray-500 uppercase">
                Popular Searches
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'ChatGPT Masterclass', view: 'course-details', params: { id: 'c_1' } },
                  { label: 'Robotics & Arduino', view: 'course-details', params: { id: 'c_4' } },
                  { label: 'AI Prompt eBook', view: 'ebook-details', params: { id: 'e_1' } },
                  { label: 'Next.js Boilerplate', view: 'digital-details', params: { id: 'd_1' } }
                ].map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleResultClick(item.view, item.params)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1 transition-all ${
                      theme === 'dark'
                        ? 'bg-gray-900 border-gray-800 text-gray-300 hover:border-gray-700 hover:text-white'
                        : 'bg-gray-50 border-gray-100 text-gray-600 hover:border-gray-200 hover:text-gray-900'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ArrowRight className="w-3 h-3 text-blue-500" />
                  </button>
                ))}
              </div>
            </div>
          ) : !hasResults ? (
            <div className="py-12 text-center">
              <Search className="w-12 h-12 mx-auto text-gray-600 mb-4 stroke-[1]" />
              <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                No matches found for "{query}"
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Try searching different terms or browse categories.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Courses Results */}
              {results.courses.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-xs font-mono font-bold tracking-wider text-blue-500 uppercase">
                    Courses ({results.courses.length})
                  </h5>
                  <div className="grid grid-cols-1 gap-1">
                    {results.courses.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleResultClick('course-details', { id: item.id })}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all ${
                          theme === 'dark' ? 'hover:bg-gray-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <BookOpen className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            By {item.instructor} • {item.duration}
                          </p>
                        </div>
                        <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          ₹{item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* eBooks Results */}
              {results.ebooks.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-xs font-mono font-bold tracking-wider text-blue-500 uppercase">
                    eBooks ({results.ebooks.length})
                  </h5>
                  <div className="grid grid-cols-1 gap-1">
                    {results.ebooks.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleResultClick('ebook-details', { id: item.id })}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all ${
                          theme === 'dark' ? 'hover:bg-gray-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <FileText className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            By {item.author} • {item.pages} Pages
                          </p>
                        </div>
                        <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          ₹{item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Digital Products Results */}
              {results.digitalProducts.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-xs font-mono font-bold tracking-wider text-blue-500 uppercase">
                    Digital Products ({results.digitalProducts.length})
                  </h5>
                  <div className="grid grid-cols-1 gap-1">
                    {results.digitalProducts.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleResultClick('digital-details', { id: item.id })}
                        className={`w-full text-left p-2.5 rounded-xl flex items-center gap-3 transition-all ${
                          theme === 'dark' ? 'hover:bg-gray-900' : 'hover:bg-gray-50'
                        }`}
                      >
                        <Download className="w-4 h-4 text-blue-500 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-semibold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {item.title}
                          </p>
                          <p className="text-xs text-gray-400 truncate">
                            {item.fileType} • {item.fileSize}
                          </p>
                        </div>
                        <span className={`text-xs font-semibold ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                          ₹{item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
