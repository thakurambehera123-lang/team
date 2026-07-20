export type UserRole = 'Guest' | 'Student' | 'Admin';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // hashed password (only on backend/storage, excluded in client API)
  role: UserRole;
  profilePic?: string;
  phone?: string;
  isSuspended?: boolean;
  createdAt: string;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string; // e.g., "12 mins"
  videoUrl: string; // Simulated video URL (YouTube embed or video stream)
  description: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  longDescription?: string;
  instructor: string;
  duration: string; // e.g., "18 hours"
  rating: number; // e.g., 4.8
  price: number; // e.g., 499 (INR or local currency)
  originalPrice?: number; // e.g., 2999
  image: string;
  category: string;
  isPublished: boolean;
  curriculum: Lesson[];
  skillsGained?: string[];
  requirements?: string[];
}

export interface CourseProgress {
  userId: string;
  courseId: string;
  completedLessons: string[]; // Lesson IDs
  lastWatchedLessonId?: string;
  playbackPosition?: number;
}

export interface eBook {
  id: string;
  title: string;
  description: string;
  author: string;
  price: number;
  originalPrice?: number;
  cover: string;
  pages: number;
  category: string;
  previewPdfUrl?: string; // preview link
  downloadUrl: string; // secured download link
}

export interface DigitalProduct {
  id: string;
  title: string;
  description: string;
  category: string; // 'Template' | 'Source Code' | 'Prompt Pack' | 'Study Notes' | 'Resource'
  price: number;
  originalPrice?: number;
  cover: string;
  previewUrl?: string;
  downloadUrl: string;
  fileType: string; // e.g., "ZIP File", "PDF Guide"
  fileSize: string; // e.g., "14.2 MB"
  version: string; // e.g., "v1.2.0"
}

export interface Order {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  productId: string;
  productTitle: string;
  productType: 'course' | 'ebook' | 'digital';
  amount: number;
  transactionId: string;
  selectedUpi: string;
  screenshotUrl?: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  userEmail?: string;
  productId: string;
  productTitle: string;
  productType: 'course' | 'ebook' | 'digital';
  rating: number; // 1-5
  title: string;
  reviewText: string;
  images?: string[];
  isApproved: boolean;
  isFeatured?: boolean;
  isPinned?: boolean;
  createdAt: string;
}

export interface WebsiteSettings {
  name: string;
  tagline: string;
  upi1: string;
  upi2: string;
  qr1: string; // Base64 or image URL
  qr2: string; // Base64 or image URL
  contactEmail: string;
  phone: string;
  footerText: string;
  announcementEnabled?: boolean;
  announcementText?: string;
  announcementBg?: string;
  announcementTextColor?: string;
  announcementHeight?: number;
  announcementFontSize?: number;
  announcementBold?: boolean;
  announcementScrolling?: boolean;
  announcementPosition?: 'fixed' | 'static';
  firebaseApiKey?: string;
  firebaseAuthDomain?: string;
  firebaseProjectId?: string;
  firebaseStorageBucket?: string;
  firebaseMessagingSenderId?: string;
  firebaseAppId?: string;
  firebaseMeasurementId?: string;

  // Brand Settings
  shortName?: string;
  logoUrl?: string;
  faviconUrl?: string;
  footerLogoUrl?: string;
  loadingLogoUrl?: string;
  browserTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  ogImageUrl?: string;
  copyrightText?: string;
  supportEmail?: string;
  supportPhone?: string;
  whatsappNumber?: string;
  telegramLink?: string;
  discordLink?: string;
  instagramLink?: string;
  facebookLink?: string;
  youtubeLink?: string;
  linkedinLink?: string;
  twitterLink?: string;
  githubLink?: string;
  websiteUrl?: string;

  // Homepage Hero Settings
  heroBadge?: string;
  heroHeading?: string;
  heroSubHeading?: string;
  heroDescription?: string;
  heroPrimaryText?: string;
  heroPrimaryLink?: string;
  heroSecondaryText?: string;
  heroSecondaryLink?: string;
  heroBgImageUrl?: string;
  heroIllustrationUrl?: string;
  heroAnimationEnabled?: boolean;
  announcementSticky?: boolean;

  // Statistics Section Settings
  statsTitle?: string;
  statsDescription?: string;
  statsShow?: boolean;
}

export interface Notification {
  id: string;
  userId: string; // 'admin' or user ID
  message: string;
  type: 'info' | 'success' | 'alert';
  isRead: boolean;
  createdAt: string;
}

export interface Announcement {
  id: string;
  message: string;
  isActive: boolean;
  createdAt: string;
}
