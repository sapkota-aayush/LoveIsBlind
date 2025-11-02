'use client';

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import Link from 'next/link';

export default function RegisterPage() {
  const availableBadges = [
    "Certified Clown™",
    "Master Male Manipulator",
    "Delulu Since 2016",
    "Therapist's Nightmare",
    "Drama Magnet",
    "Hot Mess Express"
  ];

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    red_flag: '',
    age: '',
    bio: '',
    badge: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.red_flag.trim()) {
      setError('Red flag is required!');
      return;
    }

    setLoading(true);

    try {
      await register({
        email: formData.email,
        password: formData.password,
        name: formData.name,
        red_flag: formData.red_flag,
        age: formData.age ? parseInt(formData.age) : undefined,
        bio: formData.bio || undefined,
        badge: formData.badge || undefined,
      });
    } catch (err: any) {
      console.error('Registration error:', err);
      const errorMessage = err.response?.data?.detail || err.message || 'Registration failed';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-100 via-red-50 to-pink-100 py-12 p-4 relative overflow-hidden">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-2xl border-2 border-pink-200 relative z-10">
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
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-pink-500 to-red-500 bg-clip-text text-transparent flex items-center justify-center gap-2">
            <span className="text-5xl animate-pulse">💕</span>
            LoveIsBlind
          </h1>
          <h2 className="text-xl text-gray-600">Create Your Profile 💖</h2>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Age
              </label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email *
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password *
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              🚩 Your Biggest Red Flag * <span className="text-red-500 font-bold">(Required)</span>
            </label>
            <textarea
              value={formData.red_flag}
              onChange={(e) => setFormData({ ...formData, red_flag: e.target.value })}
              required
              placeholder="e.g., I'm extremely jealous and need constant reassurance"
              rows={3}
              className="w-full px-3 py-2 border-2 border-red-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
            <p className="text-xs text-pink-600 mt-1 font-medium">
              💖 Be honest! This is what makes you unique on LoveIsBlind.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio
            </label>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Tell us about yourself..."
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              🏆 Choose Your Badge
            </label>
            <div className="grid grid-cols-2 gap-3">
              {availableBadges.map((badge) => (
                <label
                  key={badge}
                  className={`relative flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all transform hover:scale-105 ${
                    formData.badge === badge && availableBadges.includes(formData.badge)
                      ? 'border-pink-500 bg-pink-50 shadow-lg'
                      : 'border-gray-200 bg-white hover:border-pink-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="badge"
                    value={badge}
                    checked={formData.badge === badge && availableBadges.includes(formData.badge)}
                    onChange={(e) => {
                      setFormData({ ...formData, badge: e.target.value });
                    }}
                    className="sr-only"
                  />
                  <span className={`text-sm font-bold text-center ${
                    formData.badge === badge && availableBadges.includes(formData.badge) ? 'text-pink-700' : 'text-gray-700'
                  }`}>
                    {badge}
                  </span>
                  {formData.badge === badge && availableBadges.includes(formData.badge) && (
                    <span className="absolute top-1 right-1 text-pink-500 text-lg">✓</span>
                  )}
                </label>
              ))}
            </div>
            
            {/* Custom Badge Option */}
            <div className="mt-4 p-4 bg-gradient-to-r from-pink-50 to-red-50 border-2 border-dashed border-pink-300 rounded-xl">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ✨ Or Create Your Own Badge
              </label>
              <input
                type="text"
                value={formData.badge && !availableBadges.includes(formData.badge) ? formData.badge : ''}
                onChange={(e) => {
                  const value = e.target.value.trim();
                  // Set custom badge (will override predefined selection)
                  setFormData({ ...formData, badge: value });
                }}
                onFocus={() => {
                  // Clear predefined badge when focusing on custom input
                  if (formData.badge && availableBadges.includes(formData.badge)) {
                    setFormData({ ...formData, badge: '' });
                  }
                }}
                placeholder="Enter your custom badge (e.g., Chaos Coordinator)"
                maxLength={50}
                className="w-full px-3 py-2 border-2 border-pink-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              />
              <p className="text-xs text-pink-600 mt-2 font-medium">
                💡 Get creative! Your custom badge will appear on your profile.
              </p>
            </div>
            
            <p className="text-xs text-pink-600 mt-2 font-medium">
              💖 Select a badge that best describes you or create your own!
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-pink-500 to-red-500 text-white py-3 rounded-lg hover:from-pink-600 hover:to-red-600 disabled:bg-gray-400 font-semibold text-lg shadow-lg hover:shadow-xl transition-all transform hover:scale-105"
          >
            {loading ? '💭 Creating account...' : '💕 Create Account'}
          </button>
        </form>

        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link href="/login" className="text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
