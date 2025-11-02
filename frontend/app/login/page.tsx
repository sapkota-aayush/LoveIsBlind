'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-red-50 to-pink-100 p-4 relative overflow-hidden">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md border-2 border-pink-200 relative z-10">
        <div className="text-center mb-6">
          {/* Logo Image with Animation */}
          <div className="flex justify-center mb-4">
            <div className="relative">
              <img
                src="/Copilot_20251102_135228.png"
                alt="LoveIsBlind Logo"
                className="w-32 h-32 object-contain rounded-full border-4 border-pink-200 logo-animated logo-glow hover:scale-110 transition-all duration-300"
              />
              {/* Pulsing ring effect */}
              <div className="absolute inset-0 rounded-full border-4 border-pink-300 animate-ping opacity-50"></div>
              {/* Secondary pulsing ring */}
              <div className="absolute inset-0 rounded-full border-2 border-red-300 animate-ping opacity-30" style={{ animationDelay: '1s' }}></div>
            </div>
          </div>
          <div className="text-center mb-2">
            <h2 className="text-2xl text-gray-600 mb-2">Welcome back!</h2>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-500 to-red-500 bg-clip-text text-transparent">LoveIsBlind</h1>
          </div>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg hover:from-pink-600 hover:to-red-600 disabled:bg-gray-400 font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Don't have an account?{' '}
          <Link href="/register" className="text-pink-600 hover:text-pink-700 font-semibold hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}