import React, { useState, useEffect } from 'react';
import { Mail, Lock, User, Sparkles, AlertCircle, CheckCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { api } from '../services/api';
import { User as UserType } from '../types';
import { auth, googleProvider, isFirebaseConfigured } from '../firebase';
import { WebsiteLogo } from '../hooks/useWebsiteSettings';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile
} from 'firebase/auth';

interface AuthViewProps {
  initialMode: 'login' | 'signup' | 'forgot';
  theme: 'dark' | 'light';
  onAuthSuccess: (user: UserType) => void;
  onNavigate: (view: string) => void;
}

export default function AuthView({
  initialMode,
  theme,
  onAuthSuccess,
  onNavigate
}: AuthViewProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittingGoogle, setSubmittingGoogle] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Sandbox mode states when Firebase is not fully configured or enabled
  const [forceSandbox, setForceSandbox] = useState(() => {
    return localStorage.getItem('indosm_force_sandbox') === 'true';
  });
  const [showFallbackButton, setShowFallbackButton] = useState(false);

  // Sync mode state on prop updates
  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setSuccess(null);
  }, [initialMode]);

  // Read saved email from localStorage for "Remember Me"
  useEffect(() => {
    const savedEmail = localStorage.getItem('indosm_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  // Password strength calculation
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, label: 'No Password', color: 'bg-gray-300 dark:bg-gray-800' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (/[A-Z]/.test(pass) && /[a-z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;

    switch (score) {
      case 1:
        return { score, label: 'Weak', color: 'bg-red-500' };
      case 2:
      case 3:
        return { score, label: 'Medium', color: 'bg-yellow-500' };
      case 4:
        return { score, label: 'Strong', color: 'bg-green-500' };
      default:
        return { score, label: 'Weak', color: 'bg-red-500' };
    }
  };

  const strength = getPasswordStrength(password);

  const handleGoogleSignIn = async () => {
    setError(null);
    setSuccess(null);

    if (!isFirebaseConfigured() || !auth) {
      setError("Firebase keys are not configured yet. Please configure your Firebase environment variables in the settings panel first.");
      return;
    }

    setSubmittingGoogle(true);
    try {
      // Use signInWithPopup as it is highly robust inside this iframe env
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;

      if (!user.email) {
        throw new Error("Unable to retrieve email from Google Account.");
      }

      // Synchronize with database
      const syncedUser = await api.firebaseSync(
        user.uid,
        user.email,
        user.displayName || '',
        'google'
      );

      setSuccess("Successfully connected with Google!");
      
      // Delay transition for pleasant feedback
      setTimeout(() => {
        onAuthSuccess(syncedUser);
      }, 1000);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/configuration-not-found' || (err.message && err.message.includes('auth/configuration-not-found'))) {
        setError("Google Sign-In is not enabled on your Firebase console yet. Please go to your Firebase Console, navigate to 'Authentication' -> 'Sign-in method', and enable the 'Google' provider to activate Google authentication.");
        setShowFallbackButton(true);
      } else {
        setError(err.message || 'Google authentication sequence failed or was aborted.');
      }
    } finally {
      setSubmittingGoogle(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSubmitting(true);

    const cleanEmail = email.trim().toLowerCase();

    // Front-end validations
    if (!cleanEmail) {
      setError('Please provide a valid email address.');
      setSubmitting(false);
      return;
    }

    if (mode !== 'forgot' && password.length < 6) {
      setError('Password must contain at least 6 characters.');
      setSubmitting(false);
      return;
    }

    try {
      if (isFirebaseConfigured() && auth && !forceSandbox) {
        // --- FIREBASE ACTIVE FLOWS ---
        if (mode === 'login') {
          const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
          
          // Sync with local backend
          const syncedUser = await api.firebaseSync(
            credential.user.uid,
            credential.user.email || cleanEmail,
            credential.user.displayName || '',
            'email'
          );

          if (rememberMe) {
            localStorage.setItem('indosm_remembered_email', cleanEmail);
          } else {
            localStorage.removeItem('indosm_remembered_email');
          }

          setSuccess("Welcome back! Loading your student workspace...");
          setTimeout(() => {
            onAuthSuccess(syncedUser);
          }, 1000);

        } else if (mode === 'signup') {
          if (!name.trim()) {
            setError('Please input your academic name to compile student records.');
            setSubmitting(false);
            return;
          }

          const credential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
          
          // Update profile details on Firebase Auth side
          await updateProfile(credential.user, {
            displayName: name.trim()
          });

          // Send verification email
          try {
            await sendEmailVerification(credential.user);
          } catch (verifErr) {
            console.warn("Could not dispatch verification email", verifErr);
          }

          // Sync with local DB backend
          const syncedUser = await api.firebaseSync(
            credential.user.uid,
            cleanEmail,
            name.trim(),
            'email'
          );

          setSuccess("Account compiled! A verification link has been dispatched to your email address.");
          setTimeout(() => {
            onAuthSuccess(syncedUser);
          }, 2500);

        } else {
          // Forgot password flow
          await sendPasswordResetEmail(auth, cleanEmail);
          setSuccess("A recovery link has been dispatched to your academic inbox.");
          setEmail('');
        }
      } else {
        // --- MOCK / FALLBACK LOCAL DB FLOWS (For compilation when keys are missing) ---
        if (mode === 'login') {
          const syncedUser = await api.login(cleanEmail, password);
          
          if (rememberMe) {
            localStorage.setItem('indosm_remembered_email', cleanEmail);
          } else {
            localStorage.removeItem('indosm_remembered_email');
          }

          setSuccess("Welcome back! (Offline Sandbox)");
          setTimeout(() => {
            onAuthSuccess(syncedUser);
          }, 1000);

        } else if (mode === 'signup') {
          if (!name.trim()) {
            setError('Academic name is required to compile student invoice data.');
            setSubmitting(false);
            return;
          }
          const syncedUser = await api.signup(cleanEmail, password, name.trim());
          setSuccess("Account compiled successfully! (Offline Sandbox)");
          setTimeout(() => {
            onAuthSuccess(syncedUser);
          }, 1000);

        } else {
          await api.requestPasswordReset(cleanEmail);
          setSuccess("Reset credentials link simulated to your academic inbox. (Offline Sandbox)");
          setEmail('');
        }
      }
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/configuration-not-found' || (err.message && err.message.includes('auth/configuration-not-found'))) {
        setError("Firebase Sign-In Provider is not enabled on your Firebase console yet. Please go to your Firebase Console, navigate to 'Authentication' -> 'Sign-in method', and enable the 'Email/Password' provider to activate student registration/login.");
        setShowFallbackButton(true);
      } else {
        setError(err.message || 'Authentication sequence failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto px-4 sm:px-6 py-12 md:py-16">
      <div className={`p-8 rounded-3xl border shadow-2xl relative overflow-hidden transition-all duration-300 ${
        theme === 'dark'
          ? 'bg-[#0f1424] border-gray-800'
          : 'bg-white border-gray-100'
      }`}>
        {/* Glowing visual overlay */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600/[0.04] rounded-full blur-xl pointer-events-none" />

        {/* Brand header */}
        <div className="text-center space-y-3 mb-8">
          <div className="flex justify-center">
            <WebsiteLogo size="lg" />
          </div>
          <div>
            <h2 className={`font-display font-extrabold text-xl sm:text-2xl tracking-tight ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
              {mode === 'login' ? 'Welcome back to INDOSM' : mode === 'signup' ? 'Create Student Workspace' : 'Credentials Retrieval'}
            </h2>
            <p className="text-xs font-sans font-medium text-gray-500 mt-1 leading-relaxed">
              {mode === 'login' 
                ? 'Continue matching parameters and learning skills' 
                : mode === 'signup' 
                ? 'Open your lifetime learning account today' 
                : 'Input email to retrieve your password token'
              }
            </p>
          </div>
        </div>

        {/* Sandbox Fallback Mode Banner */}
        {forceSandbox ? (
          <div className="mb-6 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-500 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <div>
                <p className="font-bold">Offline Sandbox Active</p>
                <p className="text-[10px] opacity-90 mt-0.5">Logging in / registering matches database simulated in local browser sandbox. To activate production Firebase services, reconnect from Admin panel.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('indosm_force_sandbox');
                setForceSandbox(false);
                setError(null);
                setSuccess("Switched back to Live Firebase services.");
              }}
              className="w-full py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-500 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
            >
              Switch back to Live Firebase
            </button>
          </div>
        ) : showFallbackButton ? (
          <div className="mb-6 p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-500 text-xs space-y-2 animate-fade-in">
            <div className="flex items-start gap-2">
              <Sparkles className="w-4 h-4 flex-shrink-0 mt-0.5 text-blue-400" />
              <div>
                <p className="font-bold">Alternative Sandbox Login Available</p>
                <p className="text-[10px] opacity-90 mt-0.5">If you haven't enabled Authentication providers in your Firebase Console yet, you can run registration and login on an offline local database.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.setItem('indosm_force_sandbox', 'true');
                setForceSandbox(true);
                setShowFallbackButton(false);
                setError(null);
                setSuccess("Switched to Offline Sandbox Mode successfully.");
              }}
              className="w-full py-1.5 bg-blue-600 text-white hover:bg-blue-500 text-[10px] font-bold rounded-lg transition-all shadow cursor-pointer"
            >
              Activate Offline Sandbox Login
            </button>
          </div>
        ) : null}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <div className="space-y-1.5">
              <label className={`block text-xs font-sans font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                Academic Full Name *
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-500" />
                <input
                  type="text"
                  required
                  placeholder="Your academic name..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-sans font-medium ${
                    theme === 'dark'
                      ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-600'
                      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className={`block text-xs font-sans font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
              Email Address *
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-500" />
              <input
                type="email"
                required
                placeholder="student@domain.com..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`w-full pl-11 pr-4 py-3 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono font-medium ${
                  theme === 'dark'
                    ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-600'
                    : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                }`}
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className={`block text-xs font-sans font-semibold uppercase tracking-wider ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  Security Password *
                </label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[10px] text-blue-500 font-sans font-semibold hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-gray-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  placeholder="At least 6 characters..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`w-full pl-11 pr-11 py-3 rounded-xl text-xs border outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-mono font-medium ${
                    theme === 'dark'
                      ? 'bg-gray-950 border-gray-800 text-white placeholder-gray-600'
                      : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 p-0.5 text-gray-500 hover:text-gray-300 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength indicator for signup */}
              {mode === 'signup' && password.length > 0 && (
                <div className="mt-2 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-sans font-semibold">
                    <span className="text-gray-500">Security Strength:</span>
                    <span className={
                      strength.label === 'Weak' ? 'text-red-500' :
                      strength.label === 'Medium' ? 'text-yellow-500' : 'text-green-500'
                    }>
                      {strength.label}
                    </span>
                  </div>
                  <div className="h-1 w-full bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden flex gap-0.5">
                    <div className={`h-full flex-1 rounded-full ${strength.score >= 1 ? strength.color : 'bg-transparent'}`} />
                    <div className={`h-full flex-1 rounded-full ${strength.score >= 2 ? strength.color : 'bg-transparent'}`} />
                    <div className={`h-full flex-1 rounded-full ${strength.score >= 3 ? strength.color : 'bg-transparent'}`} />
                    <div className={`h-full flex-1 rounded-full ${strength.score >= 4 ? strength.color : 'bg-transparent'}`} />
                  </div>
                </div>
              )}
            </div>
          )}

          {mode === 'login' && (
            <div className="flex items-center gap-2 pt-0.5">
              <input
                type="checkbox"
                id="remember_me"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 text-blue-600 focus:ring-0 cursor-pointer w-4 h-4"
              />
              <label
                htmlFor="remember_me"
                className="text-[11px] text-gray-500 font-sans font-medium cursor-pointer select-none"
              >
                Remember me on this browser
              </label>
            </div>
          )}

          {/* Feedback alerts */}
          {error && (
            <div className="p-3.5 rounded-xl bg-red-500/10 text-red-500 text-xs flex items-start gap-2 border border-red-500/20 font-sans font-medium leading-relaxed">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="p-3.5 rounded-xl bg-green-500/10 text-green-500 dark:text-green-400 text-xs flex items-start gap-2 border border-green-500/20 font-sans font-medium leading-relaxed">
              <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{success}</span>
            </div>
          )}

          {/* Submit Trigger */}
          <button
            type="submit"
            disabled={submitting || submittingGoogle}
            className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-sans font-semibold text-sm rounded-xl shadow-lg shadow-blue-600/10 hover:shadow-blue-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-40 active:scale-[0.98] mt-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {mode === 'login' ? 'Login' : mode === 'signup' ? 'Create Account' : 'Retrieve Credentials'}
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider & Google Login option */}
        {mode !== 'forgot' && (
          <div className="space-y-4 my-6">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-200 dark:border-gray-800"></div>
              <span className="flex-shrink mx-4 text-gray-500 text-[10px] uppercase font-sans font-semibold tracking-wider">or sign in with</span>
              <div className="flex-grow border-t border-gray-200 dark:border-gray-800"></div>
            </div>

            {/* Official Google button */}
            <button
              type="button"
              disabled={submitting || submittingGoogle}
              onClick={handleGoogleSignIn}
              className={`w-full py-3 px-4 rounded-xl border-2 transition-all flex items-center justify-center gap-2.5 font-sans font-semibold text-xs uppercase tracking-wider active:scale-[0.98] cursor-pointer ${
                theme === 'dark'
                  ? 'border-blue-500/20 text-blue-400 hover:bg-blue-500/5 hover:border-blue-500'
                  : 'border-blue-200 text-blue-600 hover:bg-blue-50/5 hover:border-blue-500'
              }`}
            >
              {submittingGoogle ? (
                <span className="w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />
              ) : (
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 flex items-center justify-center font-display font-black text-xs bg-gradient-to-tr from-blue-500 via-red-500 to-yellow-500 text-white rounded-md">
                    G
                  </span>
                  <span>Continue with Google</span>
                </div>
              )}
            </button>
          </div>
        )}

        <hr className={`my-5 ${theme === 'dark' ? 'border-gray-800' : 'border-gray-100'}`} />

        {/* Footer links to switch mode */}
        <div className="text-center text-xs font-sans">
          {mode === 'login' ? (
            <p className="text-gray-500 font-medium">
              New to our platform?{' '}
              <button
                onClick={() => {
                  setMode('signup');
                  setError(null);
                  setSuccess(null);
                }}
                className="text-blue-500 font-semibold hover:underline"
              >
                Sign up free
              </button>
            </p>
          ) : mode === 'signup' ? (
            <p className="text-gray-500 font-medium">
              Already registered?{' '}
              <button
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccess(null);
                }}
                className="text-blue-500 font-semibold hover:underline"
              >
                Login here
              </button>
            </p>
          ) : (
            <p className="text-gray-500 font-medium">
              Remembered your credentials?{' '}
              <button
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setSuccess(null);
                }}
                className="text-blue-500 font-semibold hover:underline"
              >
                Back to Login
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
