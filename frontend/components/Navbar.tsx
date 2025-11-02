'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { usePathname } from 'next/navigation';
import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const [likesCount, setLikesCount] = useState(0);

  const checkLikes = useCallback(async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        return; // Don't make request without token
      }
      const response = await api.get('/api/notifications/likes');
      setLikesCount(response.data.count);
    } catch (error: any) {
      // Only log non-auth errors to avoid console spam
      if (error.response?.status !== 403 && error.response?.status !== 401) {
        console.error('Failed to check likes:', error);
      }
      // Reset count on auth errors
      if (error.response?.status === 403 || error.response?.status === 401) {
        setLikesCount(0);
      }
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated && user) {
      // Make sure token is available before making requests
      const token = localStorage.getItem('token');
      if (token) {
        checkLikes();
        const interval = setInterval(() => {
          const currentToken = localStorage.getItem('token');
          if (currentToken) {
            checkLikes();
          }
        }, 5000); // Check every 5 seconds
        return () => clearInterval(interval);
      }
    }
  }, [isAuthenticated, user, checkLikes]);

  // Hide navbar on landing page or if not authenticated
  if ((pathname === '/' && !isAuthenticated) || !isAuthenticated) {
    return null;
  }

  return (
    <nav className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4 shadow-lg">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <Link href="/discover" className="text-2xl font-bold flex items-center gap-2 hover:opacity-80 transition">
          <span className="text-3xl heart-animation">💕</span>
          LoveIsBlind
        </Link>
        <div className="flex gap-6 items-center">
          <Link
            href="/discover"
            className={`px-3 py-2 rounded-lg transition ${
              pathname === '/discover' 
                ? 'bg-white/20 font-semibold' 
                : 'hover:bg-white/10'
            }`}
          >
            🔍 Discover
          </Link>
          <Link
            href="/matches"
            className={`px-3 py-2 rounded-lg transition relative ${
              pathname === '/matches' 
                ? 'bg-white/20 font-semibold' 
                : 'hover:bg-white/10'
            }`}
          >
            ❤️ Matches
            {likesCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {likesCount}
              </span>
            )}
          </Link>
          <Link
            href="/profile"
            className={`px-3 py-2 rounded-lg transition ${
              pathname === '/profile' 
                ? 'bg-white/20 font-semibold' 
                : 'hover:bg-white/10'
            }`}
          >
            👤 Profile
          </Link>
          <span className="text-pink-100 font-medium">{user?.name}</span>
          <button
            onClick={logout}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg transition font-medium"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
