import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Fruit {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  emoji: string;
  sliced: boolean;
  rotation: number;
  sliceAngle: number;
  size: number;
  juiceColor: string;
}

interface JuiceDrop {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  opacity: number;
}

interface SlashTrail {
  id: number;
  x: number;
  y: number;
}

const FRUITS: { emoji: string; juiceColor: string; size: number }[] = [
  { emoji: '🍎', juiceColor: '#ef4444', size: 52 },
  { emoji: '🍊', juiceColor: '#f97316', size: 55 },
  { emoji: '🍋', juiceColor: '#facc15', size: 48 },
  { emoji: '🍉', juiceColor: '#f43f5e', size: 62 },
  { emoji: '🍇', juiceColor: '#8b5cf6', size: 50 },
  { emoji: '🍓', juiceColor: '#f43f5e', size: 45 },
  { emoji: '🥝', juiceColor: '#65a30d', size: 52 },
  { emoji: '🍑', juiceColor: '#fb923c', size: 55 },
  { emoji: '🥭', juiceColor: '#f59e0b', size: 58 },
  { emoji: '🍍', juiceColor: '#facc15', size: 60 },
  { emoji: '🍒', juiceColor: '#dc2626', size: 42 },
  { emoji: '🌽', juiceColor: '#facc15', size: 55 },
];

export function FruitSlice() {
  const navigate = useNavigate();
  const [fruits, setFruits] = useState<Fruit[]>([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [comboTimer, setComboTimer] = useState(0);
  const [juiceDrops, setJuiceDrops] = useState<JuiceDrop[]>([]);
  const [slices, setSlices] = useState<{ id: number; x: number; y: number; emoji: string; angle: number }[]>([]);
  const [slashTrails, setSlashTrails] = useState<SlashTrail[]>([]);
  const [mode, setMode] = useState<'normal' | 'zen'>('normal');
  const gameAreaRef = useRef<HTMLDivElement>(null);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(Date.now());
  const lastSliceRef = useRef(0);
  const comboTimeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Physics + spawning loop
  useEffect(() => {
    let raf: number;
    const tick = () => {
      const now = Date.now();

      // Spawn - raise initial height from 105% to -25%
      const spawnInterval = mode === 'zen' ? 1800 : 1100;
      if (now - lastSpawnRef.current > spawnInterval) {
        lastSpawnRef.current = now;
        const area = gameAreaRef.current;
        if (area) {
          void area.getBoundingClientRect();
          const fruitData = FRUITS[Math.floor(Math.random() * FRUITS.length)];
          const newFruit: Fruit = {
            id: nextIdRef.current++,
            x: 15 + Math.random() * 70,
            y: -25,
            vx: (Math.random() - 0.5) * 1.5,
            vy: -(2.8 + Math.random() * 1.2),
            emoji: fruitData.emoji,
            sliced: false,
            rotation: Math.random() * 360,
            sliceAngle: Math.random() * 180,
            size: fruitData.size,
            juiceColor: fruitData.juiceColor,
          };
          setFruits(prev => [...prev, newFruit]);
        }
      }

      // Update positions
      setFruits(prev =>
        prev
          .map(f => {
            if (f.sliced) {
              return { ...f, y: f.y + 2.8, vy: f.vy + 0.22 };
            }
            return {
              ...f,
              x: f.x + f.vx * 0.3,
              y: f.y + f.vy * 0.3,
              vy: f.vy + 0.045,
              rotation: f.rotation + 3.5,
            };
          })
          .filter(f => f.y < 140)
      );

      // Update juice drops
      setJuiceDrops(prev =>
        prev
          .map(d => ({
            ...d,
            x: d.x + d.vx,
            y: d.y + d.vy,
            vy: d.vy + 0.3,
            opacity: d.opacity - 0.015,
          }))
          .filter(d => d.opacity > 0 && d.y < 140)
      );

      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  // Clear slash trail
  useEffect(() => {
    const interval = setInterval(() => {
      setSlashTrails(prev => prev.slice(-5));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  // Combo timer
  useEffect(() => {
    if (comboTimer > 0) {
      comboTimeoutRef.current = setTimeout(() => setCombo(0), 2000);
    }
    return () => {
      if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
    };
  }, [comboTimer]);

  const spawnJuice = (x: number, y: number, color: string) => {
    const drops: JuiceDrop[] = Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * 2,
      vy: -(1 + Math.random() * 2),
      color,
      size: 4 + Math.random() * 6,
      opacity: 1,
    }));
    setJuiceDrops(prev => [...prev, ...drops]);
  };

  const sliceAt = (id: number, x: number, y: number, emoji: string, angle: number, juiceColor: string) => {
    setFruits(prev => prev.map(f => (f.id === id && !f.sliced ? { ...f, sliced: true } : f)));

    // Combo system
    const now = Date.now();
    if (now - lastSliceRef.current < 1500) {
      setCombo(c => c + 1);
      setComboTimer(t => t + 1);
    } else {
      setCombo(1);
    }
    lastSliceRef.current = now;
    setScore(s => s + (combo > 0 ? combo : 1));

    const sliceId = Date.now() + Math.random();
    setSlices(prev => [...prev, { id: sliceId, x, y, emoji, angle }]);
    setTimeout(() => {
      setSlices(prev => prev.filter(p => p.id !== sliceId));
    }, 600);

    // Juice splatter
    spawnJuice(x, y, juiceColor);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = gameAreaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setSlashTrails(prev => [...prev.slice(-4), { id: Date.now(), x, y }]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-100/60 via-yellow-50/40 to-red-100/40 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 right-10 w-32 h-32 rounded-full bg-orange-200/40 blur-2xl" />
        <div className="absolute bottom-40 left-8 w-40 h-40 rounded-full bg-yellow-200/40 blur-2xl" />
        <div className="absolute top-1/3 left-1/4 w-28 h-28 rounded-full bg-red-200/20 blur-xl" />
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
          <h1 className="font-serif text-lg font-bold text-textPrimary">切水果</h1>
          <p className="text-xs text-textSecondary">
            {mode === 'zen' ? '禅模式 · 没有计时 · 随心切' : '用手指挥一刀 · 切碎所有烦恼'}
          </p>
        </div>
        <span className="text-3xl">🍉</span>
      </header>

      {/* Mode selector */}
      <div className="relative z-10 px-6 mb-3">
        <div className="flex gap-2">
          <button
            onClick={() => setMode('normal')}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              mode === 'normal'
                ? 'bg-white/80 text-orange-600 shadow-sm border border-orange-200'
                : 'bg-white/40 text-textSecondary'
            }`}
          >
            🔪 普通模式
          </button>
          <button
            onClick={() => setMode('zen')}
            className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${
              mode === 'zen'
                ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm'
                : 'bg-white/40 text-textSecondary'
            }`}
          >
            🧘 禅模式
          </button>
        </div>
      </div>

      {/* Score bar */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur rounded-2xl p-3 shadow-sm border border-white/80">
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">已切开</p>
            <p className="text-xl font-bold text-orange-600 font-serif">{score}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">连击</p>
            <p className="text-xl font-bold text-amber-600 font-serif">
              {combo > 1 ? `${combo}x` : '—'}
            </p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">目标</p>
            <p className="text-xl font-bold text-textPrimary font-serif">∞</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <button
              onClick={() => {
                setScore(0);
                setCombo(0);
                setFruits([]);
              }}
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
          ref={gameAreaRef}
          onPointerMove={handlePointerMove}
          onPointerDown={(e) => {
            const rect = gameAreaRef.current?.getBoundingClientRect();
            if (!rect) return;
            const px = ((e.clientX - rect.left) / rect.width) * 100;
            const py = ((e.clientY - rect.top) / rect.height) * 100;

            // Check if we hit any fruit
            fruits.forEach(f => {
              if (f.sliced) return;
              const dx = f.x - px;
              const dy = f.y - py;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 20) {
                sliceAt(f.id, px, py, f.emoji, f.sliceAngle, f.juiceColor);
              }
            });
          }}
          className="relative mx-auto bg-gradient-to-b from-amber-50/80 to-orange-50/60 backdrop-blur-sm rounded-3xl border-2 border-white/80 shadow-inner overflow-hidden"
          style={{ height: '60vh', maxWidth: '500px', touchAction: 'none' }}
        >
          {/* Sky decoration */}
          <div className="absolute top-3 left-0 right-0 text-center text-xs text-orange-600/60 font-serif pointer-events-none">
            {mode === 'zen' ? '没有计时 · 没有目标 · 只有宁静 🧘' : '轻轻点水果，把烦恼切碎 🔪'}
          </div>

          {/* Slash trail */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {slashTrails.map((t, i) => {
              if (i === 0) return null;
              const prev = slashTrails[i - 1];
              return (
                <line
                  key={t.id}
                  x1={`${prev.x}%`}
                  y1={`${prev.y}%`}
                  x2={`${t.x}%`}
                  y2={`${t.y}%`}
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Juice drops */}
          {juiceDrops.map(d => (
            <motion.div
              key={d.id}
              initial={{ opacity: d.opacity }}
              animate={{ opacity: 0 }}
              transition={{ duration: 1.2 }}
              className="absolute rounded-full pointer-events-none"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: d.size,
                height: d.size,
                background: d.color,
                transform: 'translate(-50%, -50%)',
                opacity: d.opacity,
              }}
            />
          ))}

          <AnimatePresence>
            {fruits.map(fruit => (
              <motion.div
                key={fruit.id}
                initial={{ opacity: 0.8 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
                className="absolute select-none"
                style={{
                  left: `${fruit.x}%`,
                  top: `${fruit.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {!fruit.sliced ? (
                  <div
                    className="cursor-pointer text-5xl block"
                    style={{ transform: `rotate(${fruit.rotation}deg)`, fontSize: `${fruit.size}px` }}
                  >
                    {fruit.emoji}
                  </div>
                ) : (
                  <motion.div
                    initial={{ scale: 1, opacity: 1 }}
                    animate={{ opacity: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative"
                  >
                    <div className="flex gap-0" style={{ opacity: 0.7 }}>
                      <span style={{ transform: `rotate(-15deg) translateY(-3px)`, fontSize: `${fruit.size}px` }}>{fruit.emoji}</span>
                      <span style={{ transform: `rotate(15deg) translateY(3px)`, fontSize: `${fruit.size}px` }}>{fruit.emoji}</span>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Slash effects */}
          {slices.map(slice => (
            <motion.div
              key={slice.id}
              initial={{ scale: 0.3, opacity: 1, rotate: slice.angle }}
              animate={{ scale: 2, opacity: 0, rotate: slice.angle + 60 }}
              transition={{ duration: 0.6 }}
              className="absolute pointer-events-none"
              style={{
                left: `${slice.x}%`,
                top: `${slice.y}%`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              <span className="text-4xl drop-shadow-lg">💥</span>
            </motion.div>
          ))}

          {/* Combo popup */}
          {combo > 1 && (
            <motion.div
              key={combo}
              initial={{ scale: 0, y: 0, opacity: 1 }}
              animate={{ scale: 1.5, y: -30, opacity: 0 }}
              transition={{ duration: 0.8 }}
              className="absolute left-1/2 top-1/2 pointer-events-none"
              style={{ transform: 'translate(-50%, -50%)' }}
            >
              <span className="text-3xl font-bold text-amber-500 drop-shadow-lg">
                {combo}x COMBO!
              </span>
            </motion.div>
          )}
        </div>
      </div>

      <div className="relative z-10 px-6 mt-4 pb-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">
            {mode === 'zen'
              ? '让水果自由落下 · 随心所欲地切 · 享受这一刻 🍃'
              : `切得越多，压力越少 · 今天已经切了 ${score} 颗 🍊`}
          </p>
        </div>
      </div>
    </div>
  );
}
