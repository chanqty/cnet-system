'use client';

import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';

export const PullToRefresh: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [startY, setStartY] = useState(0);
  const [pullDist, setPullDist] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const threshold = 80;

  const handleTouchStart = (e: TouchEvent) => {
    if (window.scrollY === 0) {
      setStartY(e.touches[0].clientY);
    }
  };

  const handleTouchMove = (e: TouchEvent) => {
    if (startY > 0) {
      const currentY = e.touches[0].clientY;
      const diff = currentY - startY;
      if (diff > 0 && window.scrollY === 0) {
        setPullDist(Math.min(diff * 0.4, 120));
      }
    }
  };

  const handleTouchEnd = () => {
    if (pullDist >= threshold) {
      setRefreshing(true);
      setTimeout(() => {
        window.location.reload();
      }, 600);
    } else {
      setPullDist(0);
    }
    setStartY(0);
  };

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
    };
  }, [startY, pullDist]);

  return (
    <div ref={containerRef} className="min-h-screen flex flex-col w-full relative overflow-x-hidden">
      {/* Pull-to-refresh Indicator */}
      <div
        style={{ height: `${pullDist}px` }}
        className="overflow-hidden flex items-center justify-center bg-slate-900 text-white transition-all duration-150 w-full z-50 lg:hidden"
      >
        <div className={`flex items-center gap-2 text-xs font-bold ${refreshing ? 'animate-bounce text-blue-400' : 'text-slate-300'}`}>
          <RefreshCw className={`w-4 h-4 ${pullDist > threshold || refreshing ? 'animate-spin text-blue-400' : ''}`} />
          <span>{refreshing ? 'Refreshing system data...' : pullDist > threshold ? 'Release to refresh' : 'Pull down to refresh'}</span>
        </div>
      </div>
      {children}
    </div>
  );
};
