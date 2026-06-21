import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

interface Pimple {
  id: number;
  x: number;
  y: number;
  size: number;
  squeezed: boolean;
  type: 'whitehead' | 'blackhead' | 'cyst';
  skinTone: string;
  stage: 'idle' | 'pressed';
  squeezeProgress: number;
}

interface Splatter {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
}

const SKIN_TONES = [
  { name: '浅肤色', base: '#fae0e0', pimple: '#e08080', goo: 'rgba(220,180,180,0.7)' },
  { name: '自然色', base: '#f5c0c0', pimple: '#c87070', goo: 'rgba(200,150,150,0.7)' },
  { name: '健康色', base: '#f0b0b0', pimple: '#b06060', goo: 'rgba(190,140,140,0.7)' },
  { name: '小麦色', base: '#e8a0a0', pimple: '#a05050', goo: 'rgba(180,130,130,0.7)' },
];

const PIMPLE_TYPES = [
  { type: 'whitehead' as const, label: '白头', color: '#f5f5f5' },
  { type: 'blackhead' as const, label: '黑头', color: '#4a4a4a' },
  { type: 'cyst' as const, label: '囊肿', color: '#ef4444' },
];

function generatePimples(): Pimple[] {
  const list: Pimple[] = [];
  for (let i = 0; i < 10; i++) {
    const typeRoll = Math.random();
    let type: 'whitehead' | 'blackhead' | 'cyst';
    if (typeRoll < 0.5) type = 'whitehead';
    else if (typeRoll < 0.8) type = 'blackhead';
    else type = 'cyst';
    const size = type === 'cyst' ? 35 + Math.random() * 20 : 22 + Math.random() * 18;
    list.push({
      id: i,
      x: 8 + Math.random() * 84,
      y: 8 + Math.random() * 84,
      size,
      squeezed: false,
      type,
      skinTone: SKIN_TONES[0].base,
      stage: 'idle',
      squeezeProgress: 0,
    });
  }
  return list;
}

export function PimpleSqueeze() {
  const navigate = useNavigate();
  const [skinToneIdx, setSkinToneIdx] = useState(0);
  const [pimples, setPimples] = useState<Pimple[]>(generatePimples);
  const [count, setCount] = useState(0);
  const [splatters, setSplatters] = useState<Splatter[]>([]);
  const [satisfaction, setSatisfaction] = useState(0);
  const [lastSqueezeQuality, setLastSqueezeQuality] = useState('');
  const pressTimerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const skin = SKIN_TONES[skinToneIdx];
  const remaining = pimples.filter(p => !p.squeezed).length;

  const startSqueeze = (id: number, x: number, y: number, pimple: Pimple) => {
    if (pressTimerRef.current) clearInterval(pressTimerRef.current);

    setPimples(prev => prev.map(p => p.id === id ? { ...p, stage: 'pressed' as const } : p));

    let progress = 0;
    pressTimerRef.current = setInterval(() => {
      progress += 10;
      setPimples(prev => prev.map(p => p.id === id ? { ...p, squeezeProgress: Math.min(progress, 100) } : p));

      if (progress >= 100) {
        clearInterval(pressTimerRef.current);
        const quality = pimple.type === 'cyst' ? '超大颗！超满足！' : pimple.type === 'blackhead' ? '挤出来了！好爽！' : '完美！皮肤变干净了！';

        setPimples(prev => prev.map(p => p.id === id ? { ...p, squeezed: true } : p));
        setCount(c => c + 1);
        setSatisfaction(s => Math.min(100, s + (pimple.type === 'cyst' ? 15 : pimple.type === 'blackhead' ? 10 : 8)));
        setLastSqueezeQuality(quality);

        const newSplatters: Splatter[] = Array.from({ length: 6 }, (_, i) => ({
          id: Date.now() + i,
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 8,
          size: 8 + Math.random() * 12,
          color: skin.goo,
        }));
        setSplatters(prev => [...prev, ...newSplatters]);
        setTimeout(() => setSplatters(prev => prev.filter(s => !newSplatters.find(ns => ns.id === s.id))), 800);
      }
    }, 50);
  };

  const cancelSqueeze = (id: number) => {
    if (pressTimerRef.current) {
      clearInterval(pressTimerRef.current);
      setPimples(prev => prev.map(p => p.id === id ? { ...p, stage: 'idle' as const, squeezeProgress: 0 } : p));
    }
  };

  const resetGame = () => {
    setPimples(generatePimples());
    setCount(0);
    setSatisfaction(0);
    setLastSqueezeQuality('');
  };

  const changeSkinTone = (idx: number) => {
    setSkinToneIdx(idx);
    setPimples(generatePimples());
    setCount(0);
    setSatisfaction(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/60 via-pink-50/40 to-fuchsia-50/40 overflow-hidden">
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-24 left-8 w-36 h-36 rounded-full bg-rose-200/40 blur-2xl" />
        <div className="absolute bottom-32 right-6 w-40 h-40 rounded-full bg-pink-200/40 blur-2xl" />
      </div>

      <header className="sticky top-0 z-20 flex items-center gap-3 px-6 pt-8 pb-4 bg-white shadow-sm">
        <button onClick={() => navigate('/games')} className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div className="flex-1">
          <h1 className="font-serif text-lg font-bold text-textPrimary">挤痘痘</h1>
          <p className="text-xs text-textSecondary">长按挤出 · 享受治愈的爽感</p>
        </div>
        <span className="text-3xl">💢</span>
      </header>

      {/* Skin tone selector */}
      <div className="relative z-10 px-6 mb-3">
        <p className="text-[10px] text-center text-rose-600 mb-2 font-serif">选择肤色</p>
        <div className="flex justify-center gap-2">
          {SKIN_TONES.map((s, i) => (
            <button
              key={i}
              onClick={() => changeSkinTone(i)}
              className={`w-9 h-9 rounded-full border-2 transition-all ${skinToneIdx === i ? 'border-gray-800 scale-110 shadow-lg' : 'border-white/60 shadow-sm'}`}
              style={{ background: s.base }}
              title={s.name}
            />
          ))}
        </div>
      </div>

      {/* Score bar */}
      <div className="relative z-10 px-6 mb-4">
        <div className="flex items-center justify-between bg-white/70 backdrop-blur rounded-2xl p-3 shadow-sm border border-white/80">
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">已挤掉</p>
            <p className="text-xl font-bold text-rose-500 font-serif">{count}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">剩余</p>
            <p className="text-xl font-bold text-pink-500 font-serif">{remaining}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <p className="text-xs text-textSecondary">满足度</p>
            <p className="text-xs font-bold text-rose-600 font-serif">{satisfaction >= 80 ? '💯' : satisfaction >= 50 ? '😊' : '🙂'}</p>
          </div>
          <div className="w-px h-8 bg-gray-200" />
          <div className="text-center flex-1">
            <button onClick={resetGame} className="text-xs text-textSecondary hover:text-primary transition-colors">
              <span className="block text-lg">🔄</span>重置
            </button>
          </div>
        </div>

        <div className="mt-2 h-2 rounded-full bg-gray-100 overflow-hidden">
          <motion.div
            className="h-full rounded-full"
            animate={{ width: `${satisfaction}%`, background: satisfaction >= 80 ? 'linear-gradient(90deg, #fda4af, #f43f5e)' : satisfaction >= 50 ? 'linear-gradient(90deg, #fecdd3, #fb7185)' : 'linear-gradient(90deg, #ffe4e6, #fda4af)' }}
            transition={{ duration: 0.4 }}
          />
        </div>

        <AnimatePresence>
          {lastSqueezeQuality && (
            <motion.div key={lastSqueezeQuality} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center mt-2">
              <span className="text-xs text-rose-500 font-serif">{lastSqueezeQuality}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Pimple type legend */}
      <div className="relative z-10 px-6 mb-3">
        <div className="flex justify-center gap-3">
          {PIMPLE_TYPES.map(t => (
            <div key={t.type} className="flex items-center gap-1 text-[10px] text-textSecondary">
              <span style={{ color: t.color }}>●</span>
              <span>{t.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Skin area */}
      <div className="relative z-10 px-4">
        <div
          className="relative mx-auto bg-gradient-to-br from-rose-50/80 via-pink-50/70 to-fuchsia-50/80 backdrop-blur-sm rounded-3xl border-2 border-white/80 shadow-inner overflow-hidden"
          style={{ height: '55vh', maxWidth: '500px' }}
        >
          {/* Skin background */}
          <div className="absolute inset-0 opacity-90" style={{ background: `radial-gradient(ellipse at 30% 30%, ${skin.base}88 0%, ${skin.base}55 50%, ${skin.base}33 100%)` }} />

          {/* Pore texture */}
          <div className="absolute inset-0 pointer-events-none">
            {Array.from({ length: 50 }).map((_, i) => (
              <div key={i} className="absolute rounded-full" style={{ left: `${(i * 17 + 3) % 95}%`, top: `${(i * 23 + 5) % 95}%`, width: '2px', height: '2px', background: `${skin.goo}30` }} />
            ))}
          </div>

          {/* Pimples */}
          <AnimatePresence>
            {pimples.map(p => {
              if (p.squeezed) {
                return (
                  <motion.div key={p.id} initial={{ opacity: 1, scale: 1 }} animate={{ opacity: 0, scale: 0.3 }} transition={{ duration: 0.5 }} className="absolute pointer-events-none"
                    style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.size}px`, height: `${p.size}px`, transform: 'translate(-50%, -50%)', background: `radial-gradient(circle, ${skin.goo} 0%, transparent 70%)` }} />
                );
              }

              const pimpleType = PIMPLE_TYPES.find(t => t.type === p.type) || PIMPLE_TYPES[0];
              const isPressed = p.stage === 'pressed';

              return (
                <motion.button
                  key={p.id}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileTap={{ scale: 0.85 }}
                  whileHover={{ scale: 1.05 }}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    const rect = (e.currentTarget as HTMLElement).closest('div[style*="55vh"]')?.getBoundingClientRect();
                    if (!rect) return;
                    const px = ((e.clientX - rect.left) / rect.width) * 100;
                    const py = ((e.clientY - rect.top) / rect.height) * 100;
                    startSqueeze(p.id, px, py, p);
                  }}
                  onPointerUp={() => cancelSqueeze(p.id)}
                  onPointerLeave={() => cancelSqueeze(p.id)}
                  className="absolute cursor-pointer"
                  style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.size}px`, height: `${p.size}px`, transform: `translate(-50%, -50%) scale(${isPressed ? 0.8 : 1})` }}
                >
                  <div className="absolute inset-0 rounded-full" style={{
                    background: p.type === 'whitehead' ? `radial-gradient(circle at 35% 35%, #ffffff 0%, ${skin.pimple} 60%, ${skin.goo} 100%)`
                      : p.type === 'blackhead' ? `radial-gradient(circle at 35% 35%, #888 0%, ${skin.pimple} 60%, ${skin.goo} 100%)`
                      : `radial-gradient(circle at 35% 35%, #ff9090 0%, ${skin.pimple} 40%, ${skin.goo} 100%)`,
                    boxShadow: p.type === 'cyst' ? `0 2px 8px ${skin.pimple}60, 0 1px 3px ${skin.pimple}40` : `0 1px 4px ${skin.pimple}40`,
                  }} />
                  <div className="absolute rounded-full" style={{ top: '25%', left: '25%', width: '40%', height: '40%', background: pimpleType.color, opacity: p.type === 'whitehead' ? 0.9 : p.type === 'blackhead' ? 0.7 : 0.5 }} />
                  <div className="absolute rounded-full" style={{ top: '15%', left: '25%', width: '30%', height: '25%', background: 'rgba(255,255,255,0.5)' }} />
                  {p.squeezeProgress > 0 && (
                    <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="48" fill="none" stroke={pimpleType.color} strokeWidth="4"
                        strokeDasharray={`${p.squeezeProgress * 3.02} 302`} strokeLinecap="round" transform="rotate(-90 50 50)" opacity="0.7" />
                    </svg>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>

          {/* Splatters */}
          {splatters.map(s => (
            <motion.div key={s.id} initial={{ scale: 0.3, opacity: 1 }} animate={{ scale: 2.5, opacity: 0 }} transition={{ duration: 0.7 }} className="absolute rounded-full pointer-events-none"
              style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size, background: s.color, transform: 'translate(-50%, -50%)' }} />
          ))}

          {/* All done */}
          <AnimatePresence>
            {remaining === 0 && (
              <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm rounded-3xl">
                <span className="text-6xl mb-3">🌸</span>
                <h2 className="font-serif text-xl font-bold text-textPrimary mb-1">皮肤清爽了！</h2>
                <p className="text-sm text-textSecondary mb-1">心里的疙瘩也跟着消失了</p>
                <p className="text-xs text-rose-500 mb-4">一共挤了 {count} 颗 · 满足度 {satisfaction}%</p>
                <button onClick={resetGame} className="px-6 py-3 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 text-white font-bold shadow-lg shadow-rose-500/30">再来一轮</button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-rose-700/70 font-serif pointer-events-none">长按挤出 · 不要太用力哦 🌸</div>
        </div>
      </div>

      <div className="relative z-10 px-6 mt-4 pb-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">轻轻一捏 · 烦恼都被挤出去了 ✨</p>
        </div>
      </div>
    </div>
  );
}
