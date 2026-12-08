'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { User, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface NavbarProps {
  onOpenSearch?: () => void;
}

export default function Navbar({ onOpenSearch }: NavbarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string } | null>(null);
  const [authStatus, setAuthStatus] = useState<'loading' | 'ready' | 'error'>('loading');

  useEffect(() => {
    let active = true;

    fetch('/api/auth/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('Unable to load session.');
        }
        const result = await response.json();
        if (active) {
          setCurrentUser(result.user);
          setAuthStatus('ready');
        }
      })
      .catch(() => {
        if (active) {
          setAuthStatus('error');
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleProfileClick = () => {
    router.push(currentUser ? '/user' : '/auth');
  };

  const handleSignOut = async () => {
    try {
      const response = await fetch('/api/auth/session', { method: 'DELETE' });
      if (!response.ok) {
        throw new Error('Unable to sign out.');
      }
      setCurrentUser(null);
      setIsMenuOpen(false);
      router.replace('/');
      router.refresh();
    } catch {
      setAuthStatus('error');
    }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/25 backdrop-blur-md border-b border-white/20 py-1 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex justify-between items-center">

          {/* Logo & Brand */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center -ml-6 space-x-1">
              <div className="w-[110px] h-[110px] relative flex items-center justify-center -mr-2 translate-y-3">
                <Image
                  src="/images/logo.png"
                  alt="CeylonWise Logo"
                  width={100}
                  height={100}
                  className="object-contain w-full h-full"
                  priority
                />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl sm:text-3xl font-serif font-bold text-[#1F1714] tracking-tight leading-none">
                  Ceylon<span className="text-[#C29B38]">Wise</span>
                </span>
                <span className="text-[10px] sm:text-xs tracking-[0.2em] text-[#1B3B2B] font-semibold uppercase mt-1">
                  Explore • Experience • Sri Lanka
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-6 lg:space-x-8 text-[#1F1714] font-medium text-sm lg:text-base">
            <Link href="/" className={`transition ${pathname === '/' ? 'text-[#C29B38] font-semibold border-b-2 border-[#C29B38] pb-1' : 'hover:text-[#C29B38]'}`}>Home</Link>
            <Link
              href="/destinations"
              className={`transition ${pathname === '/destinations' ? 'text-[#C29B38] font-semibold border-b-2 border-[#C29B38] pb-1' : 'hover:text-[#C29B38]'}`}
            >
              Destinations
            </Link>
            <Link
              href="/Trendings"
              className={`transition ${pathname === '/Trendings' ? 'text-[#C29B38] font-semibold border-b-2 border-[#C29B38] pb-1' : 'hover:text-[#C29B38]'}`}
            >
              Trendings
            </Link>
            <Link
              href="/travel-tips"
              className={`transition ${pathname === '/travel-tips' ? 'text-[#C29B38] font-semibold border-b-2 border-[#C29B38] pb-1' : 'hover:text-[#C29B38]'}`}
            >
              Travel Tips
            </Link>
            <Link
              href="/about"
              className={`transition ${pathname === '/about' ? 'text-[#C29B38] font-semibold border-b-2 border-[#C29B38] pb-1' : 'hover:text-[#C29B38]'}`}
            >
              About
            </Link>
          </div>

          {/* Right-Side Actions (Search, Profile, Auth & Mobile Menu Button) */}
          <div className="flex items-center space-x-3">
            {/* User Profile Icon */}
            <button
              onClick={handleProfileClick}
              aria-label={currentUser ? 'Open user dashboard' : 'Sign in to your account'}
              className="p-3 rounded-full bg-white/40 border border-white/40 hover:bg-amber-100 hover:text-[#C29B38] transition shadow-sm hidden sm:flex items-center justify-center"
            >
              <User className="w-4 h-4 text-[#1F1714]" />
            </button>

            <div className="flex items-center space-x-2 pl-3 border-l border-gray-300/60 shrink-0">
              {authStatus === 'ready' && currentUser ? (
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="text-xs font-semibold bg-[#1B3B2B] text-white hover:bg-[#132a1e] px-3.5 py-1.5 rounded-xl transition shadow-sm"
                >
                  Sign Out
                </button>
              ) : authStatus === 'error' ? (
                <span role="status" className="text-xs text-red-700">Session unavailable</span>
              ) : authStatus === 'ready' ? (
                <Link
                  href="/auth"
                  className="text-xs font-semibold bg-[#1B3B2B] text-white hover:bg-[#132a1e] px-3.5 py-1.5 rounded-xl transition shadow-sm"
                >
                  Sign In / Up
                </Link>
              ) : null}
            </div>
            {/* Mobile Hamburger Toggle Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2 text-[#1F1714] hover:text-[#C29B38] focus:outline-none"
              aria-label="Toggle Menu"
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer Dropdown */}
      {isMenuOpen && (
        <div className="md:hidden fixed top-[75px] left-0 right-0 bottom-0 bg-white/95 backdrop-blur-xl border-t border-gray-200 shadow-2xl px-6 py-8 space-y-6 flex flex-col z-[9999] overflow-y-auto">
          <Link href="/" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">Home</Link>
          <Link href="/Route-Planner" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">Route Planner</Link>
          <Link href="/destinations" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">Destinations</Link>
          <Link href="/Trendings" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">Trendings</Link>
          <Link href="/travel-tips" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">Travel Tips</Link>
          <Link href="/about" onClick={() => setIsMenuOpen(false)} className="text-base font-semibold text-[#1F1714] hover:text-[#C29B38]">About</Link>

          <div className="pt-6 border-t border-gray-200 flex items-center justify-between">
            {currentUser ? (
              <>
                <Link href="/user" onClick={() => setIsMenuOpen(false)} className="text-sm font-bold text-[#1B3B2B] hover:text-[#C29B38]">My Account</Link>
                <button type="button" onClick={handleSignOut} className="text-sm font-bold bg-[#1B3B2B] text-white px-5 py-2.5 rounded-xl shadow-sm">Sign Out</button>
              </>
            ) : authStatus === 'error' ? (
              <span role="status" className="text-sm text-red-700">Session unavailable</span>
            ) : authStatus === 'ready' ? (
              <>
                <Link href="/auth" onClick={() => setIsMenuOpen(false)} className="text-sm font-bold text-[#1B3B2B] hover:text-[#C29B38]">Sign In</Link>
                <Link href="/auth" onClick={() => setIsMenuOpen(false)} className="text-sm font-bold bg-[#1B3B2B] text-white px-5 py-2.5 rounded-xl shadow-sm">Sign Up</Link>
              </>
            ) : null}
          </div>
        </div>
      )}
    </>
  );
}