import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/useStore';

interface BreathingPattern {
  id: string;
  name: string;
  description: string;
  cycle: number;
  inhale: number;
  hold: number;
  exhale: number;
}

const PATTERNS: BreathingPattern[] = [
  {
    id: '4-7-8',
    name: '4-7-8 呼吸',
    description: '最经典的放松方法，吸入4秒，屏住7秒，呼出8秒',
    cycle: 19,
    inhale: 4,
    hold: 7,
    exhale: 8,
  },
  {
    id: '4-4-4',
    name: '方形呼吸',
    description: '稳定的节奏，帮助集中注意力',
    cycle: 12,
    inhale: 4,
    hold: 4,
    exhale: 4,
  },
  {
    id: '2-1-3',
    name: '快速平静',
    description: '短而深的呼吸，紧急情况下使用',
    cycle: 6,
    inhale: 2,
    hold: 1,
    exhale: 3,
  },
  {
    id: '5-5-5',
    name: '舒缓呼吸',
    description: '均匀的呼吸节奏，日常放松使用',
    cycle: 15,
    inhale: 5,
    hold: 5,
    exhale: 5,
  },
];

export function Breathing() {
  const navigate = useNavigate();
  const [pattern, setPattern] = useState<BreathingPattern>(PATTERNS[0]);
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const timerRef = useRef<number | null>(null);
  const { incrementTherapyCount, incrementBreathing } = useStore();

  const startSession = () => {
    setIsActive(true);
    setCycles(0);
    runCycle(0);
  };

  const runCycle = (cycleCount: number) => {
    // inhale phase
    setPhase('inhale');
    timerRef.current = window.setTimeout(() => {
      setPhase('hold');
      timerRef.current = window.setTimeout(() => {
        setPhase('exhale');
        timerRef.current = window.setTimeout(() => {
          const next = cycleCount + 1;
          setCycles(next);
          if (next >= 5) {
            // complete
            setPhase('idle');
            setIsActive(false);
            incrementTherapyCount(3);
            incrementBreathing();
          } else {
            runCycle(next);
          }
        }, pattern.exhale * 1000);
      }, pattern.hold * 1000);
    }, pattern.inhale * 1000);
  };

  const stop = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }
    setIsActive(false);
    setPhase('idle');
    if (cycles > 0) {
      incrementTherapyCount(cycles);
    }
  };

  const phaseText = () => {
    switch (phase) {
      case 'inhale': return '吸气';
      case 'hold': return '屏住';
      case 'exhale': return '呼气';
      default: return '准备';
    }
  };

  const circleSize = phase === 'inhale' ? 260 : phase === 'exhale' ? 200 : 230;

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-100 via-cyan-50 to-emerald-100 flex flex-col relative overflow-hidden">
      <div className="absolute top-0 left-0 w-80 h-80 bg-teal-200/30 rounded-full -translate-x-1/3 -translate-y-1/3 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-emerald-200/30 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <header className="sticky top-0 z-20 flex items-center justify-between px-6 pt-10 pb-4 bg-white shadow-sm">
        <button
          onClick={() => navigate('/')}
          className="p-2 text-textSecondary hover:bg-white/60 rounded-full transition-colors"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="font-serif font-bold text-textPrimary">呼吸练习</h1>
        <div className="w-10" />
      </header>

      <main className="relative z-10 flex-1 flex flex-col items-center px-6">
        {/* Breathing Circle */}
        <div className="flex-1 flex items-center justify-center w-full my-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={isActive ? 'active' : 'inactive'}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: [0.9, 1.05], opacity: 1 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <motion.div
                animate={{ scale: isActive && phase === 'inhale' ? 1.1 : isActive && phase === 'exhale' ? 0.9 : 1 }}
                transition={{ duration: pattern.inhale, ease: 'easeInOut' }}
                className="relative"
              >
                <div
                  className="rounded-full bg-gradient-to-br from-teal-300 via-cyan-200 to-emerald-300 flex items-center justify-center shadow-2xl shadow-teal-300/50 mx-auto"
                  style={{ width: circleSize, height: circleSize, transition: 'width 0.8s ease-in-out, height 0.8s ease-in-out' }}
                >
                  <div className="text-center">
                    <p className="font-serif text-3xl font-bold text-teal-800 mb-2">
                      {phaseText()}
                    </p>
                    {isActive && (
                      <p className="text-sm text-teal-700">
                        第 {cycles + 1} / 5 轮
                      </p>
                    )}
                    {!isActive && (
                      <p className="text-xs text-teal-600 max-w-48 leading-relaxed">
                        跟随圆圈的起伏呼吸
                      </p>
                    )}
                  </div>
                </div>
              </motion.div>

              {/* Outer rings */}
              <motion.div
                animate={{ scale: isActive ? [1, 1.2, 1] : 1, opacity: isActive ? [0.3, 0.1, 0.3] : 0.2 }}
                transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full border-2 border-teal-300/50"
              />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-6"
        >
          <p className="text-sm text-textSecondary leading-relaxed">
            吸气 {pattern.inhale} 秒 · 屏息 {pattern.hold} 秒 · 呼气 {pattern.exhale} 秒
          </p>
        </motion.div>

        {/* Control button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={isActive ? stop : startSession}
          className={`px-10 py-4 rounded-full font-bold text-white shadow-xl transition-all mb-4 ${
            isActive
              ? 'bg-gradient-to-r from-rose-400 to-pink-500 shadow-rose-300/50'
              : 'bg-gradient-to-r from-teal-400 to-emerald-500 shadow-emerald-300/50'
          }`}
        >
          {isActive ? '结束' : '开始练习'}
        </motion.button>

        {/* Pattern selection */}
        <div className="w-full mb-6">
          <p className="text-xs text-textSecondary mb-3 text-center">切换呼吸节奏</p>
          <div className="grid grid-cols-2 gap-2">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                disabled={isActive}
                onClick={() => setPattern(p)}
                className={`p-3 rounded-2xl text-left transition-all ${
                  pattern.id === p.id
                    ? 'bg-gradient-to-br from-teal-400 to-emerald-500 text-white shadow-md'
                    : 'bg-white/70 text-textPrimary hover:bg-white shadow-sm'
                } ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <p className="text-sm font-bold mb-1">{p.name}</p>
                <p className={`text-xs leading-relaxed ${pattern.id === p.id ? 'text-white/80' : 'text-textSecondary/80'}`}>
                  {p.description}
                </p>
              </button>
            ))}
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 pb-6 text-center">
        <p className="text-xs text-textSecondary/70">
          跟随节奏深呼吸 · 感受身体一点点放松下来
        </p>
      </footer>
    </div>
  );
}
