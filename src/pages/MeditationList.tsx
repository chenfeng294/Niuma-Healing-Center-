import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import meditationsData from '../data/meditations.json';
import type { Meditation } from '../data/types';

const sceneGroups: { key: string; label: string; icon: string; color: string }[] = [
  { key: 'all', label: '全部', icon: '✨', color: 'text-gray-700' },
  { key: 'emergency', label: '紧急', icon: '🆘', color: 'text-rose-700' },
  { key: 'morning', label: '清晨', icon: '🌅', color: 'text-amber-700' },
  { key: 'lunch', label: '午休', icon: '🍃', color: 'text-emerald-700' },
  { key: 'meeting', label: '会议', icon: '💼', color: 'text-slate-700' },
  { key: 'commute', label: '通勤', icon: '🚇', color: 'text-indigo-700' },
  { key: 'overtime', label: '加班', icon: '⚡', color: 'text-purple-700' },
  { key: 'sleep', label: '睡前', icon: '🌙', color: 'text-blue-800' },
  { key: 'calm', label: '放松', icon: '🌿', color: 'text-teal-700' },
];

export function MeditationList() {
  const navigate = useNavigate();
  const meditations = meditationsData as Meditation[];

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const formatDuration = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return s > 0 ? `${m}分${s}秒` : `${m}分钟`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-background to-teal-50/50 pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white px-6 pt-8 pb-4 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <p className="text-xs text-textSecondary">深呼吸 · 放松身心</p>
            <h1 className="font-serif text-xl font-bold text-textPrimary">正念冥想</h1>
          </div>
          <span className="text-3xl">🧘</span>
        </div>
      </header>

      {/* Intro banner */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-teal-50 via-emerald-100 to-green-200 text-gray-800 rounded-3xl p-5 shadow-sm border border-white/60"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-lg font-bold mb-1">给自己一点时间</h2>
              <p className="text-xs text-gray-600 leading-relaxed">
                3-10 分钟引导式冥想，专为职场人群设计
              </p>
            </div>
            <span className="text-4xl">🪷</span>
          </div>
        </motion.div>
      </section>

      {/* Scene tag cloud */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3">按场景筛选</h3>
        <div className="flex flex-wrap gap-2">
          {sceneGroups.map((group) => {
            const count = group.key === 'all'
              ? meditations.length
              : meditations.filter(m => m.scene === group.key).length;
            return (
              <span
                key={group.key}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white shadow-sm border border-gray-100 text-xs font-medium text-textSecondary"
              >
                <span>{group.icon}</span>
                <span>{group.label}</span>
                <span className="text-gray-400 ml-0.5">· {count}</span>
              </span>
            );
          })}
        </div>
      </section>

      {/* Meditation cards grid */}
      <section className="px-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3">
          全部冥想 · 共 {meditations.length} 个
        </h3>
        <div className="grid gap-3">
          {meditations.map((m, index) => (
            <motion.button
              key={m.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(`/meditation/${m.id}`)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${m.visualTheme.from} ${m.visualTheme.to} text-gray-800 shadow-sm hover:shadow-md border border-white/60 transition-shadow`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-gray-800/10 text-xs font-medium">
                      {m.sceneLabel}
                    </span>
                    <span className="text-xs text-gray-500">{formatDuration(m.duration)}</span>
                  </div>
                  <h4 className="font-serif text-base font-bold leading-tight mb-1.5">
                    {m.title}
                  </h4>
                  <p className="text-xs text-gray-600 leading-relaxed line-clamp-2">
                    {m.description}
                  </p>
                </div>
                <div className="flex flex-col items-center ml-3">
                  <span className="text-3xl mb-1">{m.visualTheme.emoji}</span>
                  <div className="w-8 h-8 rounded-full bg-gray-800/10 flex items-center justify-center">
                    <svg className="w-4 h-4 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </div>
                </div>
              </div>
              <div className="absolute -top-8 -right-8 w-24 h-24 rounded-full bg-gray-800/5 pointer-events-none" />
              <div className="absolute -bottom-6 -left-6 w-20 h-20 rounded-full bg-gray-800/5 pointer-events-none" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Footer tip */}
      <section className="px-6 mt-8">
        <div className="text-center py-4 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <span className="text-2xl block mb-1">🌱</span>
          <p className="text-xs text-textSecondary font-serif">
            每天只需要 5 分钟，持续练习带来真正的改变
          </p>
        </div>
      </section>
    </div>
  );
}
