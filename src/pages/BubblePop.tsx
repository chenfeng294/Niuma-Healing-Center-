import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Bubble {
  id: number;
  x: number;
  y: number;
  size: number;
  colorFrom: string;
  colorTo: string;
  colorGlow: string;
  popped: boolean;
  speedX: number;
  speedY: number;
}

const BUBBLE_COLORS = [
  { from: 'from-sky-200', to: 'to-blue-400', glow: 'rgba(56, 189, 248, 0.4)' },
  { from: 'from-pink-200', to: 'to-rose-400', glow: 'rgba(244, 114, 182, 0.4)' },
  { from: 'from-violet-200', to: 'to-purple-400', glow: 'rgba(167, 139, 250, 0.4)' },
  { from: 'from-emerald-200', to: 'to-teal-400', glow: 'rgba(52, 211, 153, 0.4)' },
  { from: 'from-amber-200', to: 'to-orange-400', glow: 'rgba(251, 191, 36, 0.4)' },
  { from: 'from-fuchsia-200', to: 'to-pink-400', glow: 'rgba(232, 121, 249, 0.4)' },
  { from: 'from-cyan-200', to: 'to-sky-500', glow: 'rgba(34, 211, 238, 0.4)' },
  { from: 'from-lime-200', to: 'to-green-400', glow: 'rgba(132, 204, 22, 0.4)' },
];

function createBubble(id: number): Bubble {
  const colorIdx = Math.floor(Math.random() * BUBBLE_COLORS.length);
  const c = BUBBLE_COLORS[colorIdx];
  const size = 40 + Math.random() * 70;
  return {
    id,
    x: 5 + Math.random() * 85,
    y: 5 + Math.random() * 85,
    size,
    colorFrom: c.from,
    colorTo: c.to,
    colorGlow: c.glow,
    popped: false,
    speedX: (Math.random() - 0.5) * 0.8,
    speedY: (Math.random() - 0.5) * 0.5,
  };
}

export function BubblePop() {
  const navigate = useNavigate();
  const [bubbles, setBubbles] = useState<Bubble[]>(() => Array.from({ length: 15 }, (_, i) => createBubble(i)));
  const [popCount, setPopCount] = useState(0);
  const [pops, setPops] = useState<{ id: number; x: number; y: number; colorIdx: number }[]>([]);
  const [mode, setMode] = useState<'normal' | 'endless'>('normal');

  const remainingCount = bubbles.filter(b => !b.popped).length;

  // Floating animation loop
  useEffect(() => {
    const interval = setInterval(() => {
      setBubbles(prev =>
        prev.map(b => {
          if (b.popped) return b;
          let newX = b.x + b.speedX;
          let newY = b.y + b.speedY;
          let newSpeedX = b.speedX;
          let newSpeedY = b.speedY;

          // Bounce off edges
          if (newX < 3 || newX > 92) newSpeedX = -newSpeedX;
          if (newY < 3 || newY > 88) newSpeedY = -newSpeedY;

          // Clamp
          newX = Math.max(3, Math.min(92, newX));
          newY = Math.max(3, Math.min(88, newY));

          return { ...b, x: newX, y: newY, speedX: newSpeedX, speedY: newSpeedY };
        })
      );
    }, 50);
    return () => clearInterval(interval);
  }, []);

  // Endless mode: refill bubbles
  useEffect(() => {
    if (mode !== 'endless') return;
    const interval = setInterval(() => {
      setBubbles(prev => {
        const alive = prev.filter(b => !b.popped);
        if (alive.length >= 12) return prev;
        const id = Date.now();
        return [...prev, createBubble(id)];
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [mode]);

  const popBubble = (id: number) => {
    const bubble = bubbles.find(b => b.id === id);
    if (!bubble || bubble.popped) return;
    setBubbles(prev => prev.map(b => (b.id === id ? { ...b, popped: true } : b)));
    setPopCount(c => c + 1);
    const popId = Date.now() + Math.random();
    const colorIdx = BUBBLE_COLORS.findIndex(c => c.from === bubble.colorFrom);
    setPops(prev => [...prev, { id: popId, x: bubble.x, y: bubble.y, colorIdx }]);
    setTimeout(() => {
      setPops(prev => prev.filter(p => p.id !== popId));
    }, 1000);
  };

  const resetGame = () => {
    setBubbles(Array.from({ length: 15 }, (_, i) => createBubble(i)));
    setPopCount(0);
    setMode('normal');
  };

  const startEndless = () => {
    setMode('endless');
    setPopCount(0);
    setBubbles(Array.from({ length: 10 }, (_, i) => createBubble(i)));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-100/60 via-blue-50/40 to-indigo-100/40 overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-white/30 blur-2xl" />
        <div className="absolute bottom-40 right-16 w-40 h-40 rounded-full bg-blue-200/30 blur-2xl" />
        <div className="absolute top-1/3 right-1/4 w-24 h-24 rounded-full bg-purple-200/20 blur-xl" />
        <div className="absolute bottom-1/4 left-1/4 w-28 h-28 rounded-full bg-pink-200/20 blur-xl" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center gap-3 px-6 pt-8 pb-4 bg-white shadow-sm">
        <button
          onClick={() => navigate('/games')}
          className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-lg font-bold text-textPrimary">捏泡泡</h1>
          <p className="text-xs text-textSecondary">
            {mode === 'endless' ? '无尽模式 · 泡泡会不断飘来' : '戳破每一个泡泡 · 放松身心'}
          </p>
        </div>
        <span className="text-3xl">🫧</span>
      </header>

      {/* Mode selector */}
      <div className="relative z-10 px-6 mb-3">
        <div className="flex gap-2">
          <button
            onClick={resetGame}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              mode === 'normal'
                ? 'bg-white/80 text-sky-600 shadow-sm border border-sky-200'
                : 'bg-white/40 text-textSecondary'
            }`}
          >
            🎯 经典模式
          </button>
          <button
            onClick={startEndless}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              mode === 'endless'
                ? 'bg-gradient-to-r from-violet-500 to-purple-500 text-white shadow-sm'
                : 'bg-white/40 text-textSecondary'
            }`}
          >
            ∞ 无尽模式
          </button>
        </div>
      </div>

      {/* Score bar */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur rounded-2xl p-3 shadow-sm border border-white/80">
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">已捏破</p>
            <p className="text-xl font-bold text-sky-600 font-serif">{popCount}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">剩余</p>
            <p className="text-xl font-bold text-indigo-600 font-serif">{remainingCount}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <button
              onClick={resetGame}
              className="text-xs text-textSecondary hover:text-primary transition-colors"
            >
              <span className="block text-lg">🔄</span>
              重置
            </button>
          </div>
        </div>
      </div>

      {/* Game area */}
      <div className="relative z-10 px-4">
        <div
          className="relative mx-auto bg-white/40 backdrop-blur-sm rounded-3xl border-2 border-white/80 shadow-inner"
          style={{ height: '58vh', maxWidth: '500px' }}
        >
          {/* Bubbles */}
          <AnimatePresence>
            {bubbles.map(bubble => (
              !bubble.popped ? (
                <motion.button
                  key={bubble.id}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  whileTap={{ scale: 0.5 }}
                  whileHover={{ scale: 1.1 }}
                  onClick={() => popBubble(bubble.id)}
                  className={`absolute rounded-full bg-gradient-to-br ${bubble.colorFrom} ${bubble.colorTo} shadow-lg border-2 border-white/60 cursor-pointer`}
                  style={{
                    left: `${bubble.x}%`,
                    top: `${bubble.y}%`,
                    width: `${bubble.size}px`,
                    height: `${bubble.size}px`,
                    transform: 'translate(-50%, -50%)',
                    boxShadow: `0 4px 20px ${bubble.colorGlow}`,
                  }}
                >
                  {/* Highlight - 3D effect */}
                  <div className="absolute top-2 left-3 w-5 h-5 rounded-full bg-white/70 blur-sm" />
                  <div className="absolute top-4 left-5 w-2.5 h-2.5 rounded-full bg-white/90" />
                  <div className="absolute bottom-3 right-3 w-3 h-3 rounded-full bg-white/40 blur-sm" />
                </motion.button>
              ) : null
            ))}
          </AnimatePresence>

          {/* Pop animations */}
          <AnimatePresence>
            {pops.map(pop => {
              const c = BUBBLE_COLORS[pop.colorIdx] || BUBBLE_COLORS[0];
              return (
                <motion.div
                  key={pop.id}
                  initial={{ scale: 0.3, opacity: 1 }}
                  animate={{ scale: 3, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7 }}
                  className="absolute pointer-events-none"
                  style={{
                    left: `${pop.x}%`,
                    top: `${pop.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <div className="relative w-20 h-20">
                    {[0, 45, 90, 135, 180, 225, 270, 315].map(angle => (
                      <motion.div
                        key={angle}
                        className="absolute top-1/2 left-1/2 rounded-full"
                        style={{
                          width: '8px',
                          height: '8px',
                          background: c.to.includes('blue') ? '#38bdf8' :
                            c.to.includes('rose') ? '#fb7185' :
                            c.to.includes('purple') ? '#a78bfa' :
                            c.to.includes('teal') ? '#34d399' : '#fbbf24',
                          transform: `rotate(${angle}deg) translateY(-28px)`,
                        }}
                      />
                    ))}
                    <motion.span
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-2xl"
                      animate={{ scale: [1, 1.3, 1], opacity: [1, 0.8, 0] }}
                      transition={{ duration: 0.7 }}
                    >
                      ✨
                    </motion.span>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {/* All done message */}
          <AnimatePresence>
            {remainingCount === 0 && mode === 'normal' && (
              <motion.div
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm rounded-3xl"
              >
                <span className="text-6xl mb-3">🎉</span>
                <h2 className="font-serif text-xl font-bold text-textPrimary mb-1">全部捏完啦！</h2>
                <p className="text-sm text-textSecondary mb-1">心里的压力也跟着破了吧</p>
                <p className="text-xs text-sky-500 mb-4">一共捏破了 {popCount} 个泡泡 ✨</p>
                <div className="flex gap-3">
                  <button
                    onClick={startEndless}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-br from-violet-500 to-purple-500 text-white font-bold shadow-lg text-sm"
                  >
                    试试无尽模式
                  </button>
                  <button
                    onClick={resetGame}
                    className="px-5 py-2.5 rounded-full bg-white/80 text-sky-600 font-bold border border-sky-200 text-sm"
                  >
                    再来一次
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Tip */}
      <div className="relative z-10 px-6 mt-5 pb-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">
            {mode === 'endless' ? '泡泡会一直飘来 · 享受无尽的放松时光 🌬️' : '轻轻点一下 · 烦恼都会跟着飘走 🌬️'}
          </p>
        </div>
      </div>
    </div>
  );
}
