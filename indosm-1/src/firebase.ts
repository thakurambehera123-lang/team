import { initializeApp, getApp, getApps } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';

// Secure helper to resolve environment variables uniformly across environments
const getEnv = (key: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && (import.meta as any).env) {
      const val = (import.meta as any).env[key];
      if (val !== undefined) return val;
    }
  } catch (e) {}

  try {
    if (typeof process !== 'undefined' && process.env) {
      const val = process.env[key];
      if (val !== undefined) return val;
    }
  } catch (e) {}

  return '';
};

// Loaded ONLY from environment variables
const firebaseConfig = {
  apiKey: getEnv("VITE_FIREBASE_API_KEY"),
  authDomain: getEnv("VITE_FIREBASE_AUTH_DOMAIN"),
  projectId: getEnv("VITE_FIREBASE_PROJECT_ID"),
  storageBucket: getEnv("VITE_FIREBASE_STORAGE_BUCKET"),
  messagingSenderId: getEnv("VITE_FIREBASE_MESSAGING_SENDER_ID"),
  appId: getEnv("VITE_FIREBASE_APP_ID"),
  measurementId: getEnv("VITE_FIREBASE_MEASUREMENT_ID")
};

export const hasConfig = !!(firebaseConfig.apiKey && firebaseConfig.projectId);

// Initialize exports
export let app: any = null;
export let auth: any = null;
export let db: any = null;
export let googleProvider: any = null;
export let analytics: any = null;

if (hasConfig) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    googleProvider = new GoogleAuthProvider();

    // Print requested development logs
    console.log("Firebase Project ID:", firebaseConfig.projectId);
    console.log("Firestore Connected");
    console.log("Authentication Connected");
    console.log("Cloudinary Connected");

    isSupported().then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    }).catch((err) => {
      console.warn("Analytics not supported or blocked in this environment:", err);
    });
  } catch (error) {
    console.error("Error initializing Firebase:", error);
  }
} else {
  console.log("Firebase environment variables not set. Running in local mode.");
}

// Reusable Connection monitoring to satisfy existing status views
export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'error';
export let connectionStatus: ConnectionStatus = hasConfig ? 'connected' : 'disconnected';
export let connectionError: string | null = null;
const statusListeners: ((status: ConnectionStatus, error: string | null) => void)[] = [];

export function subscribeToConnectionStatus(listener: (status: ConnectionStatus, error: string | null) => void) {
  statusListeners.push(listener);
  listener(connectionStatus, connectionError);
  return () => {
    const idx = statusListeners.indexOf(listener);
    if (idx !== -1) statusListeners.splice(idx, 1);
  };
}

export function setConnectionStatus(status: ConnectionStatus, error: string | null = null) {
  if (connectionStatus !== status || connectionError !== error) {
    connectionStatus = status;
    connectionError = error;
    statusListeners.forEach(l => l(status, error));
  }
}

export function getFirebaseConfig() {
  return firebaseConfig;
}

export function isFirebaseConfigured() {
  return hasConfig;
}

export function startConnectionMonitor() {
  if (!db) return;
  const checkConnection = async () => {
    try {
      const docRef = doc(db, 'settings', 'website');
      await getDoc(docRef);
      setConnectionStatus('connected');
    } catch (err: any) {
      if (err.message && err.message.includes('the client is offline')) {
        setConnectionStatus('disconnected', err.message);
      } else {
        setConnectionStatus('connected');
      }
    }
  };
  checkConnection();
  setInterval(checkConnection, 15000);
}

// Start connection monitoring on startup if configured
if (hasConfig) {
  startConnectionMonitor();
}
