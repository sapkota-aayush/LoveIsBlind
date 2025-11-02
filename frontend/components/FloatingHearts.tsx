'use client';

import { useState, useEffect } from 'react';

export default function FloatingHearts() {
  const [floatingElements, setFloatingElements] = useState<JSX.Element[]>([]);

  useEffect(() => {
    const emojis = ['💕', '💖', '💗', '💓', '💝', '❤️', '💛', '💚', '💙', '💜', '🤍', '🧡', '✨', '🌟', '⭐', '💫', '🌙', '🌺', '🌻', '🌸', '🦋', '🌷', '🌹'];
    const elements: JSX.Element[] = [];
    
    // Generate hearts distributed across entire viewport
    const numHearts = 50;
    for (let i = 0; i < numHearts; i++) {
      // Distribute evenly across screen width
      const left = `${Math.random() * 100}%`;
      // Start from different Y positions evenly distributed across entire screen
      // Use viewport height units to ensure coverage everywhere
      const startY = Math.random() * 100; // Random position from 0 to 100vh
      
      const duration = 10 + Math.random() * 20;
      const delay = Math.random() * 20; // Random delays for variety
      const driftX = `${(Math.random() - 0.5) * 300}px`; // More horizontal drift
      const emoji = emojis[Math.floor(Math.random() * emojis.length)];
      const size = 0.8 + Math.random() * 1.2;
      const animationType = Math.random();
      
      // Hearts starting near top (0-25vh) should float downward
      // Hearts starting in middle/bottom should float upward
      let animationClass = 'floating-heart';
      if (startY < 25) {
        // Hearts near top float downward
        animationClass = 'floating-heart-down';
      } else if (animationType > 0.65) {
        animationClass = 'floating-emoji';
      } else if (animationType > 0.45) {
        animationClass = 'floating-heart-slow';
      } else if (animationType > 0.25) {
        animationClass = 'floating-heart-fast';
      }
      
      // All hearts should be visible - they'll fade in/out naturally with animation
      const initialOpacity = 0.3 + Math.random() * 0.7;
      
      elements.push(
        <div
          key={`heart-${i}`}
          className={animationClass}
          style={{
            '--left': left,
            '--duration': `${duration}s`,
            '--delay': `${delay}s`,
            '--drift-x': driftX,
            '--size': size,
            '--start-y': `${startY}vh`,
            opacity: initialOpacity,
          } as React.CSSProperties}
        >
          {emoji}
        </div>
      );
    }
    
    setFloatingElements(elements);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
      {floatingElements}
    </div>
  );
}
