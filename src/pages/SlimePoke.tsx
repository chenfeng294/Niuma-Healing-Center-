import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Ripple {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
}

interface Blob {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  gradient: string;
  wiggle: number;
}

const SLIME_THEMES = [
  {
    name: '经典绿',
    color: '#34d399',
    gradient: 'radial-gradient(ellipse at 35% 30%, #a7f3d0 0%, #6ee7b7 40%, #34d399 70%, #10b981 100%)',
    accent: '#059669',
    highlight: 'rgba(255,255,255,0.7)',
  },
  {
    name: '梦幻粉',
    color: '#f472b6',
    gradient: 'radial-gradient(ellipse at 35% 30%, #fce7f3 0%, #f9a8d4 40%, #f472b6 70%, #ec4899 100%)',
    accent: '#db2777',
    highlight: 'rgba(255,255,255,0.8)',
  },
  {
    name: '星空紫',
    color: '#a78bfa',
    gradient: 'radial-gradient(ellipse at 35% 30%, #ede9fe 0%, #c4b5fd 40%, #a78bfa 70%, #8b5cf6 100%)',
    accent: '#7c3aed',
    highlight: 'rgba(255,255,255,0.75)',
  },
  {
    name: '海洋蓝',
    color: '#38bdf8',
    gradient: 'radial-gradient(ellipse at 35% 30%, #e0f2fe 0%, #7dd3fc 40%, #38bdf8 70%, #0ea5e9 100%)',
    accent: '#0284c7',
    highlight: 'rgba(255,255,255,0.8)',
  },
  {
    name: '暖阳橙',
    color: '#fbbf24',
    gradient: 'radial-gradient(ellipse at 35% 30%, #fef9c3 0%, #fde68a 40%, #fbbf24 70%, #f59e0b 100%)',
    accent: '#d97706',
    highlight: 'rgba(255,255,255,0.9)',
  },
  {
    name: '透明水母',
    color: '#67e8f9',
    gradient: 'radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.6) 0%, rgba(103,232,249,0.5) 40%, rgba(34,211,238,0.6) 70%, rgba(6,182,212,0.7) 100%)',
    accent: '#0891b2',
    highlight: 'rgba(255,255,255,0.95)',
  },
];

export function SlimePoke() {
  const navigate = useNavigate();
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [pokeCount, setPokeCount] = useState(0);
  const [_slimeScale, setSlimeScale] = useState(1);
  const [blobScale, setBlobScale] = useState(1);
  const [stressLevel, setStressLevel] = useState(100);
  const [selectedTheme, setSelectedTheme] = useState(0);
  const [blobs, setBlobs] = useState<Blob[]>([]);
  const [_totalSquishes, setTotalSquishes] = useState(0);
  const [showGoo, setShowGoo] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);
  const blobIdRef = useRef(0);

  const theme = SLIME_THEMES[selectedTheme];

  useEffect(() => {
    setBlobs([{
      id: blobIdRef.current++,
      x: 50,
      y: 50,
      size: 260,
      color: theme.color,
      gradient: theme.gradient,
      wiggle: 0,
    }]);
  }, []);

  const handlePoke = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setPokeCount(c => c + 1);
    setTotalSquishes(s => s + 1);
    setStressLevel(Math.max(0, stressLevel - 5));
    setShowGoo(true);
    setTimeout(() => setShowGoo(false), 300);

    const id = Date.now() + Math.random();
    const rippleSize = 60 + Math.random() * 40;
    setRipples(prev => [...prev, { id, x, y, color: theme.color, size: rippleSize }]);
    setTimeout(() => {
      setRipples(prev => prev.filter(r => r.id !== id));
    }, 1000);

    setSlimeScale(0.85);
    setBlobScale(0.92);
    setTimeout(() => {
      setSlimeScale(1.08);
      setBlobScale(1.05);
    }, 100);
    setTimeout(() => {
      setSlimeScale(1);
      setBlobScale(1);
    }, 350);

    if (pokeCount > 0 && pokeCount % 8 === 0 && blobs.length < 3) {
      const newBlob: Blob = {
        id: blobIdRef.current++,
        x: 50,
        y: 50,
        size: 140 + Math.random() * 60,
        color: theme.color,
        gradient: theme.gradient,
        wiggle: 0,
      };
      setBlobs(prev => [...prev, newBlob]);
    }
  };

  const slimeMood = stressLevel > 70 ? '有点紧张' : stressLevel > 30 ? '被戳得很开心' : '超级放松啦';

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-teal-50/40 to-green-100/40 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-24 right-12 w-36 h-36 rounded-full bg-emerald-200/40 blur-2xl" />
        <div className="absolute bottom-28 left-8 w-40 h-40 rounded-full bg-teal-200/40 blur-2xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-green-200/20 blur-3xl" />
      </div>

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
          <h1 className="font-serif text-lg font-bold text-textPrimary">戳史莱姆</h1>
          <p className="text-xs text-textSecondary">戳出你的好心情</p>
        </div>
        <span className="text-3xl">🟢</span>
      </header>

      <div className="relative z-10 px-6 mb-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {SLIME_THEMES.map((t, i) => (
            <button
              key={i}
              onClick={() => {
                setSelectedTheme(i);
                setBlobs([{
                  id: blobIdRef.current++,
                  x: 50,
                  y: 50,
                  size: 260,
                  color: t.color,
                  gradient: t.gradient,
                  wiggle: 0,
                }]);
                setPokeCount(0);
                setStressLevel(100);
              }}
              className={`flex-shrink-0 w-8 h-8 rounded-full border-2 transition-all ${
                selectedTheme === i
                  ? 'border-gray-800 scale-110 shadow-lg'
                  : 'border-white/60 shadow-sm'
              }`}
              style={{ background: t.gradient }}
              title={t.name}
            />
          ))}
        </div>
        <p className="text-[10px] text-center text-emerald-600 mt-1 font-serif">
          选择你喜欢的史莱姆颜色 · 共 {SLIME_THEMES.length} 种
        </p>
      </div>

      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur rounded-2xl p-3 shadow-sm border border-white/80">
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">已戳</p>
            <p className="text-xl font-bold text-emerald-600 font-serif">{pokeCount}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">心情</p>
            <p className="text-xs font-bold text-emerald-600 font-serif">{slimeMood}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">压力值</p>
            <p className="text-xs font-bold" style={{ color: stressLevel > 70 ? '#ef4444' : stressLevel > 30 ? '#f59e0b' : '#10b981' }}>
              {stressLevel}%
            </p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <button
              onClick={() => {
                setPokeCount(0);
                setStressLevel(100);
                setBlobs([{
                  id: blobIdRef.current++,
                  x: 50,
                  y: 50,
                  size: 260,
                  color: theme.color,
                  gradient: theme.gradient,
                  wiggle: 0,
                }]);
              }}
              className="text-xs text-textSecondary hover:text-primary transition-colors"
            >
              <span className="block text-lg">🔄</span>
              重置
            </button>
          </div>
        </div>

        <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            animate={{
              width: `${stressLevel}%`,
              background: stressLevel > 70
                ? 'linear-gradient(90deg, #fca5a5, #ef4444)'
                : stressLevel > 30
                ? 'linear-gradient(90deg, #fde68a, #f59e0b)'
                : 'linear-gradient(90deg, #a7f3d0, #10b981)',
            }}
            transition={{ duration: 0.5 }}
          />
        </div>
      </div>

      <div className="relative z-10 px-4">
        <div
          ref={areaRef}
          onPointerDown={handlePoke}
          className="relative mx-auto bg-gradient-to-b from-emerald-50 via-teal-50/80 to-green-100/60 backdrop-blur-sm rounded-3xl border-2 border-white/80 shadow-inner overflow-hidden touch-none flex items-center justify-center"
          style={{ height: '58vh', maxWidth: '500px', cursor: 'pointer' }}
        >
          <AnimatePresence>
            {showGoo && (
              <motion.div
                initial={{ opacity: 1, scale: 0.3 }}
                animate={{ opacity: 0, scale: 2.5 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle, ${theme.color}22 0%, transparent 70%)`,
                }}
              />
            )}
          </AnimatePresence>

          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 15 }).map((_, i) => (
              <motion.span
                key={i}
                className="absolute text-sm"
                style={{
                  left: `${(i * 17 + 5) % 90}%`,
                  top: `${(i * 23 + 8) % 85}%`,
                  color: i % 3 === 0 ? theme.accent : i % 3 === 1 ? '#fbbf24' : '#f472b6',
                }}
                animate={{
                  y: [0, -8, 0],
                  opacity: [0.2, 0.6, 0.2],
                  scale: [0.8, 1.2, 0.8],
                }}
                transition={{
                  duration: 2 + (i % 3),
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
              >
                *
              </motion.span>
            ))}
          </div>

          <AnimatePresence>
            {blobs.map((blob) => (
              <motion.div
                key={blob.id}
                animate={{
                  scale: blobScale,
                  borderRadius: ['50% 50% 50% 50% / 60% 60% 40% 40%', '50% 50% 45% 55% / 50% 50% 50% 50%', '45% 55% 50% 50% / 60% 50% 50% 50%', '50% 50% 50% 50% / 60% 60% 40% 40%'],
                }}
                transition={{
                  scale: { type: 'spring', stiffness: 180, damping: 12 },
                  borderRadius: { duration: 1.5, repeat: Infinity, ease: 'easeInOut' },
                }}
                className="absolute"
                style={{
                  width: `${blob.size}px`,
                  height: `${blob.size * 0.85}px`,
                  left: '50%',
                  top: '50%',
                  marginLeft: `${-blob.size / 2}px`,
                  marginTop: `${-blob.size * 0.85 / 2}px`,
                }}
              >
                <div
                  className="absolute inset-0 rounded-[50%_50%_50%_50%_/_60%_60%_40%_40%]"
                  style={{
                    background: blob.gradient,
                    boxShadow: `0 15px 35px ${theme.color}40, inset 0 -15px 25px rgba(0,0,0,0.08), inset 0 8px 18px rgba(255,255,255,0.5)`,
                  }}
                />
                <div
                  className="absolute top-[12%] left-[15%] w-[35%] h-[28%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${theme.highlight} 0%, transparent 70%)` }}
                />
                <div
                  className="absolute top-[25%] right-[20%] w-[15%] h-[18%] rounded-full"
                  style={{ background: `radial-gradient(ellipse, ${theme.highlight} 0%, transparent 70%)` }}
                />
                <div className="absolute inset-0 flex items-center justify-center mt-2">
                  <div className="flex flex-col items-center gap-2">
                    <div className="flex gap-7">
                      <motion.div
                        className="w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: '#1f2937' }}
                        animate={{ scaleY: [1, 0.2, 1] }}
                        transition={{ duration: 0.15, repeat: Infinity, repeatDelay: 2.5 }}
                      >
                        <motion.div
                          className="w-2 h-2 bg-white rounded-full"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      </motion.div>
                      <motion.div
                        className="w-5 h-5 rounded-full flex items-center justify-center"
                        style={{ background: '#1f2937' }}
                        animate={{ scaleY: [1, 0.2, 1] }}
                        transition={{ duration: 0.15, repeat: Infinity, repeatDelay: 2.5, delay: 0.15 }}
                      >
                        <motion.div
                          className="w-2 h-2 bg-white rounded-full"
                          animate={{ opacity: [1, 0.3, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: 0.15 }}
                        />
                      </motion.div>
                    </div>
                    <div className="flex gap-10 -mt-1">
                      <motion.div
                        className="w-4 h-2 rounded-full"
                        style={{ background: 'rgba(255, 182, 193, 0.6)' }}
                        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity }}
                      />
                      <motion.div
                        className="w-4 h-2 rounded-full"
                        style={{ background: 'rgba(255, 182, 193, 0.6)' }}
                        animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.2, 1] }}
                        transition={{ duration: 2.5, repeat: Infinity, delay: 0.2 }}
                      />
                    </div>
                    <motion.div
                      className="text-sm font-bold"
                      style={{ color: theme.accent }}
                      animate={{
                        scaleY: stressLevel < 30 ? [1, 1.4, 1] : stressLevel > 70 ? [1, 0.6, 1] : [1, 0.9, 1],
                        rotate: [0, 2, -2, 0],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {stressLevel > 70 ? '~_~' : stressLevel > 30 ? '^-^' : '^_^'}
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          <AnimatePresence>
            {ripples.map(r => (
              <motion.div
                key={r.id}
                initial={{ scale: 0.2, opacity: 0.8 }}
                animate={{ scale: 2.8, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: 'easeOut' }}
                className="absolute pointer-events-none"
                style={{
                  left: r.x,
                  top: r.y,
                  width: r.size,
                  height: r.size,
                  transform: 'translate(-50%, -50%)',
                  borderRadius: '50%',
                  border: `3px solid ${r.color}`,
                  boxShadow: `0 0 15px ${r.color}60, inset 0 0 10px ${r.color}30`,
                }}
              />
            ))}
          </AnimatePresence>

          {pokeCount > 0 && (
            <div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none">
              <motion.span
                key={pokeCount}
                initial={{ y: 0, opacity: 1 }}
                animate={{ y: -20, opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="text-xs font-bold"
                style={{ color: theme.accent }}
              >
                +{pokeCount}
              </motion.span>
            </div>
          )}

          <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-emerald-700/70 font-serif pointer-events-none">
            轻轻戳一戳 · 感受回弹的快乐
          </div>
        </div>
      </div>

      <div className="relative z-10 px-6 mt-5 pb-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">
            一戳一回弹 · 史莱姆越戳越多 · 压力越来越小
          </p>
        </div>
      </div>
    </div>
  );
}
