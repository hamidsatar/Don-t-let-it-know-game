import React, { useEffect, useState } from 'react';
import { CreatureMood, CreaturePersonality } from '../types/game';

interface CreatureFaceProps {
  mood: CreatureMood;
  personality?: CreaturePersonality;
  color?: string;
  thoughtSymbol?: string | null;
  size?: number;
  isStunned?: boolean;
}

export const CreatureFace: React.FC<CreatureFaceProps> = ({
  mood,
  personality = 'curious',
  color = '#38bdf8',
  thoughtSymbol,
  size = 56,
  isStunned = false,
}) => {
  const [isBlinking, setIsBlinking] = useState(false);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });

  // Natural blinking effect
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setIsBlinking(true);
      setTimeout(() => setIsBlinking(false), 160);
    }, 3200 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  // Subtle pupil wandering
  useEffect(() => {
    if (mood === 'thinking' || mood === 'predicting') {
      setPupilOffset({ x: 2, y: -2 });
    } else if (mood === 'tricked' || mood === 'confused') {
      setPupilOffset({ x: -2, y: 2 });
    } else {
      setPupilOffset({ x: 0, y: 0 });
    }
  }, [mood]);

  return (
    <div className="relative inline-flex items-center justify-center select-none" style={{ width: size, height: size }}>
      {/* Thought / Mood bubble if any */}
      {thoughtSymbol && (
        <div className="absolute -top-3 -right-2 z-20 animate-bounce bg-slate-900/90 text-amber-300 border border-amber-400/40 rounded-full px-1.5 py-0.5 text-xs shadow-lg flex items-center justify-center font-bold">
          {thoughtSymbol}
        </div>
      )}

      {/* Main Body */}
      <svg
        viewBox="0 0 100 100"
        className={`w-full h-full drop-shadow-md transition-transform duration-200 ${
          mood === 'tricked' ? 'animate-bounce' : mood === 'happy' ? 'scale-105' : ''
        }`}
      >
        <defs>
          <radialGradient id={`creatureGrad_${color.replace('#', '')}`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="60%" stopColor={color} />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.5" />
          </radialGradient>
          <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Squishy body */}
        <path
          d={
            mood === 'happy'
              ? 'M 50 12 C 78 12, 92 35, 92 65 C 92 88, 75 92, 50 92 C 25 92, 8 88, 8 65 C 8 35, 22 12, 50 12 Z'
              : mood === 'tricked'
              ? 'M 50 18 C 76 18, 90 40, 88 70 C 86 92, 70 88, 50 88 C 30 88, 14 92, 12 70 C 10 40, 24 18, 50 18 Z'
              : 'M 50 15 C 75 15, 90 35, 90 65 C 90 88, 72 90, 50 90 C 28 90, 10 88, 10 65 C 10 35, 25 15, 50 15 Z'
          }
          fill={`url(#creatureGrad_${color.replace('#', '')})`}
        />

        {/* Cute antenna or horn */}
        <circle cx="50" cy="10" r="5" fill="#fef08a" />
        <line x1="50" y1="15" x2="50" y2="10" stroke="#fef08a" strokeWidth="2.5" />

        {/* Cheeks */}
        <circle cx="24" cy="65" r="7" fill="#f43f5e" opacity="0.35" />
        <circle cx="76" cy="65" r="7" fill="#f43f5e" opacity="0.35" />

        {/* Eyes */}
        {isStunned || mood === 'tricked' ? (
          // Spiral or cross eyes when tricked!
          <g stroke="#ffffff" strokeWidth="3" strokeLinecap="round">
            {/* Left spiral / X */}
            <line x1="28" y1="44" x2="40" y2="56" />
            <line x1="40" y1="44" x2="28" y2="56" />
            {/* Right spiral / X */}
            <line x1="60" y1="44" x2="72" y2="56" />
            <line x1="72" y1="44" x2="60" y2="56" />
          </g>
        ) : isBlinking ? (
          // Blinking slit
          <g stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round">
            <line x1="28" y1="50" x2="42" y2="50" />
            <line x1="58" y1="50" x2="72" y2="50" />
          </g>
        ) : (
          // Big expressive round eyes
          <g>
            {/* Left Eye */}
            <circle cx="35" cy="50" r="11" fill="#ffffff" />
            <circle cx={35 + pupilOffset.x} cy={50 + pupilOffset.y} r="6" fill="#0f172a" />
            <circle cx={33 + pupilOffset.x} cy={48 + pupilOffset.y} r="2.5" fill="#ffffff" />

            {/* Right Eye */}
            <circle cx="65" cy="50" r="11" fill="#ffffff" />
            <circle cx={65 + pupilOffset.x} cy={50 + pupilOffset.y} r="6" fill="#0f172a" />
            <circle cx={63 + pupilOffset.x} cy={48 + pupilOffset.y} r="2.5" fill="#ffffff" />
          </g>
        )}

        {/* Mouth */}
        {mood === 'happy' ? (
          <path d="M 40 68 Q 50 78 60 68" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        ) : mood === 'tricked' ? (
          // Open 'O' mouth
          <ellipse cx="50" cy="72" rx="6" ry="7" fill="#0f172a" />
        ) : mood === 'predicting' ? (
          // Smug smirk
          <path d="M 42 70 Q 52 68 58 64" fill="none" stroke="#0f172a" strokeWidth="3" strokeLinecap="round" />
        ) : (
          // Gentle neutral curve
          <path d="M 43 70 Q 50 73 57 70" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
        )}
      </svg>
    </div>
  );
};
