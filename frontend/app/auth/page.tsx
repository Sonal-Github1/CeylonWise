'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';

export default function AuthPage() {
  const [isSignIn, setIsSignIn] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const router = useRouter();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const response = await fetch(
        isSignIn ? '/api/auth/login' : '/api/auth/register',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        },
      );
      const result = await response.json();

      if (!response.ok) {
        setErrorMessage(result.error || 'Unable to authenticate. Please try again.');
        return;
      }

      router.replace('/user');
      router.refresh();
    } catch {
      setErrorMessage('Unable to connect. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FBF9F5] relative flex items-center justify-center px-6 pt-24 pb-12 overflow-hidden">
      
      {/* Ambient Background Decorative Gradients & Blobs (Green & Gold Theme) */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-[#1B3B2B]/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-[#C29B38]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute top-10 left-10 w-[300px] h-[300px] bg-[#2E5A42]/10 rounded-full blur-[90px] pointer-events-none" />

      {/* Auth Card Container */}
      <div className="max-w-md w-full bg-white/80 backdrop-blur-2xl p-8 sm:p-10 rounded-3xl border border-white/60 shadow-2xl relative z-10">
        
        {/* Toggle Header Tabs */}
        <div className="flex bg-gray-100/80 p-1.5 rounded-2xl mb-8 border border-gray-200/50">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setIsSignIn(true);
              setErrorMessage('');
            }}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition ${
              isSignIn 
                ? 'bg-[#1B3B2B] text-white shadow-md' 
                : 'text-gray-500 hover:text-[#1F1714]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setIsSignIn(false);
              setErrorMessage('');
            }}
            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-xl transition ${
              !isSignIn 
                ? 'bg-[#1B3B2B] text-white shadow-md' 
                : 'text-gray-500 hover:text-[#1F1714]'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Title & Subtitle */}
        <div className="text-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-[#1F1714]">
            {isSignIn ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 mt-1.5">
            {isSignIn 
              ? 'Enter your details to manage your Sri Lankan itineraries.' 
              : 'Join CeylonWise to start mapping your next getaway.'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {!isSignIn && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3B2B] mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <UserIcon className="w-4 h-4" />
                </span>
                <input 
                  type="text" 
                  name="name"
                  autoComplete="name"
                  required={!isSignIn}
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#C29B38] bg-white/80 text-sm text-[#1F1714] transition shadow-sm"
                  placeholder="Kurukulasuriya Fernando"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3B2B] mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input 
                type="email" 
                name="email"
                autoComplete="email"
                required 
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#C29B38] bg-white/80 text-sm text-[#1F1714] transition shadow-sm"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#1B3B2B]">
                Password
              </label>
            </div>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input 
                type="password" 
                name="password"
                autoComplete={isSignIn ? 'current-password' : 'new-password'}
                required 
                minLength={isSignIn ? undefined : 8}
                maxLength={128}
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:border-[#C29B38] bg-white/80 text-sm text-[#1F1714] transition shadow-sm"
                placeholder="••••••••"
              />
            </div>
          </div>

          {errorMessage && (
            <p role="alert" className="text-sm text-red-700" aria-live="polite">
              {errorMessage}
            </p>
          )}

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-3.5 bg-[#1B3B2B] hover:bg-[#132a1e] text-white font-semibold rounded-xl transition shadow-lg text-sm mt-4 flex items-center justify-center space-x-2 group cursor-pointer"
          >
            <span>{isSubmitting ? 'Please wait...' : isSignIn ? 'Sign In to Account' : 'Complete Registration'}</span>
            {!isSubmitting && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
          </button>
        </form>

        {/* Footer Switch Prompt */}
        <div className="text-center mt-6 pt-4 border-t border-gray-100">
          <p className="text-xs text-gray-600">
            {isSignIn ? "Don't have an account?" : "Already have an account?"}{' '}
            <button 
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsSignIn(!isSignIn);
                setErrorMessage('');
              }}
              className="text-[#C29B38] font-bold hover:underline ml-1"
            >
              {isSignIn ? 'Sign Up' : 'Sign In'}
            </button>
          </p>
        </div>

      </div>
    </main>
  );
}