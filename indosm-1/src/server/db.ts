import fs from 'fs';
import path from 'path';
import { User, Course, eBook, DigitalProduct, Order, Review, WebsiteSettings, Notification, Announcement, CourseProgress } from '../types';

// Let's store the database file in a data directory in the workspace root
const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Ensure data directory and file exist
function initializeDB() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(DB_FILE)) {
    const defaultData = getInitialSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
  } else {
    // If database exists, verify admin user exists. If not, seed admin user.
    try {
      const current = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
      const adminExists = current.users.some((u: any) => u.email === 'thakurambehera123@gmail.com');
      if (!adminExists) {
        current.users.push({
          id: 'admin_1',
          name: 'INDOSM Administrator',
          email: 'thakurambehera123@gmail.com',
          password: 'adminpassword', // Simple text password or hashed (let's keep simple and hash on signup)
          role: 'Admin',
          createdAt: new Date().toISOString()
        });
        fs.writeFileSync(DB_FILE, JSON.stringify(current, null, 2), 'utf-8');
      }
    } catch (e) {
      // Re-seed if corrupted
      const defaultData = getInitialSeedData();
      fs.writeFileSync(DB_FILE, JSON.stringify(defaultData, null, 2), 'utf-8');
    }
  }
}

function getInitialSeedData() {
  const users: User[] = [
    {
      id: 'admin_1',
      name: 'INDOSM Administrator',
      email: 'thakurambehera123@gmail.com',
      password: 'adminpassword', // password is adminpassword
      role: 'Admin',
      createdAt: new Date().toISOString()
    },
    {
      id: 'student_1',
      name: 'Amrit Behera',
      email: 'student@indosm.com',
      password: 'studentpassword', // password is studentpassword
      role: 'Student',
      createdAt: new Date().toISOString()
    }
  ];

  const courses: Course[] = [
    {
      id: 'c_1',
      title: 'ChatGPT & Prompt Engineering Masterclass',
      description: 'Master advanced prompt engineering techniques, custom GPTs, and automate your workflows using ChatGPT.',
      longDescription: 'Go from basic queries to complex workflows, multi-shot prompting, custom GPT actions, and AI automation. This course is carefully crafted for students and working professionals looking to multiply their daily productivity by 10x using ChatGPT.',
      instructor: 'Pranjal Sen',
      duration: '8 Hours',
      rating: 4.8,
      price: 299,
      originalPrice: 1999,
      image: 'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=600&auto=format&fit=crop&q=80',
      category: 'AI & Automation',
      isPublished: true,
      skillsGained: ['System Prompting', 'Few-Shot Chain of Thought', 'Custom GPTs Builder', 'API Automation'],
      requirements: ['No prior programming experience required', 'A free or plus ChatGPT account'],
      curriculum: [
        { id: 'c1_l1', title: 'Introduction to Generative AI & Large Language Models', duration: '12 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Understand the fundamental architecture of modern LLMs.' },
        { id: 'c1_l2', title: 'The Anatomy of a Perfect Prompt: Context, Instruction & Format', duration: '20 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Deconstruct prompts into core components to get perfect replies.' },
        { id: 'c1_l3', title: 'Few-Shot Prompting and Chain of Thought Reasoning', duration: '25 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Train ChatGPT with custom examples and force logical reasoning steps.' },
        { id: 'c1_l4', title: 'Building Custom GPTs for Specific Tasks', duration: '35 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Design, configure, and publish your own custom ChatGPT instances.' }
      ]
    },
    {
      id: 'c_2',
      title: 'Claude AI Masterclass: From Beginner to Advanced',
      description: 'Unlock Claude 3.5 Sonnet for advanced engineering, artifact design, and structural coding.',
      longDescription: 'Claude 3.5 Sonnet has revolutionized software creation and data analysis. This masterclass focuses on how students can design full functional systems, debug complex errors, write robust academic articles, and manipulate data with Claude Artifacts.',
      instructor: 'Nikhil Mohanty',
      duration: '10 Hours',
      rating: 4.9,
      price: 399,
      originalPrice: 2499,
      image: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=600&auto=format&fit=crop&q=80',
      category: 'AI & Automation',
      isPublished: true,
      skillsGained: ['Claude Artifacts Design', 'Complex System Debugging', 'Structural Prompt Files', 'Prompt Pack Customization'],
      requirements: ['Basic computer usage', 'Access to Claude.ai'],
      curriculum: [
        { id: 'c2_l1', title: 'Why Claude is Different: Tone, Nuance, and Precision', duration: '15 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Compare Claude with other models and understand its strengths.' },
        { id: 'c2_l2', title: 'Interactive Coding with Claude Artifacts', duration: '30 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Create clean interactive single-page dashboards entirely via Claude.' },
        { id: 'c2_l3', title: 'Structural Writing and Research Assistance', duration: '25 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Use Claude to organize research papers, drafts, and structure arguments.' }
      ]
    },
    {
      id: 'c_3',
      title: 'Gemini AI Masterclass: Building Smart Apps',
      description: 'Leverage the power of Gemini 2.5 Flash and Pro to construct multimodal software applications.',
      longDescription: 'Learn how to connect with Gemini API server-side, parse audio/video files directly, and build intelligent features with extreme performance. Ideal for college students wanting to add genuine AI credentials to their resumes.',
      instructor: 'Sanjeev Behera',
      duration: '12 Hours',
      rating: 4.7,
      price: 349,
      originalPrice: 1999,
      image: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?w=600&auto=format&fit=crop&q=80',
      category: 'AI & Automation',
      isPublished: true,
      skillsGained: ['Gemini API Integration', 'Multimodal Parsing (Audio/Video)', 'Function Calling / Tool Use', 'AI Agentic Loops'],
      requirements: ['Basic JavaScript or Python is highly recommended'],
      curriculum: [
        { id: 'c3_l1', title: 'Introduction to Gemini and Google Gen AI SDK', duration: '18 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Set up your environment and authenticate with Gemini API.' },
        { id: 'c3_l2', title: 'Handling Multimodal Inputs: Images, PDF and Video Parsing', duration: '28 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Learn how to pass media files straight into Gemini models.' },
        { id: 'c3_l3', title: 'Function Calling: Teaching Gemini to Use External APIs', duration: '32 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Enable Gemini to pull live weather, search databases, and call backend endpoints.' }
      ]
    },
    {
      id: 'c_4',
      title: 'Robotics & Arduino Embedded Systems',
      description: 'Hands-on training in electronics, microcontrollers, sensors, and building your first autonomous robot.',
      longDescription: 'Get your hands dirty with actual hardware! This course teaches basic circuit design, breadboarding, microcontrollers (Arduino), motor drivers, wireless communication (Bluetooth/Wi-Fi), and autonomous robot navigation systems. Perfect for electronics and mechanical engineering students.',
      instructor: 'Prof. Amrit Behera',
      duration: '15 Hours',
      rating: 4.9,
      price: 599,
      originalPrice: 3999,
      image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&auto=format&fit=crop&q=80',
      category: 'Electronics & Robotics',
      isPublished: true,
      skillsGained: ['Circuit Schematic Design', 'Arduino C++ Embedded Code', 'Sensor Integration (Ultrasonic, IR)', 'PWM Motor Controls'],
      requirements: ['No prior hardware knowledge needed', 'An Arduino starter kit is recommended but simulator resources are provided'],
      curriculum: [
        { id: 'c4_l1', title: 'Electronics Basics: Voltage, Current, Resistance & Breadboards', duration: '20 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Understand basic component interactions and electric loops.' },
        { id: 'c4_l2', title: 'Meet the Arduino Microcontroller and IDE setup', duration: '25 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Write, compile, and upload your very first blink sketch.' },
        { id: 'c4_l3', title: 'Interfacing Sensors: Ultrasonic Distance Sensor and IR sensors', duration: '30 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Write logic to sense surroundings and measure distances in real time.' },
        { id: 'c4_l4', title: 'Motor Drivers and Autonomous Obstacle Avoiding Robot', duration: '45 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Combine motor driver logic and sensors to make a self-navigating hardware rover.' }
      ]
    },
    {
      id: 'c_5',
      title: 'Python Core & Practical Projects',
      description: 'Comprehensive Python programming designed for students to crack academic and job interviews.',
      longDescription: 'Master the absolute fundamentals of Python (data structures, loops, functions, OOP) and build 10+ automation and analysis projects. Designed strictly to help school, college, and university students secure outstanding grades and stellar programming fundamentals.',
      instructor: 'Pranjal Sen',
      duration: '14 Hours',
      rating: 4.8,
      price: 499,
      originalPrice: 2999,
      image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&auto=format&fit=crop&q=80',
      category: 'Programming & Web Dev',
      isPublished: true,
      skillsGained: ['Core Python Syntax', 'Object-Oriented Programming', 'File I/O and OS Modules', 'API Scraping & Pandas Basics'],
      requirements: ['A computer (Mac, Windows, Linux)'],
      curriculum: [
        { id: 'c5_l1', title: 'Getting Started: Installing Python & VS Code', duration: '15 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Configure your environment and verify shell paths.' },
        { id: 'c5_l2', title: 'Variables, Conditionals, and Data Types', duration: '25 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Explore integers, lists, strings, sets, and dictionaries.' },
        { id: 'c5_l3', title: 'Writing Reusable Logic: Functions and Modules', duration: '30 mins', videoUrl: 'https://www.youtube.com/embed/aircAruvnKk', description: 'Clean up repeated code and learn scope hierarchy.' }
      ]
    }
  ];

  const ebooks: eBook[] = [
    {
      id: 'e_1',
      title: 'The Ultimate AI Prompt Handbook',
      description: '1,000+ optimized structural prompts for assignments, complex study notes generation, exam revision, and research.',
      author: 'Pranjal Sen',
      price: 99,
      originalPrice: 499,
      cover: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
      pages: 120,
      category: 'AI & Study Guides',
      downloadUrl: '/downloads/ai_prompt_handbook.pdf'
    },
    {
      id: 'e_2',
      title: 'Cracking Interview Preparation: Engineering Q&A Handbook',
      description: 'The definitive compilation of core electronics, electrical, and computer science interview questions.',
      author: 'Nikhil Mohanty',
      price: 149,
      originalPrice: 799,
      cover: 'https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&auto=format&fit=crop&q=80',
      pages: 210,
      category: 'Career Placement',
      downloadUrl: '/downloads/interview_prep_handbook.pdf'
    },
    {
      id: 'e_3',
      title: 'Robotics & Arduino Step-by-Step Circuit Guide',
      description: 'Full schematic blueprint book detailing 25+ real-world IoT and electronics hardware setups.',
      author: 'Prof. Amrit Behera',
      price: 129,
      originalPrice: 599,
      cover: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=600&auto=format&fit=crop&q=80',
      pages: 145,
      category: 'Electronics & Hardware',
      downloadUrl: '/downloads/arduino_circuit_guide.pdf'
    }
  ];

  const digitalProducts: DigitalProduct[] = [
    {
      id: 'd_1',
      title: 'Full-Stack Next.js 15 Tailwind Starter Boilerplate',
      description: 'The absolute best boilerplate equipped with authenticated routing, pre-designed templates, and optimal folder hierarchy.',
      category: 'Source Code',
      price: 199,
      originalPrice: 999,
      cover: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?w=600&auto=format&fit=crop&q=80',
      fileType: 'ZIP Archive',
      fileSize: '4.8 MB',
      version: 'v1.4.2',
      downloadUrl: '/downloads/nextjs_starter_boilerplate.zip'
    },
    {
      id: 'd_2',
      title: '10,000+ Developer Prompts for GPT-4 & Claude 3.5',
      description: 'The highest-rated Prompt Pack for automated code generation, complex refactoring, test suite coverage, and CSS engineering.',
      category: 'Prompt Pack',
      price: 79,
      originalPrice: 399,
      cover: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=600&auto=format&fit=crop&q=80',
      fileType: 'TXT/JSON File',
      fileSize: '1.2 MB',
      version: 'v2.1.0',
      downloadUrl: '/downloads/10k_developer_prompts.zip'
    },
    {
      id: 'd_3',
      title: 'BTech Electronics & Embedded Systems Comprehensive Notes',
      description: 'Class notes, exam summaries, solved numericals, and model papers covering major university syllabus standards.',
      category: 'Study Notes',
      price: 49,
      originalPrice: 249,
      cover: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&auto=format&fit=crop&q=80',
      fileType: 'PDF Document',
      fileSize: '18.4 MB',
      version: 'v1.0.0',
      downloadUrl: '/downloads/embedded_systems_notes.pdf'
    }
  ];

  const orders: Order[] = [
    {
      id: 'o_demo1',
      userId: 'student_1',
      userName: 'Amrit Behera',
      userEmail: 'student@indosm.com',
      productId: 'c_1',
      productTitle: 'ChatGPT & Prompt Engineering Masterclass',
      productType: 'course',
      amount: 299,
      transactionId: 'TXN918273645',
      selectedUpi: '8144249324@fam',
      status: 'Approved',
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
      updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const reviews: Review[] = [
    {
      id: 'r_1',
      userId: 'student_1',
      userName: 'Amrit Behera',
      userEmail: 'student@indosm.com',
      productId: 'c_1',
      productTitle: 'ChatGPT & Prompt Engineering Masterclass',
      productType: 'course',
      rating: 5,
      title: 'Outstanding masterclass!',
      reviewText: 'The explanation on custom GPT actions and multi-prompt patterns is worth ten times the price. Prof. Amrit explained everything with real projects.',
      isApproved: true,
      isFeatured: true,
      isPinned: true,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      id: 'r_2',
      userId: 'student_2',
      userName: 'Sneha Mohapatra',
      userEmail: 'sneha@indosm.com',
      productId: 'e_1',
      productTitle: 'Robotics & Hardware Rover Blueprint Guide',
      productType: 'ebook',
      rating: 5,
      title: 'Incredibly detailed rover notes',
      reviewText: 'This eBook is exceptionally clear. The schematic diagrams are premium quality, and the Arduino sketches run perfectly. Definitely recommended for engineering freshmen!',
      isApproved: true,
      isFeatured: true,
      isPinned: false,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    }
  ];

  const websiteSettings: WebsiteSettings = {
    name: 'INDOSM',
    tagline: 'Learn Together • Build Together • Develop Together',
    upi1: '8144249324@fam',
    upi2: 'chandrasekharbehera@fam',
    qr1: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=8144249324@fam&pn=INDOSM_Education',
    qr2: 'https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=chandrasekharbehera@fam&pn=INDOSM_Education',
    contactEmail: 'indosm.com@gmail.com',
    phone: '',
    footerText: 'INDOSM is a premium educational platform built strictly for students. Offering high-quality, practical training in AI tools, programming, and core robotics. All rights reserved.'
  };

  const notifications: Notification[] = [
    {
      id: 'n_1',
      userId: 'admin',
      message: 'New user student@indosm.com signed up.',
      type: 'info',
      isRead: false,
      createdAt: new Date().toISOString()
    }
  ];

  const announcements: Announcement[] = [
    {
      id: 'a_1',
      message: '🎉 Welcome to INDOSM! Get lifetime access to high-quality education courses, eBooks & Prompt packs at unbeatable prices.',
      isActive: true,
      createdAt: new Date().toISOString()
    }
  ];

  const courseProgresses: CourseProgress[] = [
    {
      userId: 'student_1',
      courseId: 'c_1',
      completedLessons: ['c1_l1'],
      lastWatchedLessonId: 'c1_l1'
    }
  ];

  return {
    users,
    courses,
    ebooks,
    digitalProducts,
    orders,
    reviews,
    websiteSettings,
    notifications,
    announcements,
    courseProgresses
  };
}

// Low-level helper to load and save database
export function readDB(): any {
  initializeDB();
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    console.error("Error reading database", e);
    return getInitialSeedData();
  }
}

export function writeDB(data: any): void {
  initializeDB();
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error("Error writing database", e);
  }
}

// High-level API database methods
export const DB = {
  getUsers: (): User[] => readDB().users,
  addUser: (user: User) => {
    const db = readDB();
    db.users.push(user);
    writeDB(db);
  },
  updateUser: (id: string, updates: Partial<User>) => {
    const db = readDB();
    const idx = db.users.findIndex((u: any) => u.id === id);
    if (idx !== -1) {
      db.users[idx] = { ...db.users[idx], ...updates };
      writeDB(db);
    }
  },
  getCourses: (): Course[] => readDB().courses,
  addCourse: (course: Course) => {
    const db = readDB();
    db.courses.push(course);
    writeDB(db);
  },
  updateCourse: (id: string, updates: Partial<Course>) => {
    const db = readDB();
    const idx = db.courses.findIndex((c: any) => c.id === id);
    if (idx !== -1) {
      db.courses[idx] = { ...db.courses[idx], ...updates };
      writeDB(db);
    }
  },
  deleteCourse: (id: string) => {
    const db = readDB();
    db.courses = db.courses.filter((c: any) => c.id !== id);
    writeDB(db);
  },
  geteBooks: (): eBook[] => readDB().ebooks,
  addeBook: (ebook: eBook) => {
    const db = readDB();
    db.ebooks.push(ebook);
    writeDB(db);
  },
  updateeBook: (id: string, updates: Partial<eBook>) => {
    const db = readDB();
    const idx = db.ebooks.findIndex((e: any) => e.id === id);
    if (idx !== -1) {
      db.ebooks[idx] = { ...db.ebooks[idx], ...updates };
      writeDB(db);
    }
  },
  deleteeBook: (id: string) => {
    const db = readDB();
    db.ebooks = db.ebooks.filter((e: any) => e.id !== id);
    writeDB(db);
  },
  getDigitalProducts: (): DigitalProduct[] => readDB().digitalProducts,
  addDigitalProduct: (prod: DigitalProduct) => {
    const db = readDB();
    db.digitalProducts.push(prod);
    writeDB(db);
  },
  updateDigitalProduct: (id: string, updates: Partial<DigitalProduct>) => {
    const db = readDB();
    const idx = db.digitalProducts.findIndex((p: any) => p.id === id);
    if (idx !== -1) {
      db.digitalProducts[idx] = { ...db.digitalProducts[idx], ...updates };
      writeDB(db);
    }
  },
  deleteDigitalProduct: (id: string) => {
    const db = readDB();
    db.digitalProducts = db.digitalProducts.filter((p: any) => p.id !== id);
    writeDB(db);
  },
  getOrders: (): Order[] => readDB().orders,
  addOrder: (order: Order) => {
    const db = readDB();
    db.orders.push(order);
    writeDB(db);
  },
  updateOrder: (id: string, updates: Partial<Order>) => {
    const db = readDB();
    const idx = db.orders.findIndex((o: any) => o.id === id);
    if (idx !== -1) {
      db.orders[idx] = { ...db.orders[idx], ...updates };
      writeDB(db);
    }
  },
  getReviews: (): Review[] => readDB().reviews,
  addReview: (review: Review) => {
    const db = readDB();
    db.reviews.push(review);
    writeDB(db);
  },
  updateReview: (id: string, updates: Partial<Review>) => {
    const db = readDB();
    const idx = db.reviews.findIndex((r: any) => r.id === id);
    if (idx !== -1) {
      db.reviews[idx] = { ...db.reviews[idx], ...updates };
      writeDB(db);
    }
  },
  getSettings: (): WebsiteSettings => readDB().websiteSettings,
  updateSettings: (settings: Partial<WebsiteSettings>) => {
    const db = readDB();
    db.websiteSettings = { ...db.websiteSettings, ...settings };
    writeDB(db);
  },
  getAnnouncements: (): Announcement[] => readDB().announcements,
  addAnnouncement: (ann: Announcement) => {
    const db = readDB();
    db.announcements.push(ann);
    writeDB(db);
  },
  updateAnnouncement: (id: string, updates: Partial<Announcement>) => {
    const db = readDB();
    const idx = db.announcements.findIndex((a: any) => a.id === id);
    if (idx !== -1) {
      db.announcements[idx] = { ...db.announcements[idx], ...updates };
      writeDB(db);
    }
  },
  getNotifications: (): Notification[] => readDB().notifications,
  addNotification: (notif: Notification) => {
    const db = readDB();
    db.notifications.push(notif);
    writeDB(db);
  },
  clearNotifications: () => {
    const db = readDB();
    db.notifications = [];
    writeDB(db);
  },
  getCourseProgresses: (): CourseProgress[] => readDB().courseProgresses,
  updateCourseProgress: (userId: string, courseId: string, completedLessons: string[], lastWatchedLessonId?: string, playbackPosition?: number) => {
    const db = readDB();
    const idx = db.courseProgresses.findIndex((p: any) => p.userId === userId && p.courseId === courseId);
    if (idx !== -1) {
      db.courseProgresses[idx].completedLessons = completedLessons;
      if (lastWatchedLessonId) {
        db.courseProgresses[idx].lastWatchedLessonId = lastWatchedLessonId;
      }
      if (playbackPosition !== undefined) {
        db.courseProgresses[idx].playbackPosition = playbackPosition;
      }
    } else {
      db.courseProgresses.push({
        userId,
        courseId,
        completedLessons,
        lastWatchedLessonId,
        playbackPosition
      });
    }
    writeDB(db);
  }
};
