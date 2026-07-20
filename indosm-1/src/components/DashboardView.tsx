import React, { useState, useEffect } from 'react';
import { BookOpen, FileText, Download, ShieldCheck, Clock, User, LogOut, Settings, Bell, Sparkles, CreditCard, ChevronRight, AlertCircle, RefreshCw, X } from 'lucide-react';
import { User as UserType, Course, eBook, DigitalProduct, Order, WebsiteSettings } from '../types';
import { api } from '../services/api';
import ImageUpload from './ImageUpload';

interface DashboardViewProps {
  user: UserType;
  theme: 'dark' | 'light';
  settings: WebsiteSettings | null;
  courses: Course[];
  ebooks: eBook[];
  digitalProducts: DigitalProduct[];
  onNavigate: (view: string, params?: any) => void;
}

export default function DashboardView({
  user,
  theme,
  settings,
  courses,
  ebooks,
  digitalProducts,
  onNavigate
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<'learning' | 'downloads' | 'orders' | 'profile'>('learning');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone || '');
  const [profilePic, setProfilePic] = useState(user.profilePic || '');
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [activeReaderEbook, setActiveReaderEbook] = useState<eBook | null>(null);
  const [readerPdfBlobUrl, setReaderPdfBlobUrl] = useState<string | null>(null);
  const [readerLoading, setReaderLoading] = useState(false);

  useEffect(() => {
    if (!activeReaderEbook) {
      if (readerPdfBlobUrl) {
        URL.revokeObjectURL(readerPdfBlobUrl);
        setReaderPdfBlobUrl(null);
      }
      return;
    }

    const loadReaderPdf = async () => {
      setReaderLoading(true);
      try {
        const token = localStorage.getItem('indosm_token') || localStorage.getItem('token');
        const response = await fetch(`/api/download/ebook/${activeReaderEbook.id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (!response.ok) {
          throw new Error('Could not access eBook content file.');
        }

        const blob = await response.blob();
        const objUrl = URL.createObjectURL(blob);
        setReaderPdfBlobUrl(objUrl);
      } catch (err) {
        console.error(err);
        alert('Failed to stream eBook secure file.');
        setActiveReaderEbook(null);
      } finally {
        setReaderLoading(false);
      }
    };

    loadReaderPdf();
  }, [activeReaderEbook]);

  const fetchOrders = async () => {
    setLoadingOrders(true);
    try {
      const list = await api.getMyOrders();
      setOrders(list);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg(null);
    try {
      await api.updateProfile(profileName, profilePhone, profilePic);
      setProfileMsg({ text: 'Profile updated successfully!', type: 'success' });
      // Update global user ref locally
      user.name = profileName;
      user.phone = profilePhone;
      user.profilePic = profilePic;
    } catch (err: any) {
      setProfileMsg({ text: err.message || 'Failed to update profile.', type: 'error' });
    } finally {
      setSavingProfile(false);
    }
  };

  // Filter products by purchased status in verified orders
  const approvedOrders = orders.filter(o => o.status === 'Approved');

  const purchasedCourses = courses.filter(c =>
    approvedOrders.some(o => o.productId === c.id && o.productType === 'course')
  );

  const purchasedEbooks = ebooks.filter(e =>
    approvedOrders.some(o => o.productId === e.id && o.productType === 'ebook')
  );

  const purchasedDigital = digitalProducts.filter(d =>
    approvedOrders.some(o => o.productId === d.id && o.productType === 'digital')
  );

  const handleDownloadFile = async (productType: 'ebook' | 'digital', productId: string, title: string, originalUrl?: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        alert('Authentication required. Please sign in again.');
        return;
      }

      // Perform authorized fetch
      const response = await fetch(`/api/download/${productType}/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        const errText = await response.text();
        let errMsg = 'Failed to download file.';
        try {
          const errObj = JSON.parse(errText);
          errMsg = errObj.error || errMsg;
        } catch {
          errMsg = errText || errMsg;
        }
        alert(errMsg);
        return;
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      
      // Compute correct extension
      const extension = productType === 'ebook' ? 'pdf' : (originalUrl?.split('.').pop()?.split('?')[0] || 'zip');
      link.download = `${title.replace(/[^a-zA-Z0-9]/g, '_')}.${extension}`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err: any) {
      alert(`Download failed: ${err.message || err}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Welcome Banner */}
      <div className={`p-6 sm:p-8 rounded-3xl border mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden ${
        theme === 'dark'
          ? 'bg-gradient-to-r from-[#111625] to-[#0f1424] border-gray-800'
          : 'bg-gradient-to-r from-blue-50/50 to-white border-blue-100 shadow-sm'
      }`}>
        <div className="space-y-1.5 relative z-10">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-blue-600/10 text-blue-500 border border-blue-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Academic Command Center</span>
          </div>
          <h2 className={`text-2xl sm:text-3xl font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
            Welcome back, {user.name}!
          </h2>
          <p className="text-xs text-gray-500">
            Student ID: <span className="font-mono">{user.id}</span> • Registered: {user.email}
          </p>
        </div>

        {/* Dynamic mini widgets */}
        <div className="flex gap-4">
          <div className={`p-4 rounded-xl border text-center ${
            theme === 'dark' ? 'bg-gray-900/40 border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'
          }`}>
            <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">Active Courses</p>
            <p className={`text-xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {purchasedCourses.length}
            </p>
          </div>
          <div className={`p-4 rounded-xl border text-center ${
            theme === 'dark' ? 'bg-gray-900/40 border-gray-800/80' : 'bg-white border-gray-100 shadow-sm'
          }`}>
            <p className="text-[10px] font-mono font-bold text-gray-500 uppercase tracking-widest">Available Files</p>
            <p className={`text-xl font-bold font-display ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {purchasedEbooks.length + purchasedDigital.length}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        {/* Navigation Sidebar Drawer */}
        <div className={`lg:col-span-1 rounded-2xl border p-4 space-y-1.5 ${
          theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
        }`}>
          {[
            { id: 'learning', label: 'My Recorded Courses', icon: <BookOpen className="w-4 h-4" /> },
            { id: 'downloads', label: 'Files & eBooks', icon: <Download className="w-4 h-4" /> },
            { id: 'orders', label: 'Payment Receipts', icon: <CreditCard className="w-4 h-4" /> },
            { id: 'profile', label: 'Account Profile', icon: <Settings className="w-4 h-4" /> }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full px-4 py-3 rounded-xl text-xs font-semibold uppercase tracking-wider text-left flex items-center gap-3 transition-all outline-none ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10'
                  : theme === 'dark'
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800/40'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content panel */}
        <div className="lg:col-span-3">
          {activeTab === 'learning' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800/10 dark:border-gray-800 pb-3">
                <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  My Registered Recorded Courses
                </h3>
              </div>

              {purchasedCourses.length === 0 ? (
                <div className={`p-10 rounded-2xl border text-center ${
                  theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                  <BookOpen className="w-12 h-12 text-gray-600 mx-auto mb-3 stroke-[1]" />
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    No course access active yet
                  </p>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                    Once you make a payment and your order matches bank settlements, visual video courses will appear here.
                  </p>
                  <button
                    onClick={() => onNavigate('courses')}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs mt-4 transition-all"
                  >
                    Browse Courses Catalog
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {purchasedCourses.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-2xl border overflow-hidden transition-all hover:scale-[1.01] ${
                        theme === 'dark' ? 'bg-gray-900/40 border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                      }`}
                    >
                      <div className="aspect-video bg-gray-800 relative">
                        <img
                          src={c.image}
                          alt={c.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-4">
                        <div>
                          <span className="text-[9px] font-mono text-blue-500 bg-blue-500/5 px-2 py-0.5 rounded font-bold uppercase">
                            {c.category}
                          </span>
                          <h4 className={`text-sm font-bold font-display mt-2 line-clamp-1 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                            {c.title}
                          </h4>
                          <p className="text-[11px] text-gray-500 mt-0.5">By {c.instructor}</p>
                        </div>
                        <button
                          onClick={() => onNavigate('course-player', { id: c.id })}
                          className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 active:scale-[0.98]"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Resume Video Course
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'downloads' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800/10 dark:border-gray-800 pb-3">
                <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  My eBooks & Downloadable Files
                </h3>
              </div>

              {purchasedEbooks.length === 0 && purchasedDigital.length === 0 ? (
                <div className={`p-10 rounded-2xl border text-center ${
                  theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                  <Download className="w-12 h-12 text-gray-600 mx-auto mb-3 stroke-[1]" />
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    No downloadable files purchased yet
                  </p>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                    Your prompt sheets, ZIP source code repositories, and cheat sheets will be available for instant download here.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  {/* eBooks list */}
                  {purchasedEbooks.map((e) => (
                    <div
                      key={e.id}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                        theme === 'dark' ? 'bg-gray-900/30 border-gray-800/60' : 'bg-white border-gray-100 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 flex-shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                            {e.title}
                          </h4>
                          <p className="text-[10px] text-gray-500">eBook • By {e.author} • {e.pages} Pages</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <button
                          onClick={() => setActiveReaderEbook(e)}
                          className={`px-3.5 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1 transition-all border ${
                            theme === 'dark' 
                              ? 'border-gray-700 text-gray-300 hover:bg-gray-800' 
                              : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <BookOpen className="w-3.5 h-3.5 text-blue-500" />
                          Read eBook
                        </button>
                        <button
                          onClick={() => handleDownloadFile('ebook', e.id, e.title, e.downloadUrl)}
                          className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1 transition-all"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download PDF
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* Digital files list */}
                  {purchasedDigital.map((d) => (
                    <div
                      key={d.id}
                      className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
                        theme === 'dark' ? 'bg-gray-900/30 border-gray-800/60' : 'bg-white border-gray-100 shadow-sm'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded bg-blue-500/10 text-blue-500 flex items-center justify-center border border-blue-500/20 flex-shrink-0">
                          <Download className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                            {d.title}
                          </h4>
                          <p className="text-[10px] text-gray-500">File Repository • Size: {d.fileSize} • {d.version}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDownloadFile('digital', d.id, d.title, d.downloadUrl)}
                        className="px-3.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1 transition-all flex-shrink-0"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download ZIP
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800/10 dark:border-gray-800 pb-3">
                <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Manual UPI Payments & Verification Receipts
                </h3>
                <button
                  onClick={fetchOrders}
                  className="p-1 rounded text-gray-500 hover:text-blue-500 transition-colors"
                  title="Reload payments"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {loadingOrders ? (
                <div className="py-12 text-center">
                  <span className="w-6 h-6 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin inline-block" />
                  <p className="text-xs text-gray-500 mt-2">Fetching payments...</p>
                </div>
              ) : orders.length === 0 ? (
                <div className={`p-10 rounded-2xl border text-center ${
                  theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
                }`}>
                  <CreditCard className="w-12 h-12 text-gray-600 mx-auto mb-3 stroke-[1]" />
                  <p className={`text-sm font-semibold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                    No transactions lodged yet
                  </p>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto mt-1">
                    Select a product and scan the UPI QR code to create your first transaction record.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-2xl border border-gray-800/10 dark:border-gray-800">
                  <table className="w-full text-left text-xs">
                    <thead className={`font-mono text-gray-500 uppercase tracking-wider ${
                      theme === 'dark' ? 'bg-gray-900/60 border-b border-gray-800' : 'bg-gray-50 border-b border-gray-100'
                    }`}>
                      <tr>
                        <th className="p-4 font-bold">Ref ID</th>
                        <th className="p-4 font-bold">Transaction UTR</th>
                        <th className="p-4 font-bold">Price</th>
                        <th className="p-4 font-bold">Date</th>
                        <th className="p-4 font-bold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800/10 dark:divide-gray-800">
                      {orders.map((o) => (
                        <tr
                          key={o.id}
                          className={`transition-all ${theme === 'dark' ? 'hover:bg-gray-900/20' : 'hover:bg-gray-50'}`}
                        >
                          <td className="p-4 font-mono font-bold text-blue-500">{o.id}</td>
                          <td className="p-4 font-mono">{o.transactionId}</td>
                          <td className="p-4 font-semibold text-blue-500">₹{o.price}</td>
                          <td className="p-4 text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</td>
                          <td className="p-4">
                            {o.status === 'Approved' ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                                Verified
                              </span>
                            ) : o.status === 'Rejected' ? (
                              <div className="space-y-1">
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-red-500/10 text-red-500 border border-red-500/20">
                                  Rejected
                                </span>
                                <span className="block text-[8px] text-red-400 font-mono">Mismatch settlement</span>
                              </div>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-500 border border-amber-500/20 animate-pulse">
                                Pending
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-gray-800/10 dark:border-gray-800 pb-3">
                <h3 className={`text-lg font-display font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                  Student Profile Parameters
                </h3>
              </div>

              <form onSubmit={handleSaveProfile} className={`p-6 rounded-2xl border space-y-4 ${
                theme === 'dark' ? 'bg-[#0f1424] border-gray-800' : 'bg-white border-gray-100 shadow-sm'
              }`}>
                <div>
                  <ImageUpload
                    label="Student Profile Avatar"
                    value={profilePic}
                    onChange={setProfilePic}
                    theme={theme}
                    maxSizeMB={5}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Your academic name..."
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                        theme === 'dark'
                          ? 'bg-gray-950 border-gray-800 text-white'
                          : 'bg-white border-gray-200 text-gray-900'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                      Email Address (Permanent)
                    </label>
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none opacity-50 font-mono cursor-not-allowed ${
                        theme === 'dark' ? 'bg-gray-950 border-gray-800 text-white' : 'bg-gray-100 border-gray-200 text-gray-700'
                      }`}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="text"
                    placeholder="Enter with country code (e.g. +91 ...)"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className={`w-full px-4 py-2.5 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all ${
                      theme === 'dark'
                        ? 'bg-gray-950 border-gray-800 text-white'
                        : 'bg-white border-gray-200 text-gray-900'
                    }`}
                  />
                </div>

                {profileMsg && (
                  <div className={`p-3 rounded-xl text-xs flex items-center gap-2 border ${
                    profileMsg.type === 'success'
                      ? theme === 'dark' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-700'
                      : 'bg-red-50 text-red-700 border-red-100'
                  }`}>
                    {profileMsg.type === 'success' ? <ShieldCheck className="w-4 h-4 flex-shrink-0" /> : <AlertCircle className="w-4 h-4 flex-shrink-0" />}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-all shadow-md shadow-blue-600/10 disabled:opacity-40 active:scale-[0.98]"
                  >
                    {savingProfile ? 'Saving Parameters...' : 'Save Parameters'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* 📚 Premium eBook Online Reader Lightbox Modal */}
      {activeReaderEbook && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6">
          {/* Header Bar */}
          <div className="flex items-center justify-between border-b border-gray-800 pb-3 mb-4 text-white">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded bg-blue-600/15 text-blue-500 border border-blue-500/20 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-display font-bold truncate">
                  {activeReaderEbook.title}
                </h3>
                <p className="text-[10px] text-gray-500 font-mono">
                  By {activeReaderEbook.author} • eBook Academic Viewer
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleDownloadFile('ebook', activeReaderEbook.id, activeReaderEbook.title, activeReaderEbook.downloadUrl)}
                className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-blue-600/10 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
              <button
                onClick={() => setActiveReaderEbook(null)}
                className="p-1.5 rounded-xl bg-gray-900 border border-gray-800 text-gray-400 hover:text-red-500 hover:bg-red-500/10 hover:border-red-500/20 transition-all cursor-pointer"
                title="Close Reader"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Secure Embed Canvas Body */}
          <div className="flex-1 rounded-2xl border border-gray-800 bg-[#070b19] overflow-hidden relative shadow-2xl flex items-center justify-center">
            {readerLoading ? (
              <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
                <span className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
                <p className="text-xs text-gray-400 font-mono">Decoding secure eBook payload & launching document reader...</p>
              </div>
            ) : readerPdfBlobUrl ? (
              <iframe
                src={`${readerPdfBlobUrl}#toolbar=1`}
                title={activeReaderEbook.title}
                className="w-full h-full border-none"
              />
            ) : (
              <p className="text-xs text-gray-500 font-mono">No document ready to display.</p>
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex items-center justify-between pt-4 mt-2 border-t border-gray-900 text-gray-500 text-[10px] font-mono">
            <span>© INDOSM Secured Delivery System</span>
            <span className="text-blue-500 font-bold uppercase tracking-wider">Authorized Single-User License</span>
          </div>
        </div>
      )}
    </div>
  );
}
