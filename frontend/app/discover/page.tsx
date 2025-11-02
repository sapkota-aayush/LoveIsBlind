'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { User } from '@/lib/types';

export default function DiscoverPage() {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [profiles, setProfiles] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [matchMessage, setMatchMessage] = useState('');
  const [swiping, setSwiping] = useState(false);
  
  // Sound effect functions using Web Audio API
  const playLikeSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Pleasant ascending tone
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(1000, audioContext.currentTime + 0.2);
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.4);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.4);
    } catch (e) {
      // Silent fail if Web Audio API not available
    }
  };
  
  const playPassSound = () => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Sad descending tone
      oscillator.frequency.setValueAtTime(300, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(150, audioContext.currentTime + 0.25);
      oscillator.type = 'sawtooth';
      gainNode.gain.setValueAtTime(0.15, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.25);
    } catch (e) {
      // Silent fail if Web Audio API not available
    }
  };

  useEffect(() => {
    // Wait for auth to finish loading, then check if authenticated with user
    if (!authLoading && isAuthenticated && user) {
      const token = localStorage.getItem('token');
      if (token) {
        fetchProfiles();
      }
    }
  }, [authLoading, isAuthenticated, user]);

  const fetchProfiles = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }
      const response = await api.get('/api/matches/discover');
      setProfiles(response.data);
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (direction: boolean) => {
    if (profiles.length === 0 || swiping) return;

    const currentProfile = profiles[0];
    if (!currentProfile) return;

    setSwiping(true);
    
    // Play sound effect
    if (direction) {
      playLikeSound();
    } else {
      playPassSound();
    }
    
    // Remove profile from list immediately for smooth UX
    setProfiles(prev => prev.slice(1));
    
    try {
      const response = await api.post('/api/matches/swipe', {
        swiped_id: currentProfile.id,
        direction,
      });

      // Match happens when BOTH users swipe right (like) on each other
      if (response.data?.matched) {
        setMatchMessage(`🎉 It's a match with ${currentProfile.name}!`);
        setTimeout(() => {
          setMatchMessage('');
        }, 5000);
      }
      
      // If already swiped, just silently continue (idempotent operation)
      if (response.data?.already_swiped) {
        // Refresh profiles to get updated list
        setTimeout(() => {
          fetchProfiles();
        }, 300);
      }
    } catch (error: any) {
      console.error('Swipe failed:', error);
      const errorMsg = error.response?.data?.detail || 'Swipe failed. Please try again.';
      
      // Only show alert for critical errors (not "Cannot swipe" or network issues)
      if (!errorMsg.includes('Cannot swipe') && error.response?.status !== 0) {
        // Restore profile on error (except for network issues where we'll refresh)
        setProfiles(prev => {
          const exists = prev.some(p => p.id === currentProfile.id);
          if (exists) return prev;
          return [currentProfile, ...prev];
        });
        
        if (error.response?.status >= 500) {
          alert('Server error. Please try again.');
        }
      } else {
        // For "Cannot swipe" errors, just refresh profiles
        setTimeout(() => {
          fetchProfiles();
        }, 300);
      }
    } finally {
      setSwiping(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-pink-600">Please login 💕</div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-red-50">
        <div className="text-center">
          <div className="text-2xl text-pink-600 mb-4">Loading profiles... 💕</div>
          <div className="animate-pulse text-4xl">💖</div>
        </div>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-white to-red-50 p-4">
        <div className="text-center bg-white rounded-2xl shadow-xl p-12 border-2 border-pink-200">
          <h2 className="text-3xl font-bold mb-4 text-gray-800">No more profiles! 😔</h2>
          <p className="text-gray-600 text-lg">Check back later for new matches.</p>
        </div>
      </div>
    );
  }

  const currentProfile = profiles[0];

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-red-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-center mb-6 bg-gradient-to-r from-pink-500 to-red-500 bg-clip-text text-transparent">
          💕 Discover Your Match 💕
        </h1>
        
        {matchMessage && (
          <div className="bg-gradient-to-r from-pink-500 to-red-500 text-white text-center py-6 rounded-2xl mb-6 text-2xl font-bold shadow-2xl transform animate-pulse border-4 border-white">
            <div className="flex items-center justify-center gap-3">
              <span className="text-4xl">💕</span>
              <span>{matchMessage}</span>
              <span className="text-4xl">💕</span>
            </div>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-2 border-pink-200 mb-6 relative">
          {/* Show badge if they already liked you */}
          {currentProfile.liked_you && (
            <div className="absolute top-4 right-4 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg z-10 animate-pulse border-2 border-white">
              <span className="text-lg">💚</span>
              <span>They Liked You!</span>
            </div>
          )}
          
          <div className="p-8 bg-gradient-to-br from-pink-50 to-red-50">
            <div className="text-center mb-6">
              <div className="w-32 h-32 bg-gradient-to-br from-pink-400 to-red-400 rounded-full mx-auto mb-4 flex items-center justify-center text-5xl shadow-lg border-4 border-white">
                {currentProfile.picture ? (
                  <img
                    src={currentProfile.picture}
                    alt={currentProfile.name}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span className="text-white font-bold">{currentProfile.name[0]}</span>
                )}
              </div>
              <h2 className="text-3xl font-bold text-gray-800">{currentProfile.name}</h2>
              {currentProfile.age && (
                <p className="text-gray-600 text-lg">✨ {currentProfile.age} years old ✨</p>
              )}
              {currentProfile.badge && (
                <div className="mt-3">
                  <span className="bg-gradient-to-r from-pink-500 to-red-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg border-2 border-white inline-block">
                    🏆 {currentProfile.badge}
                  </span>
                </div>
              )}
            </div>

            {/* Red Flag Section */}
            <div className="mb-6 p-6 bg-gradient-to-r from-red-100 to-pink-100 border-4 border-red-300 rounded-2xl shadow-lg">
              <h3 className="text-xl font-bold text-red-700 mb-3 flex items-center gap-2">
                <span className="text-2xl">🚩</span>
                Their Red Flag
              </h3>
              <p className="text-gray-800 text-lg leading-relaxed">{currentProfile.red_flag}</p>
            </div>

            {/* Bio */}
            {currentProfile.bio && (
              <div className="mb-6">
                <h3 className="text-lg font-bold mb-2 text-gray-800">About</h3>
                <p className="text-gray-700">{currentProfile.bio}</p>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-4">
          <button
            onClick={() => handleSwipe(false)}
            disabled={swiping}
            className="flex-1 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed text-gray-800 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg active:scale-95 disabled:transform-none"
          >
            ✖ Pass
          </button>
          <button
            onClick={() => handleSwipe(true)}
            disabled={swiping}
            className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 disabled:from-pink-300 disabled:to-red-300 disabled:cursor-not-allowed text-white py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-xl active:scale-95 disabled:transform-none"
          >
            ❤️ Like
          </button>
        </div>

        <p className="text-center text-pink-600 font-semibold mt-4 text-lg">
          💖 {profiles.length} {profiles.length === 1 ? 'profile' : 'profiles'} remaining 💖
        </p>

        {/* Info about matching */}
        <div className="mt-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800 text-center">
            <strong>💡 How Matching Works:</strong> When you swipe right (Like), if that person has already liked you, it's a match! 💕
          </p>
        </div>
      </div>
    </div>
  );
}