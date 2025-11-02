'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import { Match } from '@/lib/types';

export default function MatchesPage() {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for auth to finish loading, then check if authenticated with user
    if (!authLoading && isAuthenticated && user) {
      const token = localStorage.getItem('token');
      if (token) {
        fetchMatches();
      }
    }
  }, [authLoading, isAuthenticated, user]);

  const fetchMatches = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await api.get('/api/matches/matches');
      setMatches(response.data);
    } catch (error) {
      console.error('Failed to fetch matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMatchPartner = (match: Match) => {
    if (!user) return null;
    return match.user1_id === user.id ? match.user2 : match.user1;
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Please login</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading matches...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="flex items-center justify-center gap-3 mb-6">
          <h1 className="text-4xl font-bold text-center bg-gradient-to-r from-pink-500 to-red-500 bg-clip-text text-transparent">
            💕 Your Matches 💕
          </h1>
          {matches.length > 0 && (
            <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-4 py-1 rounded-full text-lg font-bold">
              {matches.length}
            </span>
          )}
        </div>

        {matches.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center border-2 border-pink-200">
            <div className="text-6xl mb-4">💔</div>
            <p className="text-gray-600 text-xl font-semibold">No matches yet.</p>
            <p className="text-pink-600 mt-2">Start swiping to find your match! 💕</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {matches.map((match) => {
              const partner = getMatchPartner(match);
              if (!partner) return null;

              return (
                <div
                  key={match.id}
                  className="bg-white rounded-2xl shadow-xl p-6 cursor-pointer hover:shadow-2xl transition-all transform hover:scale-105 border-2 border-pink-200 bg-gradient-to-br from-pink-50 to-red-50"
                  onClick={() => router.push(`/messages/${match.id}`)}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-pink-400 to-red-400 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-lg border-4 border-white">
                      {partner.picture ? (
                        <img
                          src={partner.picture}
                          alt={partner.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      ) : (
                        <span>{partner.name[0]}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800">{partner.name}</h3>
                      {partner.badge && (
                        <div className="mt-1 mb-2">
                          <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-md">
                            🏆 {partner.badge}
                          </span>
                        </div>
                      )}
                      <p className="text-red-600 text-sm font-medium mt-1">🚩 {partner.red_flag}</p>
                      <button className="mt-3 bg-gradient-to-r from-pink-500 to-red-500 text-white px-4 py-2 rounded-lg hover:from-pink-600 hover:to-red-600 font-semibold transition-all">
                        💬 Open Chat →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
