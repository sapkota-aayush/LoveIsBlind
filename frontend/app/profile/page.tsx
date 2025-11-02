'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';

export default function ProfilePage() {
  const { user, isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated) {
      setLoading(false);
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Please login</div>;
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 border-2 border-pink-200">
          <h1 className="text-4xl font-bold mb-6 text-center bg-gradient-to-r from-pink-500 to-red-500 bg-clip-text text-transparent">
            💖 Your Profile 💖
          </h1>

          <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="w-40 h-40 bg-gradient-to-br from-pink-400 to-red-400 rounded-full mx-auto mb-4 flex items-center justify-center text-5xl font-bold text-white shadow-xl border-4 border-white">
                {user.picture ? (
                  <img
                    src={user.picture}
                    alt={user.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span>{user.name[0]}</span>
                )}
              </div>
              <h2 className="text-3xl font-bold text-gray-800">{user.name}</h2>
              {user.age && <p className="text-gray-600 text-lg mt-1">✨ {user.age} years old ✨</p>}
              {user.badge && (
                <div className="mt-3 inline-block">
                  <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg border-2 border-white">
                    🏆 {user.badge}
                  </span>
                </div>
              )}
            </div>

            <div className="mb-6 p-4 bg-pink-50 rounded-xl">
              <h3 className="text-lg font-semibold mb-2 text-pink-700">📧 Email</h3>
              <p className="text-gray-700">{user.email}</p>
            </div>

            {user.bio && (
              <div className="mb-6 p-4 bg-pink-50 rounded-xl">
                <h3 className="text-lg font-semibold mb-2 text-pink-700">📝 Bio</h3>
                <p className="text-gray-700">{user.bio}</p>
              </div>
            )}

            <div className="p-6 bg-gradient-to-r from-red-100 to-pink-100 border-4 border-red-300 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-red-700 mb-3 flex items-center gap-2">
                <span className="text-2xl">🚩</span>
                Your Red Flag
              </h3>
              <p className="text-gray-800 text-lg leading-relaxed">{user.red_flag}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
