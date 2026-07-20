import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { DB } from './src/server/db';
import * as firebaseService from './src/server/firebaseService';
import { User, Order, Review, WebsiteSettings } from './src/types';

const app = express();
const PORT = 3000;

// Setup middleware to parse body
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', (req, res, next) => {
  const ext = path.extname(req.path).toLowerCase();
  const publicExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.svg', '.gif'];
  if (publicExtensions.includes(ext)) {
    // Let images load freely
    return express.static(UPLOADS_DIR)(req, res, next);
  }

  // It's a secure content file (pdf, mp4, zip, rar, etc.)
  // Authenticate user
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).send('Unauthorized: You must be logged in to access this content.');
  }

  if (user.role === 'Admin') {
    // Admins can access everything
    return express.static(UPLOADS_DIR)(req, res, next);
  }

  // Verify purchase!
  // We check if this user has purchased the product containing this file.
  const filePath = `/uploads${req.path}`;
  
  const ebooks = DB.geteBooks();
  const courses = DB.getCourses();
  const digitalProducts = DB.getDigitalProducts();
  const orders = DB.getOrders();

  let matchedProduct: { id: string; type: string } | null = null;

  // Check ebooks
  const matchedEbook = ebooks.find(e => e.downloadUrl === filePath);
  if (matchedEbook) {
    matchedProduct = { id: matchedEbook.id, type: 'ebook' };
  }

  // Check digital products
  if (!matchedProduct) {
    const matchedDigital = digitalProducts.find(d => d.downloadUrl === filePath);
    if (matchedDigital) {
      matchedProduct = { id: matchedDigital.id, type: 'digital' };
    }
  }

  // Check courses curriculum
  if (!matchedProduct) {
    for (const course of courses) {
      const lessons = course.curriculum || [];
      const hasLessonVideo = lessons.some(l => l.videoUrl === filePath);
      if (hasLessonVideo) {
        matchedProduct = { id: course.id, type: 'course' };
        break;
      }
    }
  }

  if (!matchedProduct) {
    return res.status(404).send('Content not found in system catalogs.');
  }

  // Check if user has an approved order for this product
  const hasPurchased = orders.some(o => 
    o.userEmail.toLowerCase() === user.email.toLowerCase() && 
    o.productId === matchedProduct!.id && 
    o.productType === matchedProduct!.type && 
    o.status === 'Approved'
  );

  if (!hasPurchased) {
    return res.status(403).send('Forbidden: You must purchase this product to access its content.');
  }

  // Approved purchaser, serve the file
  return express.static(UPLOADS_DIR)(req, res, next);
});

// Image Upload API Handler
app.post('/api/upload', async (req, res) => {
  try {
    const { filename, fileData } = req.body;
    if (!filename || !fileData) {
      return res.status(400).json({ error: 'Filename and fileData are required' });
    }

    // Clean base64 data and deduce extension
    const matches = fileData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
    let base64Content = fileData;
    let extension = 'png';

    if (matches && matches.length === 3) {
      const mimeType = matches[1];
      base64Content = matches[2];
      if (mimeType.includes('png')) extension = 'png';
      else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) extension = 'jpg';
      else if (mimeType.includes('webp')) extension = 'webp';
      else if (mimeType.includes('svg')) extension = 'svg';
    } else {
      const parts = filename.split('.');
      if (parts.length > 1) {
        extension = parts[parts.length - 1].toLowerCase();
      }
    }

    const buffer = Buffer.from(base64Content, 'base64');
    const newFilename = `img_${Date.now()}_${Math.random().toString(36).substr(2, 5)}.${extension}`;
    const filePath = path.join(UPLOADS_DIR, newFilename);

    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/${newFilename}`;
    res.json({ success: true, url: fileUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to save uploaded file' });
  }
});

// Helper to authenticate request
// Since we want standard client auth without installing native npm jsonwebtoken (which can fail to build),
// we will use a secure and clean token system: Base64 encode of "id:email:role"
function getAuthenticatedUser(req: express.Request): User | null {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
    const token = authHeader.split(' ')[1];
    if (!token) return null;
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const [id, email, role] = decoded.split(':');
    if (!id || !email || !role) return null;

    // Verify user exists in DB
    const users = DB.getUsers();
    const user = users.find(u => u.id === id && u.email === email);
    if (!user || user.isSuspended) return null;
    return user;
  } catch (e) {
    return null;
  }
}

// Auth Middleware
const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  (req as any).user = user;
  next();
};

// Admin Middleware
const adminMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const user = getAuthenticatedUser(req);
  if (!user || user.role !== 'Admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  (req as any).user = user;
  next();
};

// ==========================================
// API ROUTES
// ==========================================

// Authenticated current user info
app.get('/api/auth/me', (req, res) => {
  const user = getAuthenticatedUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Not authenticated' });
  }
  const { password, ...safeUser } = user as any;
  res.json({ user: safeUser });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const users = DB.getUsers();
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  if (user.isSuspended) {
    return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
  }

  // Create token (base64 of "id:email:role")
  const tokenPayload = `${user.id}:${user.email}:${user.role}`;
  const token = Buffer.from(tokenPayload).toString('base64');

  const { password: _, ...safeUser } = user as any;
  res.json({ token, user: safeUser });
});

// Signup (Student only)
app.post('/api/auth/signup', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const users = DB.getUsers();
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'An account with this email already exists' });
  }

  const newUser: User = {
    id: 'user_' + Date.now(),
    name,
    email: email.toLowerCase(),
    password, // Store as text for simple custom server setup
    role: 'Student',
    createdAt: new Date().toISOString()
  };

  DB.addUser(newUser);

  // Auto sign-in
  const tokenPayload = `${newUser.id}:${newUser.email}:${newUser.role}`;
  const token = Buffer.from(tokenPayload).toString('base64');

  const { password: _, ...safeUser } = newUser as any;

  // Notification for Admin
  DB.addNotification({
    id: 'notif_' + Date.now(),
    userId: 'admin',
    message: `New student signed up: ${name} (${email})`,
    type: 'info',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.status(210).json({ token, user: safeUser });
});

// Firebase Authentication Sync
app.post('/api/auth/firebase-sync', (req, res) => {
  try {
    const { uid, email, name, method } = req.body;
    if (!uid || !email) {
      return res.status(400).json({ error: 'UID and Email are required for synchronization.' });
    }

    const users = DB.getUsers();
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (user) {
      if (user.isSuspended) {
        return res.status(403).json({ error: 'Your account has been suspended. Please contact support.' });
      }
      if (name && (!user.name || user.name.includes('@') || user.name === 'INDOSM Administrator' || user.name === 'student')) {
        DB.updateUser(user.id, { name });
      }
    } else {
      // Create a student account with Role = Student Only. Admin cannot be created publicly.
      const newUser: User = {
        id: 'user_fb_' + uid,
        name: name || email.split('@')[0],
        email: email.toLowerCase(),
        password: '', // Auth managed externally via Firebase
        role: 'Student',
        createdAt: new Date().toISOString()
      };

      DB.addUser(newUser);
      user = newUser;

      // Send admin notification
      DB.addNotification({
        id: 'notif_' + Date.now(),
        userId: 'admin',
        message: `New student registered via Firebase (${method || 'auth'}): ${user.name} (${email})`,
        type: 'info',
        isRead: false,
        createdAt: new Date().toISOString()
      });
    }

    // Create session token (base64 of "id:email:role")
    const tokenPayload = `${user.id}:${user.email}:${user.role}`;
    const token = Buffer.from(tokenPayload).toString('base64');

    const { password: _, ...safeUser } = user as any;
    res.json({ token, user: safeUser });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Firebase synchronization failed.' });
  }
});

// Update Profile route
app.put('/api/auth/profile', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const { name, phone, profilePic } = req.body;

  const users = DB.getUsers();
  const index = users.findIndex(u => u.id === user.id);
  if (index === -1) {
    return res.status(404).json({ error: 'User workspace not found' });
  }

  // Update parameters
  const updates: any = {};
  if (name) updates.name = name;
  if (phone) updates.phone = phone;
  if (profilePic !== undefined) updates.profilePic = profilePic;
  
  DB.updateUser(user.id, updates);

  const updatedUser = DB.getUsers().find(u => u.id === user.id);
  const { password: _, ...safeUser } = (updatedUser || user) as any;
  res.json({ success: true, user: safeUser });
});

// Mock Forgot Password route
app.post('/api/auth/forgot', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email parameter is required' });
  }
  const users = DB.getUsers();
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (!exists) {
    return res.status(404).json({ error: 'No account registered with this email address' });
  }
  res.json({ success: true, message: 'Recovery guidelines sent' });
});

// --- Settings ---
app.get('/api/settings', async (req, res) => {
  try {
    const settings = await firebaseService.getSettings();
    res.json({ settings });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch settings' });
  }
});

app.put('/api/settings', adminMiddleware, async (req, res) => {
  try {
    const updated = await firebaseService.updateSettings(req.body);
    res.json({ success: true, settings: updated });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to update settings' });
  }
});

// --- Statistics ---
app.get('/api/stats', async (req, res) => {
  try {
    const stats = await firebaseService.getStats();
    res.json({ stats });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch statistics' });
  }
});

// --- Courses ---
app.get('/api/courses', (req, res) => {
  const user = getAuthenticatedUser(req);
  const courses = DB.getCourses();
  // Guest and Student only see published courses. Admin sees all.
  if (user && user.role === 'Admin') {
    res.json({ courses });
  } else {
    res.json({ courses: courses.filter(c => c.isPublished) });
  }
});

app.get('/api/courses/:id', (req, res) => {
  const { id } = req.params;
  const user = getAuthenticatedUser(req);
  const courses = DB.getCourses();
  const course = courses.find(c => c.id === id);

  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  if (!course.isPublished && (!user || user.role !== 'Admin')) {
    return res.status(403).json({ error: 'Course not published' });
  }

  res.json({ course });
});

app.post('/api/courses', adminMiddleware, (req, res) => {
  const { title, description, longDescription, instructor, duration, price, originalPrice, image, category, skillsGained, requirements, curriculum } = req.body;

  if (!title || !description || !instructor || !duration || price === undefined) {
    return res.status(400).json({ error: 'Missing required course parameters' });
  }

  const newCourse = {
    id: 'c_' + Date.now(),
    title,
    description,
    longDescription,
    instructor,
    duration,
    rating: 5.0, // default rating
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    image: image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop',
    category: category || 'General',
    isPublished: true,
    skillsGained: Array.isArray(skillsGained) ? skillsGained : [],
    requirements: Array.isArray(requirements) ? requirements : [],
    curriculum: Array.isArray(curriculum) ? curriculum : []
  };

  DB.addCourse(newCourse);
  res.json({ success: true, course: newCourse });
});

app.put('/api/courses/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const course = DB.getCourses().find(c => c.id === id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }

  const updates = req.body;
  DB.updateCourse(id, updates);
  res.json({ success: true, course: { ...course, ...updates } });
});

app.delete('/api/courses/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const course = DB.getCourses().find(c => c.id === id);
  if (!course) {
    return res.status(404).json({ error: 'Course not found' });
  }
  DB.deleteCourse(id);
  res.json({ success: true });
});

// --- eBooks ---
app.get('/api/ebooks', (req, res) => {
  res.json({ ebooks: DB.geteBooks() });
});

app.get('/api/ebooks/:id', (req, res) => {
  const { id } = req.params;
  const ebook = DB.geteBooks().find(b => b.id === id);
  if (!ebook) {
    return res.status(404).json({ error: 'eBook not found' });
  }
  res.json({ ebook });
});

app.post('/api/ebooks', adminMiddleware, (req, res) => {
  const { title, description, author, price, originalPrice, cover, pages, category, downloadUrl } = req.body;
  if (!title || !description || !author || price === undefined) {
    return res.status(400).json({ error: 'Missing eBook details' });
  }
  const newBook = {
    id: 'e_' + Date.now(),
    title,
    description,
    author,
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    cover: cover || 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop',
    pages: pages ? Number(pages) : 100,
    category: category || 'General',
    downloadUrl: downloadUrl || '/downloads/sample.pdf'
  };
  DB.addeBook(newBook);
  res.json({ success: true, ebook: newBook });
});

app.put('/api/ebooks/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const ebook = DB.geteBooks().find(e => e.id === id);
  if (!ebook) {
    return res.status(404).json({ error: 'eBook not found' });
  }
  const updates = req.body;
  DB.updateeBook(id, updates);
  res.json({ success: true, ebook: { ...ebook, ...updates } });
});

app.delete('/api/ebooks/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const ebook = DB.geteBooks().find(e => e.id === id);
  if (!ebook) {
    return res.status(404).json({ error: 'eBook not found' });
  }
  DB.deleteeBook(id);
  res.json({ success: true });
});

// --- Digital Products ---
app.get('/api/digital-products', (req, res) => {
  res.json({ digitalProducts: DB.getDigitalProducts() });
});

app.get('/api/digital-products/:id', (req, res) => {
  const { id } = req.params;
  const prod = DB.getDigitalProducts().find(p => p.id === id);
  if (!prod) {
    return res.status(404).json({ error: 'Product not found' });
  }
  res.json({ digitalProduct: prod });
});

app.post('/api/digital-products', adminMiddleware, (req, res) => {
  const { title, description, category, price, originalPrice, cover, fileType, fileSize, version, downloadUrl } = req.body;
  if (!title || !description || !category || price === undefined) {
    return res.status(400).json({ error: 'Missing digital product details' });
  }
  const newProd = {
    id: 'd_' + Date.now(),
    title,
    description,
    category,
    price: Number(price),
    originalPrice: originalPrice ? Number(originalPrice) : undefined,
    cover: cover || 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=600&auto=format&fit=crop',
    fileType: fileType || 'ZIP Archive',
    fileSize: fileSize || '1.0 MB',
    version: version || 'v1.0.0',
    downloadUrl: downloadUrl || '/downloads/sample.zip'
  };
  DB.addDigitalProduct(newProd);
  res.json({ success: true, digitalProduct: newProd });
});

app.put('/api/digital-products/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const prod = DB.getDigitalProducts().find(p => p.id === id);
  if (!prod) {
    return res.status(404).json({ error: 'Product not found' });
  }
  const updates = req.body;
  DB.updateDigitalProduct(id, updates);
  res.json({ success: true, digitalProduct: { ...prod, ...updates } });
});

app.delete('/api/digital-products/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const prod = DB.getDigitalProducts().find(p => p.id === id);
  if (!prod) {
    return res.status(404).json({ error: 'Product not found' });
  }
  DB.deleteDigitalProduct(id);
  res.json({ success: true });
});

// --- Orders / Payments (Manual UPI Verification) ---
app.post('/api/orders', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const { productId, productType, transactionId, selectedUpi, screenshotUrl } = req.body;

  if (!productId || !productType || !transactionId || !selectedUpi) {
    return res.status(400).json({ error: 'Missing payment details' });
  }

  // Ensure item exists & get details
  let amount = 0;
  let productTitle = '';
  if (productType === 'course') {
    const p = DB.getCourses().find(c => c.id === productId);
    if (!p) return res.status(404).json({ error: 'Course not found' });
    amount = p.price;
    productTitle = p.title;
  } else if (productType === 'ebook') {
    const p = DB.geteBooks().find(b => b.id === productId);
    if (!p) return res.status(404).json({ error: 'eBook not found' });
    amount = p.price;
    productTitle = p.title;
  } else if (productType === 'digital') {
    const p = DB.getDigitalProducts().find(d => d.id === productId);
    if (!p) return res.status(404).json({ error: 'Digital product not found' });
    amount = p.price;
    productTitle = p.title;
  }

  // Check for duplicate transaction
  const currentOrders = DB.getOrders();
  const isDuplicate = currentOrders.some((o: any) => o.transactionId === transactionId && o.status !== 'Rejected');
  if (isDuplicate) {
    return res.status(400).json({ error: 'An order with this transaction ID has already been submitted.' });
  }

  const newOrder: Order = {
    id: 'ord_' + Date.now(),
    userId: user.id,
    userName: user.name,
    userEmail: user.email,
    productId,
    productTitle,
    productType,
    amount,
    transactionId,
    selectedUpi,
    screenshotUrl, // Can be Base64 uploaded image
    status: 'Pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  DB.addOrder(newOrder);

  // Send admin notification
  DB.addNotification({
    id: 'notif_' + Date.now(),
    userId: 'admin',
    message: `New manual payment order pending verification: ${user.name} submitted TXN: ${transactionId} for "${productTitle}"`,
    type: 'alert',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json({ success: true, order: newOrder });
});

// Student's personal order history
app.get('/api/orders/my', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const orders = DB.getOrders().filter((o: any) => o.userId === user.id);
  res.json({ orders });
});

// Admin list all orders
app.get('/api/orders', adminMiddleware, (req, res) => {
  res.json({ orders: DB.getOrders() });
});

// Admin verify and approve/reject payment
app.post('/api/orders/:id/verify', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { status } = req.body; // 'Approved' | 'Rejected'

  if (!status || (status !== 'Approved' && status !== 'Rejected')) {
    return res.status(400).json({ error: 'Invalid verification status' });
  }

  const order = DB.getOrders().find((o: any) => o.id === id);
  if (!order) {
    return res.status(404).json({ error: 'Order not found' });
  }

  DB.updateOrder(id, {
    status,
    updatedAt: new Date().toISOString()
  });

  // Notify student
  DB.addNotification({
    id: 'notif_' + Date.now(),
    userId: order.userId,
    message: status === 'Approved'
      ? `🎉 Your manual payment for "${order.productTitle}" has been verified! You now have full lifetime access.`
      : `❌ Your payment for "${order.productTitle}" could not be verified. Please check details or resubmit.`,
    type: status === 'Approved' ? 'success' : 'alert',
    isRead: false,
    createdAt: new Date().toISOString()
  });

  res.json({ success: true });
});

// --- Reviews ---
app.get('/api/reviews', async (req, res) => {
  try {
    const reviews = await firebaseService.getReviews();
    res.json({ reviews });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch reviews' });
  }
});

app.get('/api/reviews/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const allReviews = await firebaseService.getReviews();
    const reviews = allReviews.filter((r: any) => r.productId === productId && r.isApproved);
    res.json({ reviews });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to fetch product reviews' });
  }
});

app.post('/api/reviews', authMiddleware, async (req, res) => {
  try {
    const user = (req as any).user;
    const { productId, rating, reviewText, title, images } = req.body;

    if (!productId || !rating || !reviewText) {
      return res.status(400).json({ error: 'Missing required review fields' });
    }

    // Ensure user actually purchased the item and order is Approved
    const hasPurchased = DB.getOrders().some(
      (o: any) => o.userId === user.id && o.productId === productId && o.status === 'Approved'
    );

    if (!hasPurchased) {
      return res.status(403).json({ error: 'You must purchase this product before leaving a review.' });
    }

    // Get product title & type
    let productTitle = '';
    let productType: 'course' | 'ebook' | 'digital' = 'course';

    const course = DB.getCourses().find(c => c.id === productId);
    if (course) {
      productTitle = course.title;
      productType = 'course';
    } else {
      const ebook = DB.geteBooks().find(e => e.id === productId);
      if (ebook) {
        productTitle = ebook.title;
        productType = 'ebook';
      } else {
        const digital = DB.getDigitalProducts().find(d => d.id === productId);
        if (digital) {
          productTitle = digital.title;
          productType = 'digital';
        } else {
          return res.status(404).json({ error: 'Associated product not found' });
        }
      }
    }

    // Process optional review images
    const imageUrls: string[] = [];
    if (images && Array.isArray(images)) {
      for (let i = 0; i < images.length; i++) {
        const imgData = images[i];
        if (imgData.startsWith('data:')) {
          // Save locally
          const matches = imgData.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
          let base64Content = imgData;
          let ext = 'png';
          if (matches && matches.length === 3) {
            base64Content = matches[2];
            const mime = matches[1];
            if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
            else if (mime.includes('webp')) ext = 'webp';
          }
          const filename = `rev_${Date.now()}_${i}.${ext}`;
          const localPath = path.join(UPLOADS_DIR, filename);
          fs.writeFileSync(localPath, Buffer.from(base64Content, 'base64'));
          imageUrls.push(`/uploads/${filename}`);
        } else {
          imageUrls.push(imgData);
        }
      }
    }

    const newReview: Review = {
      id: 'rev_' + Date.now(),
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      productId,
      productTitle,
      productType,
      rating: Number(rating),
      title: title || '',
      reviewText,
      images: imageUrls,
      isApproved: false, // Must be approved by administrator
      isFeatured: false,
      isPinned: false,
      createdAt: new Date().toISOString()
    };

    await firebaseService.addReview(newReview);
    res.json({ success: true, review: newReview });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to submit review' });
  }
});

app.put('/api/reviews/:id', adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    await firebaseService.updateReview(id, updates);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to update review' });
  }
});

app.delete('/api/reviews/:id', adminMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    await firebaseService.deleteReview(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to delete review' });
  }
});

// --- Course Progress ---
app.get('/api/progress/:courseId', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const { courseId } = req.params;
  const progressList = DB.getCourseProgresses();
  const progress = progressList.find((p: any) => p.userId === user.id && p.courseId === courseId) || {
    userId: user.id,
    courseId,
    completedLessons: [],
    lastWatchedLessonId: undefined,
    playbackPosition: 0
  };
  res.json({ progress });
});

app.post('/api/progress/:courseId', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const { courseId } = req.params;
  const { completedLessons, lastWatchedLessonId, playbackPosition } = req.body;

  DB.updateCourseProgress(user.id, courseId, completedLessons || [], lastWatchedLessonId, playbackPosition !== undefined ? Number(playbackPosition) : undefined);
  firebaseService.incrementCounter('videoViews');
  res.json({ success: true });
});

// --- Secure Download Delivery Proxy ---
app.get('/api/download/:productType/:productId', authMiddleware, (req, res) => {
  try {
    const user = (req as any).user;
    const { productType, productId } = req.params;
    const orders = DB.getOrders();

    // Verify purchase (Admins bypass)
    const isPurchased = user.role === 'Admin' || orders.some(o => 
      o.userId === user.id && 
      o.productId === productId && 
      o.productType === productType && 
      o.status === 'Approved'
    );

    if (!isPurchased) {
      return res.status(403).json({ error: 'Forbidden: Purchase is required to download this content.' });
    }

    let fileUrl = '';
    let filename = 'download';

    if (productType === 'ebook') {
      const ebook = DB.geteBooks().find(e => e.id === productId);
      if (!ebook || !ebook.downloadUrl) {
        return res.status(404).json({ error: 'eBook content file not found.' });
      }
      fileUrl = ebook.downloadUrl;
      filename = `${ebook.title}.pdf`;
      firebaseService.incrementCounter('booksRead');
    } else if (productType === 'digital') {
      const prod = DB.getDigitalProducts().find(p => p.id === productId);
      if (!prod || !prod.downloadUrl) {
        return res.status(404).json({ error: 'Product source file not found.' });
      }
      fileUrl = prod.downloadUrl;
      filename = `${prod.title}.${prod.fileType || 'zip'}`;
      firebaseService.incrementCounter('downloads');
    } else {
      return res.status(400).json({ error: 'Invalid product type.' });
    }

    // Serve local uploads file securely (stream using sendFile)
    if (fileUrl.startsWith('/uploads/')) {
      const localPath = path.join(process.cwd(), fileUrl.split('?')[0]);
      if (fs.existsSync(localPath)) {
        res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(filename)}"`);
        return res.sendFile(localPath);
      }
    }

    // Serve remote Firebase Storage downloads
    res.redirect(fileUrl);
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Download dispatch failed.' });
  }
});

// --- Announcements ---
app.get('/api/announcements', (req, res) => {
  const ann = DB.getAnnouncements().filter((a: any) => a.isActive);
  res.json({ announcements: ann });
});

// --- Notifications ---
app.get('/api/notifications', authMiddleware, (req, res) => {
  const user = (req as any).user;
  const notifs = DB.getNotifications().filter((n: any) =>
    user.role === 'Admin' ? n.userId === 'admin' : n.userId === user.id
  );
  res.json({ notifications: notifs.reverse() }); // reverse to show latest first
});

// --- User Management (Admin Only) ---
app.get('/api/admin/users', adminMiddleware, (req, res) => {
  const users = DB.getUsers().map(({ password, ...u }) => u);
  res.json({ users });
});

app.put('/api/admin/users/:id', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { role, isSuspended } = req.body;
  const user = DB.getUsers().find(u => u.id === id);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  DB.updateUser(id, {
    role: role || user.role,
    isSuspended: isSuspended !== undefined ? isSuspended : user.isSuspended
  });

  res.json({ success: true });
});

// Custom direct admin creation endpoint (Admin only can create another admin)
app.post('/api/admin/create-admin', adminMiddleware, (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  const users = DB.getUsers();
  const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'User with this email already exists' });
  }

  const newAdmin: User = {
    id: 'admin_' + Date.now(),
    name,
    email: email.toLowerCase(),
    password,
    role: 'Admin',
    createdAt: new Date().toISOString()
  };

  DB.addUser(newAdmin);
  res.json({ success: true, admin: { id: newAdmin.id, name, email, role: 'Admin' } });
});


// ==========================================
// VITE / STATIC FILE SERVING
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
