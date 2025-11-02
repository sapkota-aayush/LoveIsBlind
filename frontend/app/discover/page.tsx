'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/api';
import { User } from '@/lib/types';

export default function DiscoverPage() {
  const { isAuthenticated, user, loading: authLoading } = useAuth();
  const [profiles, setProfiles] = useState<User[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [matchMessage, setMatchMessage] = useState('');
  const [sliderPosition, setSliderPosition] = useState(0); // 0 = center, negative = left (pass), positive = right (like)
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const sliderRef = useRef<HTMLDivElement>(null);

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
      setCurrentIndex(0);
    } catch (error) {
      console.error('Failed to fetch profiles:', error);
    } finally {
      setLoading(false);
    }
  };

  const [recentSwipes, setRecentSwipes] = useState<Array<{profile: User, direction: boolean}>>([]);
  const [showUndo, setShowUndo] = useState(false);

  const handleSwipe = async (direction: boolean) => {
    if (profiles.length === 0) return;

    const currentProfile = profiles[currentIndex];
    const profileToSwipe = { ...currentProfile };
    
    // Store in recent swipes for undo
    setRecentSwipes(prev => [{profile: profileToSwipe, direction}, ...prev.slice(0, 4)]);
    
    // Remove from UI immediately for smooth UX
    const newProfiles = profiles.filter((_, idx) => idx !== currentIndex);
    setProfiles(newProfiles);
    setCurrentIndex(0);
    setSliderPosition(0);
    setIsDragging(false);
    setShowUndo(true);
    
    // Auto-hide undo button after 3 seconds
    setTimeout(() => setShowUndo(false), 3000);
    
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
    } catch (error: any) {
      console.error('Swipe failed:', error);
      // Restore profile on error
      setProfiles(prev => {
        const exists = prev.some(p => p.id === profileToSwipe.id);
        if (exists) return prev;
        return [profileToSwipe, ...prev];
      });
      setRecentSwipes(prev => prev.slice(1));
      const errorMsg = error.response?.data?.detail || 'Swipe failed. Please try again.';
      if (!errorMsg.includes('Already swiped')) {
        alert(errorMsg);
      }
    }
  };

  const handleUndo = () => {
    if (recentSwipes.length === 0) return;
    
    const lastSwipe = recentSwipes[0];
    // Note: Server already has the swipe, but we restore locally so they can see the profile
    // They won't be able to swipe again (server will reject), but they can view the profile
    setProfiles(prev => {
      // Check if profile already exists (shouldn't, but just in case)
      const exists = prev.some(p => p.id === lastSwipe.profile.id);
      if (exists) return prev;
      return [lastSwipe.profile, ...prev];
    });
    // Remove from recent swipes
    setRecentSwipes(prev => prev.slice(1));
    setShowUndo(false);
  };

  // Slider drag handlers
  const handleSliderStart = (clientX: number) => {
    setIsDragging(true);
    setStartX(clientX);
  };

  const handleSliderMove = (clientX: number) => {
    if (!isDragging || !sliderRef.current) return;
    
    const sliderWidth = sliderRef.current.offsetWidth;
    const dragDistance = clientX - startX;
    const maxDrag = sliderWidth * 0.75; // Max drag is 75% of slider width
    
    // Constrain position
    const newPosition = Math.max(-maxDrag, Math.min(maxDrag, dragDistance));
    setSliderPosition(newPosition);
  };

  const handleSliderEnd = () => {
    if (!isDragging || !sliderRef.current) return;
    
    const sliderWidth = sliderRef.current.offsetWidth;
    const threshold = sliderWidth * 0.6; // Need to drag 60% of width
    
    if (Math.abs(sliderPosition) > threshold) {
      // Drag left (negative) = Pass, Drag right (positive) = Like
      handleSwipe(sliderPosition > 0);
    } else {
      // Snap back to center
      setSliderPosition(0);
    }
    
    setIsDragging(false);
  };

  // Mouse events
  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    handleSliderStart(e.clientX);
  };

  useEffect(() => {
    if (!isDragging) return;
    
    const onMouseMoveGlobal = (e: MouseEvent) => {
      handleSliderMove(e.clientX);
    };
    
    const onMouseUpGlobal = () => {
      handleSliderEnd();
    };
    
    document.addEventListener('mousemove', onMouseMoveGlobal);
    document.addEventListener('mouseup', onMouseUpGlobal);
    
    return () => {
      document.removeEventListener('mousemove', onMouseMoveGlobal);
      document.removeEventListener('mouseup', onMouseUpGlobal);
    };
  }, [isDragging, sliderPosition, startX]);

  // Touch events
  const onTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    handleSliderStart(touch.clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;
    const touch = e.touches[0];
    handleSliderMove(touch.clientX);
  };

  const onTouchEnd = () => {
    handleSliderEnd();
  };

  if (!isAuthenticated) {
    return <div className="min-h-screen flex items-center justify-center">Please login</div>;
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl">Loading profiles...</div>
        </div>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">No more profiles!</h2>
          <p className="text-gray-600">Check back later for new matches.</p>
        </div>
      </div>
    );
  }

  const currentProfile = profiles[currentIndex];
  const sliderProgress = sliderRef.current 
    ? Math.abs(sliderPosition) / (sliderRef.current.offsetWidth * 0.75) 
    : 0;
  const isPassing = sliderPosition < 0;
  const isLiking = sliderPosition > 0;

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
                <h3 className="text-lg font-bold mb-2">About</h3>
                <p className="text-gray-700">{currentProfile.bio}</p>
              </div>
            )}
          </div>
        </div>

        {/* iPhone-style Slider */}
        <div className="relative mb-4">
          <div
            ref={sliderRef}
            className="relative h-16 bg-gray-200 rounded-full overflow-hidden border-2 border-gray-300"
            onMouseDown={onMouseDown}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
          >
            {/* Background gradient based on direction */}
            <div 
              className={`absolute inset-0 ${
                isLiking 
                  ? 'bg-gradient-to-r from-pink-500 to-red-500' 
                  : isPassing 
                    ? 'bg-gradient-to-r from-gray-400 to-gray-600'
                    : 'bg-gray-200'
              }`}
              style={{
                width: `${Math.min(100, sliderProgress * 100)}%`,
                marginLeft: isPassing ? 'auto' : '0',
                marginRight: isPassing ? '0' : 'auto',
                transition: isDragging ? 'none' : 'width 0.3s ease-out',
              }}
            />

            {/* Action text */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className={`text-xl font-bold transition-all ${
                sliderProgress > 0.6 
                  ? (isLiking ? 'text-white' : 'text-white')
                  : 'text-gray-600'
              }`}>
                {sliderProgress > 0.6 
                  ? (isLiking ? '❤️ LIKE' : '✖️ PASS')
                  : (isLiking ? '← Swipe to Like' : isPassing ? 'Swipe to Pass →' : '← Swipe →')
                }
              </span>
            </div>

            {/* Slider button */}
            <div
              className={`absolute top-1 w-14 h-14 bg-white rounded-full shadow-lg cursor-grab active:cursor-grabbing flex items-center justify-center z-10 ${
                sliderProgress > 0.6 ? 'scale-110' : 'scale-100'
              }`}
              style={{
                left: `calc(50% + ${sliderPosition}px - 28px)`,
                transform: 'translateX(0)',
                transition: isDragging ? 'none' : 'left 0.3s ease-out, scale 0.3s ease-out',
              }}
            >
              <span className="text-2xl">
                {sliderProgress > 0.6 
                  ? (isLiking ? '❤️' : '✖️')
                  : '→'
                }
              </span>
            </div>
          </div>
        </div>

        {/* Undo Button */}
        {showUndo && recentSwipes.length > 0 && (
          <div className="mb-4 flex justify-center">
            <button
              onClick={handleUndo}
              className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-2 rounded-lg font-semibold shadow-lg transition-all transform hover:scale-105"
            >
              ↶ Undo Last Swipe
            </button>
          </div>
        )}

        {/* Alternative buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => handleSwipe(false)}
            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-lg active:scale-95"
          >
            ✖ Pass
          </button>
          <button
            onClick={() => handleSwipe(true)}
            className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600 text-white py-4 rounded-xl font-bold text-lg transition-all transform hover:scale-105 shadow-xl active:scale-95"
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
