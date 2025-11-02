'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/discover');
    }
  }, [isAuthenticated, loading, router]);

  // Show landing page for non-authenticated users
  if (loading || isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl font-bold mb-4 animate-pulse">💕</div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
        {/* Background image with overlay */}
        <div 
          className="fixed inset-0 z-0"
          style={{
            backgroundImage: 'url(/dashboard.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
          }}
        >
          {/* Dark overlay to improve text readability on red background */}
          <div className="absolute inset-0 bg-black/40"></div>
          {/* Subtle gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/30"></div>
        </div>

      {/* Main content */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center p-8 text-center">
        {/* Site Title - More Prominent */}
        <div className="mb-8 animate-fade-in-down relative">
          <h1 className="text-7xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-yellow-200 to-white animate-gradient-x site-title-glow relative inline-block px-8 py-4" style={{ backgroundSize: '200% auto' }}>
            Love Is Blind
          </h1>
        </div>

        {/* Motto - With Scrolling Animation */}
        <div className="mb-12 space-y-4 animate-fade-in-up delay-300">
          <div className="overflow-hidden">
            <h2 className="text-5xl md:text-7xl font-black text-white drop-shadow-[0_0_30px_rgba(0,0,0,0.8)] animate-pulse-glow leading-tight animate-scroll-in">
              Find your perfectly imperfect match
            </h2>
          </div>
          <p className="text-2xl md:text-3xl text-white drop-shadow-[0_0_20px_rgba(0,0,0,0.8)] font-bold animate-fade-in delay-500">
            Match based on accepting each other's red flags
          </p>
        </div>

        {/* Call to Action */}
        <div className="space-y-6">
          <Link
            href="/login"
            className="inline-block bg-white text-red-600 hover:bg-gray-100 text-2xl font-bold px-12 py-5 rounded-full shadow-2xl transform transition-all duration-300 hover:scale-110 hover:shadow-white/50 border-4 border-white/50"
          >
            Get Started
          </Link>
          
          <div className="flex gap-6 justify-center text-white">
            <Link 
              href="/login"
              className="text-lg font-semibold hover:text-yellow-200 hover:underline transition-all drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]"
            >
              Login
            </Link>
            <span className="text-lg text-white/80 drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]">|</span>
            <Link 
              href="/register"
              className="text-lg font-semibold hover:text-yellow-200 hover:underline transition-all drop-shadow-[0_0_10px_rgba(0,0,0,0.8)]"
            >
              Register
            </Link>
          </div>
        </div>

        {/* Fun tagline */}
        <div className="mt-16 text-center">
          <p className="text-white text-lg italic font-medium drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]">
            "Because honesty about red flags is the best policy"
          </p>
        </div>
      </div>
    </div>
  );
}