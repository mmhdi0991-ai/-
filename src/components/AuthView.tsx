import React, { useState } from 'react';
import { Mail, Lock, Shield, Eye, EyeOff, Check, ArrowRight, User } from 'lucide-react';
import { ApiService } from '../services/api';
import { UserProfile } from '../types';

interface AuthProps {
  onLoginSuccess: (token: string, profile: UserProfile) => void;
}

export default function AuthView({ onLoginSuccess }: AuthProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!email || (!isForgotPassword && !password)) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      if (isForgotPassword) {
        await ApiService.forgotPassword(email);
        setSuccessMsg(`Reset link dispatched successfully to ${email}.`);
        setTimeout(() => setIsForgotPassword(false), 3000);
      } else if (isSignUp) {
        // Mock register: use login api with a short delay
        const authData = await ApiService.login(email, password, rememberMe);
        const customProfile: UserProfile = {
          name: name || 'Nova User',
          email: email,
          avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&h=256&fit=crop',
          plan: 'Standard Tier'
        };
        onLoginSuccess(authData.token, customProfile);
      } else {
        const authData = await ApiService.login(email, password, rememberMe);
        onLoginSuccess(authData.token, authData.profile);
      }
    } catch (err: any) {
      setError(err.message || 'An authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setLoading(true);
    try {
      const authData = await ApiService.googleAuth();
      onLoginSuccess(authData.token, authData.profile);
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full justify-between p-6 overflow-y-auto select-none font-sans bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
      
      {/* Brand Header */}
      <div className="flex flex-col items-center text-center pt-8">
        <div className="w-14 h-14 bg-black dark:bg-white rounded-2xl flex items-center justify-center shadow-lg transform rotate-6 mb-4 border border-gray-800 dark:border-gray-200">
          <Shield className="w-7 h-7 text-white dark:text-black" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
          Nova Assistant
        </h1>
        <p className="text-sm mt-2 text-gray-500 dark:text-gray-400 max-w-[250px]">
          {isForgotPassword 
            ? "Enter your email to restore credentials"
            : isSignUp 
              ? "Establish your credentials to begin automations"
              : "Sign in to connect n8n automations"}
        </p>
      </div>

      {/* Main Forms Card */}
      <div className="w-full bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm my-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {error && (
            <div className="p-3.5 text-xs bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-100 dark:border-rose-900/50">
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 text-xs bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 rounded-xl border border-emerald-100 dark:border-emerald-900/50">
              {successMsg}
            </div>
          )}

          {isSignUp && !isForgotPassword && (
            <div className="space-y-1">
              <label className="text-xs font-medium text-gray-400 dark:text-gray-500">FULL NAME</label>
              <div className="relative">
                <User className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Glyph Szadh"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 text-sm pl-11 pr-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 transition"
                  required
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-medium text-gray-400 dark:text-gray-500">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="glyhszadh@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 dark:bg-gray-800/50 text-sm pl-11 pr-4 py-3 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 transition"
                required
              />
            </div>
          </div>

          {!isForgotPassword && (
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-gray-400 dark:text-gray-500">PASSWORD</label>
                {!isSignUp && (
                  <button
                    type="button"
                    onClick={() => setIsForgotPassword(true)}
                    className="text-xs font-medium text-gray-400 hover:text-gray-900 dark:hover:text-white transition"
                  >
                    Forgot?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3.5 w-4 h-4 text-gray-400" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-800/50 text-sm pl-11 pr-11 py-3 rounded-xl border border-gray-100 dark:border-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-gray-300 dark:focus:ring-gray-700 transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          )}

          {!isForgotPassword && (
            <div className="flex items-center justify-between pt-1 pb-2">
              <label className="flex items-center space-x-2.5 cursor-pointer text-xs text-gray-500 dark:text-gray-400">
                <div 
                  onClick={() => setRememberMe(!rememberMe)}
                  className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors ${
                    rememberMe 
                      ? 'bg-black border-black dark:bg-white dark:border-white' 
                      : 'border-gray-300 dark:border-gray-700 bg-transparent'
                  }`}
                >
                  {rememberMe && <Check className="w-3 h-3 text-white dark:text-black stroke-[3px]" />}
                </div>
                <span>Remember me</span>
              </label>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-black dark:bg-white hover:bg-gray-900 dark:hover:bg-gray-100 text-white dark:text-black py-3.5 rounded-xl font-medium text-sm flex items-center justify-center space-x-2 shadow-sm transition disabled:opacity-50"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white dark:border-black border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>{isForgotPassword ? 'Send Reset Link' : isSignUp ? 'Create Account' : 'Sign In'}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {!isForgotPassword && (
          <div className="mt-4">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-100 dark:border-gray-800"></div>
              <span className="flex-shrink mx-4 text-gray-400 text-[10px] tracking-wider uppercase font-semibold">Or continue with</span>
              <div className="flex-grow border-t border-gray-100 dark:border-gray-800"></div>
            </div>

            <button
              onClick={handleGoogleSignIn}
              type="button"
              className="w-full mt-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 border border-gray-100 dark:border-gray-800 text-gray-700 dark:text-gray-300 py-3 rounded-xl text-sm font-medium flex items-center justify-center space-x-2.5 transition"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Google SSO</span>
            </button>
          </div>
        )}
      </div>

      {/* Switch auth mode footer */}
      <div className="text-center pb-4 text-xs">
        {isForgotPassword ? (
          <button
            onClick={() => setIsForgotPassword(false)}
            className="text-gray-500 hover:text-black dark:hover:text-white font-medium"
          >
            Back to login screen
          </button>
        ) : (
          <p className="text-gray-400">
            {isSignUp ? "Already have an account?" : "New to Nova AI?"}{' '}
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-black dark:text-white font-semibold hover:underline"
            >
              {isSignUp ? "Sign In" : "Create Account"}
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
