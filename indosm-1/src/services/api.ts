import { User, Course, eBook, DigitalProduct, Order, Review, WebsiteSettings, Notification, Announcement, CourseProgress } from '../types';

const API_BASE = '';

// Helper to construct authenticated headers
function getHeaders(): HeadersInit {
  const token = localStorage.getItem('indosm_token');
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export const api = {
  // --- IMAGE UPLOAD ---
  async uploadImage(filename: string, fileData: string): Promise<{ url: string }> {
    const res = await fetch(`${API_BASE}/api/upload`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ filename, fileData }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to upload image');
    return data;
  },

  // --- AUTH ---
  async me(): Promise<{ user: User | null }> {
    try {
      const res = await fetch(`${API_BASE}/api/auth/me`, { headers: getHeaders() });
      if (!res.ok) return { user: null };
      const data = await res.json();
      if (data.user) {
        localStorage.setItem('indosm_user', JSON.stringify(data.user));
      }
      return data;
    } catch {
      return { user: null };
    }
  },

  async login(email: string, password: string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to login');
    if (data.token) {
      localStorage.setItem('indosm_token', data.token);
      localStorage.setItem('indosm_user', JSON.stringify(data.user));
    }
    return data.user;
  },

  async signup(email: string, password: string, name: string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to signup');
    if (data.token) {
      localStorage.setItem('indosm_token', data.token);
      localStorage.setItem('indosm_user', JSON.stringify(data.user));
    }
    return data.user;
  },

  async firebaseSync(uid: string, email: string, name: string, method?: string): Promise<User> {
    const res = await fetch(`${API_BASE}/api/auth/firebase-sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uid, email, name, method }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to sync session with database');
    if (data.token) {
      localStorage.setItem('indosm_token', data.token);
      localStorage.setItem('indosm_user', JSON.stringify(data.user));
    }
    return data.user;
  },

  getCurrentUser(): User | null {
    const val = localStorage.getItem('indosm_user');
    if (!val) return null;
    try {
      return JSON.parse(val);
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem('indosm_token');
    localStorage.removeItem('indosm_user');
  },

  async updateProfile(name: string, phone: string, profilePic?: string): Promise<void> {
    // Sync to backend if endpoint exists, otherwise update local state
    const res = await fetch(`${API_BASE}/api/auth/profile`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ name, phone, profilePic })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update profile info');
    localStorage.setItem('indosm_user', JSON.stringify(data.user));
  },

  async requestPasswordReset(email: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/auth/forgot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to submit reset credentials request');
    }
  },

  // --- SETTINGS ---
  async getSettings(): Promise<WebsiteSettings> {
    const res = await fetch(`${API_BASE}/api/settings`);
    const data = await res.json();
    return data.settings;
  },

  async updateSettings(settings: Partial<WebsiteSettings>): Promise<WebsiteSettings> {
    const res = await fetch(`${API_BASE}/api/settings`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update settings');
    return data.settings;
  },

  // --- COURSES ---
  async getCourses(): Promise<Course[]> {
    const res = await fetch(`${API_BASE}/api/courses`, { headers: getHeaders() });
    const data = await res.json();
    return data.courses;
  },

  async getCourse(id: string): Promise<Course> {
    const res = await fetch(`${API_BASE}/api/courses/${id}`, { headers: getHeaders() });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Course not found');
    return data.course;
  },

  async createCourse(course: Partial<Course>): Promise<Course> {
    const res = await fetch(`${API_BASE}/api/courses`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(course),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create course');
    return data.course;
  },

  async updateCourse(id: string, updates: Partial<Course>): Promise<Course> {
    const res = await fetch(`${API_BASE}/api/courses/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update course');
    return data.course;
  },

  async deleteCourse(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/courses/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete course');
    }
  },

  // --- EBOOKS ---
  async geteBooks(): Promise<eBook[]> {
    const res = await fetch(`${API_BASE}/api/ebooks`);
    const data = await res.json();
    return data.ebooks;
  },

  async geteBook(id: string): Promise<eBook> {
    const res = await fetch(`${API_BASE}/api/ebooks/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'eBook not found');
    return data.ebook;
  },

  async createeBook(ebook: Partial<eBook>): Promise<eBook> {
    const res = await fetch(`${API_BASE}/api/ebooks`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(ebook),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create eBook');
    return data.ebook;
  },

  async updateeBook(id: string, updates: Partial<eBook>): Promise<eBook> {
    const res = await fetch(`${API_BASE}/api/ebooks/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update eBook');
    return data.ebook;
  },

  async deleteeBook(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/ebooks/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete eBook');
    }
  },

  // --- DIGITAL PRODUCTS ---
  async getDigitalProducts(): Promise<DigitalProduct[]> {
    const res = await fetch(`${API_BASE}/api/digital-products`);
    const data = await res.json();
    return data.digitalProducts;
  },

  async getDigitalProduct(id: string): Promise<DigitalProduct> {
    const res = await fetch(`${API_BASE}/api/digital-products/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Digital product not found');
    return data.digitalProduct;
  },

  async createDigitalProduct(prod: Partial<DigitalProduct>): Promise<DigitalProduct> {
    const res = await fetch(`${API_BASE}/api/digital-products`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(prod),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to create digital product');
    return data.digitalProduct;
  },

  async updateDigitalProduct(id: string, updates: Partial<DigitalProduct>): Promise<DigitalProduct> {
    const res = await fetch(`${API_BASE}/api/digital-products/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to update digital product');
    return data.digitalProduct;
  },

  async deleteDigitalProduct(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/digital-products/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete digital product');
    }
  },

  // --- ORDERS / PAYMENTS ---
  async createOrder(order: {
    productId: string;
    productType: 'course' | 'ebook' | 'digital';
    transactionId: string;
    selectedUpi: string;
    screenshotUrl?: string;
  }): Promise<Order> {
    const res = await fetch(`${API_BASE}/api/orders`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(order),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit transaction details');
    return data.order;
  },

  async getMyOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/api/orders/my`, { headers: getHeaders() });
    const data = await res.json();
    return data.orders;
  },

  async getAllOrders(): Promise<Order[]> {
    const res = await fetch(`${API_BASE}/api/orders`, { headers: getHeaders() });
    const data = await res.json();
    return data.orders;
  },

  async verifyOrder(id: string, status: 'Approved' | 'Rejected'): Promise<void> {
    const res = await fetch(`${API_BASE}/api/orders/${id}/verify`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ status }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to verify transaction');
    }
  },

  // --- REVIEWS ---
  async getReviews(productId: string): Promise<Review[]> {
    const res = await fetch(`${API_BASE}/api/reviews/${productId}`);
    const data = await res.json();
    return data.reviews;
  },

  async getAllReviews(): Promise<Review[]> {
    const res = await fetch(`${API_BASE}/api/reviews`, { headers: getHeaders() });
    const data = await res.json();
    return data.reviews;
  },

  async submitReview(productId: string, rating: number, reviewText: string, title?: string, images?: string[]): Promise<Review> {
    const res = await fetch(`${API_BASE}/api/reviews`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ productId, rating, reviewText, title, images }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to submit review');
    return data.review;
  },

  async updateReview(id: string, updates: Partial<Review>): Promise<void> {
    const res = await fetch(`${API_BASE}/api/reviews/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(updates),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to update review status');
    }
  },

  async deleteReview(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/reviews/${id}`, {
      method: 'DELETE',
      headers: getHeaders(),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to delete review');
    }
  },

  // --- STATISTICS ---
  async getStats(): Promise<any> {
    const res = await fetch(`${API_BASE}/api/stats`);
    const data = await res.json();
    return data.stats;
  },

  // --- COURSE PROGRESS ---
  async getProgress(courseId: string): Promise<CourseProgress> {
    const res = await fetch(`${API_BASE}/api/progress/${courseId}`, { headers: getHeaders() });
    const data = await res.json();
    return data.progress;
  },

  async updateProgress(courseId: string, completedLessons: string[], lastWatchedLessonId?: string, playbackPosition?: number): Promise<void> {
    await fetch(`${API_BASE}/api/progress/${courseId}`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ completedLessons, lastWatchedLessonId, playbackPosition }),
    });
  },

  // --- ANNOUNCEMENTS ---
  async getAnnouncements(): Promise<Announcement[]> {
    const res = await fetch(`${API_BASE}/api/announcements`);
    const data = await res.json();
    return data.announcements;
  },

  // --- NOTIFICATIONS ---
  async getNotifications(): Promise<Notification[]> {
    const res = await fetch(`${API_BASE}/api/notifications`, { headers: getHeaders() });
    const data = await res.json();
    return data.notifications;
  },

  // --- ADMIN USER MANAGEMENT ---
  async getAdminUsers(): Promise<User[]> {
    const res = await fetch(`${API_BASE}/api/admin/users`, { headers: getHeaders() });
    const data = await res.json();
    return data.users;
  },

  async updateAdminUser(id: string, role?: string, isSuspended?: boolean): Promise<void> {
    const res = await fetch(`${API_BASE}/api/admin/users/${id}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify({ role, isSuspended }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to update user');
    }
  },

  async createAdmin(name: string, email: string, password: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/admin/create-admin`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ name, email, password }),
    });
    if (!res.ok) {
      const data = await res.json();
      throw new Error(data.error || 'Failed to create administrator account');
    }
  }
};
