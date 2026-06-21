import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface SoundItem {
  id: string;
  type: string;
  name: string;
  icon: string;
  description: string;
  from: string;
  to: string;
}

const SOUNDS: SoundItem[] = [
  { id: 'rain', type: 'rain', name: '雨声', icon: '🌧️', description: '淅沥的雨滴声', from: 'from-sky-400', to: 'to-slate-600' },
  { id: 'forest', type: 'forest', name: '森林', icon: '🌲', description: '树叶沙沙与鸟鸣', from: 'from-emerald-400', to: 'to-teal-700' },
  { id: 'waves', type: 'waves', name: '海浪', icon: '🌊', description: '浪潮一次次涌来', from: 'from-cyan-400', to: 'to-blue-700' },
  { id: 'wind', type: 'wind', name: '微风', icon: '🌬️', description: '轻柔的风吹过', from: 'from-blue-300', to: 'to-indigo-500' },
  { id: 'fire', type: 'fire', name: '篝火', icon: '🔥', description: '温暖的噼啪声', from: 'from-orange-400', to: 'to-red-700' },
  { id: 'cafe', type: 'cafe', name: '咖啡馆', icon: '☕', description: '人声低语和杯盏碰撞', from: 'from-amber-400', to: 'to-amber-800' },
  { id: 'stream', type: 'stream', name: '溪流', icon: '💧', description: '潺潺的流水声', from: 'from-teal-300', to: 'to-cyan-700' },
  { id: 'thunder', type: 'thunder', name: '雷雨', icon: '⛈️', description: '远处雷声滚滚', from: 'from-slate-500', to: 'to-slate-800' },
  { id: 'bowl', type: 'bowl', name: '颂钵', icon: '🔔', description: '持续的泛音振荡', from: 'from-amber-300', to: 'to-orange-700' },
  { id: 'bells', type: 'bells', name: '风铃', icon: '🎐', description: '清脆的铃音随风', from: 'from-violet-300', to: 'to-fuchsia-600' },
  { id: 'birds', type: 'birds', name: '鸟鸣', icon: '🐦', description: '清晨自然的歌唱', from: 'from-yellow-300', to: 'to-green-600' },
  { id: 'piano', type: 'piano', name: '钢琴', icon: '🎹', description: '缓慢的钢琴旋律', from: 'from-indigo-400', to: 'to-purple-800' },
];

export function SoundList() {
  const navigate = useNavigate();
  const [activeSounds, setActiveSounds] = useState<Set<string>>(new Set());

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggle = (id: string) => {
    const next = new Set(activeSounds);
    if (next.has(id)) {
      next.delete(id);
    } else {
      next.add(id);
    }
    setActiveSounds(next);
  };

  const goToMix = () => {
    if (activeSounds.size > 0) {
      navigate(`/soundscape/${Array.from(activeSounds)[0]}`);
    } else {
      navigate('/soundscape/rain');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-background to-purple-50/40 pb-8">
      {/* Header */}
      <header className="sticky top-0 z-20 px-6 pt-10 pb-4 bg-white shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 text-textSecondary hover:bg-white/60 rounded-full transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="w-10" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-textPrimary leading-tight">环境音效</h1>
        <p className="text-sm text-textSecondary mt-1">
          {activeSounds.size > 0 ? `已选 ${activeSounds.size} 个声音` : '选择你喜欢的声音组合'}
        </p>
      </header>

      {/* Action Bar */}
      {activeSounds.size > 0 && (
        <section className="px-6 mb-6">
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            whileTap={{ scale: 0.98 }}
            onClick={goToMix}
            className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-3xl py-4 shadow-xl shadow-purple-300/30 font-medium"
          >
            开始混合播放 {activeSounds.size > 0 && `(${activeSounds.size})`}
          </motion.button>
        </section>
      )}

      {/* Sounds Grid */}
      <section className="px-6">
        <div className="grid grid-cols-2 gap-3">
          {SOUNDS.map((sound, index) => {
            const isActive = activeSounds.has(sound.id);
            return (
              <motion.button
                key={sound.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index, duration: 0.3 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => toggle(sound.id)}
                className={`relative rounded-3xl p-4 text-left overflow-hidden transition-all ${
                  isActive
                    ? `bg-gradient-to-br ${sound.from} ${sound.to} shadow-xl scale-100 text-white`
                    : `bg-white shadow-sm hover:shadow-md`
                }`}
              >
                {/* Active indicator */}
                {isActive && (
                  <div className="absolute top-3 right-3 flex items-center justify-center">
                    <div className="w-3 h-3 bg-white rounded-full animate-pulse shadow-lg" />
                  </div>
                )}

                {/* Decorative glow */}
                <div className={`absolute top-0 right-0 w-20 h-20 rounded-full -mr-8 -mt-8 bg-gradient-to-br ${sound.from} ${sound.to} ${isActive ? 'opacity-30' : 'opacity-10'}`} />

                <div className="relative">
                  <span className="text-4xl block mb-3">{sound.icon}</span>
                  <p className={`font-serif font-bold mb-1 ${isActive ? 'text-white' : 'text-textPrimary'}`}>{sound.name}</p>
                  <p className={`text-xs leading-relaxed ${isActive ? 'text-white/80' : 'text-textSecondary'}`}>{sound.description}</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Description */}
      <section className="px-6 mt-8 mb-4">
        <div className="bg-white/60 rounded-3xl p-5 text-center">
          <p className="font-serif text-textPrimary text-sm leading-relaxed">
            你可以选择多个声音，创造自己的氛围
          </p>
          <p className="text-xs text-textSecondary mt-2">
            雨声配篝火 · 海浪配风铃 · 森林配钢琴
          </p>
        </div>
      </section>
    </div>
  );
}
