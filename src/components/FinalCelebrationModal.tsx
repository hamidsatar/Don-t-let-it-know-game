import React, { useEffect, useRef } from 'react';
import { Trophy, Sparkles, ArrowRight, Share2 } from 'lucide-react';
import { CreatureFace } from './CreatureFace';
import { sound } from '../audio/audioEngine';

interface FinalCelebrationModalProps {
  onStartEndless: () => void;
  onClose: () => void;
}

export const FinalCelebrationModal: React.FC<FinalCelebrationModalProps> = ({
  onStartEndless,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    sound.playGrandVictory();

    // High performance canvas confetti burst
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: {
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      color: string;
      rotation: number;
      rotSpeed: number;
    }[] = [];

    const colors = ['#38bdf8', '#fbbf24', '#f472b6', '#a855f7', '#34d399', '#f97316'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height * 0.4,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.7) * 14,
        size: Math.random() * 8 + 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25; // gravity
        p.vx *= 0.98;
        p.rotation += p.rotSpeed;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in select-none">
      <canvas
        ref={canvasRef}
        width={400}
        height={500}
        className="absolute inset-0 w-full h-full pointer-events-none z-10"
      />

      <div className="relative z-20 w-full max-w-sm bg-slate-900 border-2 border-amber-400/80 rounded-3xl p-6 shadow-2xl flex flex-col items-center text-center">
        {/* Animated Creature Duo */}
        <div className="flex items-center gap-3 mb-2">
          <CreatureFace mood="happy" size={60} color="#38bdf8" />
          <div className="p-3 bg-amber-400/20 rounded-full border border-amber-400">
            <Trophy className="w-8 h-8 text-amber-300 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />
          </div>
          <CreatureFace mood="happy" size={60} color="#f472b6" />
        </div>

        {/* Master Heading */}
        <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-500 tracking-tight">
          GRAND MASTER TRICKSTER!
        </h2>

        <p className="text-xs text-sky-300 font-bold mt-1 uppercase tracking-wider">
          MASTER CAMPAIGN TRIUMPH
        </p>

        <p className="text-xs text-slate-300 my-4 leading-relaxed bg-slate-800/60 p-3 rounded-2xl border border-slate-700/60">
          The Creature's mind has observed every pattern, habit, and feint you created. You broke every expectation and guided both minds to complete harmony.
        </p>

        {/* Endless Mode Unlocked Highlight */}
        <div className="w-full p-3 bg-gradient-to-r from-violet-950/60 to-fuchsia-950/60 border border-violet-500/40 rounded-2xl flex items-center gap-2 mb-4 text-left">
          <Sparkles className="w-6 h-6 text-fuchsia-400 shrink-0 animate-pulse" />
          <div>
            <div className="text-xs font-bold text-fuchsia-200">ENDLESS MODE UNLOCKED</div>
            <div className="text-[10px] text-slate-400">Test how long you can outwit an ever-learning creature!</div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="w-full flex flex-col gap-2">
          <button
            onClick={onStartEndless}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-violet-900/40 active:scale-98 transition-transform"
          >
            <span>ENTER ENDLESS MODE</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="w-full py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 active:scale-98"
          >
            BACK TO MENU
          </button>
        </div>
      </div>
    </div>
  );
};
