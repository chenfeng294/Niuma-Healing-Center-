import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';
import type { MoodType } from '../data/types';

interface NavCard {
  id: string;
  title: string;
  desc: string;
  emoji: string;
  from: string;
  to: string;
  route: string;
  badge?: string;
}

const CORE_FEATURES: NavCard[] = [
  { id: 'mood', title: '情绪自测', desc: '觉察当下感受', emoji: '💫', from: 'from-violet-400', to: 'to-purple-500', route: '__mood__', badge: '核心' },
  { id: 'meditate', title: '正念冥想', desc: '3-10分钟引导', emoji: '🧘', from: 'from-teal-400', to: 'to-emerald-500', route: '/meditation' },
  { id: 'breathing', title: '呼吸练习', desc: '4-4-6节奏', emoji: '🫁', from: 'from-sky-400', to: 'to-blue-500', route: '/breathing' },
  { id: 'sounds', title: '环境音', desc: '12种合成白噪音', emoji: '🎵', from: 'from-indigo-400', to: 'to-violet-500', route: '/sounds' },
];

const RELAX_FEATURES: NavCard[] = [
  { id: 'games', title: '解压小游戏', desc: '捏泡泡/切水果/挤痘痘', emoji: '🎮', from: 'from-rose-400', to: 'to-pink-500', route: '/games' },
  { id: 'puzzle', title: '禅意拼图', desc: '无计时无胜负', emoji: '🧩', from: 'from-fuchsia-400', to: 'to-purple-500', route: '/games/puzzle' },
  { id: 'livestream', title: '慢直播窗口', desc: '24h自然景陪伴', emoji: '🌌', from: 'from-slate-400', to: 'to-blue-500', route: '/live' },
];

const REFLECT_FEATURES: NavCard[] = [
  { id: 'quotes', title: '每日语录', desc: '原创治愈短句', emoji: '💬', from: 'from-amber-400', to: 'to-orange-500', route: '/quote' },
  { id: 'diary', title: '情绪日记', desc: '本地加密存储', emoji: '📔', from: 'from-yellow-400', to: 'to-amber-500', route: '/diary' },
  { id: 'offline', title: '线下疗愈', desc: '散步/泡澡/看云', emoji: '🌿', from: 'from-lime-400', to: 'to-green-500', route: '/offline' },
];

const GROWTH_FEATURES: NavCard[] = [
  { id: 'report', title: '疗愈报告', desc: '每周情绪可视化', emoji: '📊', from: 'from-emerald-400', to: 'to-teal-500', route: '/report' },
  { id: 'growth', title: '成长路径', desc: '从小白到大师', emoji: '🌱', from: 'from-green-400', to: 'to-emerald-500', route: '/growth' },
  { id: 'profile', title: '我的成就', desc: '徽章与打卡', emoji: '🏆', from: 'from-orange-400', to: 'to-red-500', route: '/profile' },
  { id: 'community', title: '社群广场', desc: '匿名温柔交流', emoji: '🌸', from: 'from-pink-400', to: 'to-rose-500', route: '/community' },
];

export function Home() {
  const navigate = useNavigate();
  const { setCurrentMood } = useStore();
  const [showMoodPicker, setShowMoodPicker] = useState(false);

  const moods: { label: string; emoji: string; gradient: string; moodType: MoodType }[] = [
    { label: '开心', emoji: '😊', gradient: 'from-yellow-200 to-orange-200', moodType: 'happy' },
    { label: '平静', emoji: '🌿', gradient: 'from-emerald-200 to-teal-200', moodType: 'calm' },
    { label: '低落', emoji: '😔', gradient: 'from-blue-200 to-indigo-200', moodType: 'sad' },
    { label: '烦躁', emoji: '😤', gradient: 'from-red-200 to-orange-200', moodType: 'angry' },
    { label: '焦虑', emoji: '😰', gradient: 'from-orange-200 to-rose-200', moodType: 'anxiety' },
    { label: '疲惫', emoji: '😫', gradient: 'from-purple-200 to-pink-200', moodType: 'tired' },
    { label: '麻木', emoji: '😶', gradient: 'from-slate-200 to-gray-300', moodType: 'numb' },
    { label: '崩溃', emoji: '💔', gradient: 'from-rose-300 to-pink-400', moodType: 'exhausted' },
  ];

  const handleMoodSelect = (moodType: MoodType) => {
    setCurrentMood(moodType);
    setShowMoodPicker(false);
    setTimeout(() => navigate('/recommend'), 200);
  };

  const handleRoute = (route: string) => {
    if (route === '__mood__') {
      setShowMoodPicker(true);
      return;
    }
    navigate(route);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-rose-50/40 via-background to-indigo-50/30 pb-8 overflow-x-hidden">
      {/* Header */}
      <header className="px-6 pt-10 pb-6">
        <div className="flex items-start justify-between">
          <div>
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="text-textSecondary text-sm mb-1"
            >
              今天，也请好好对待自己 ✨
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="font-serif text-3xl font-bold text-textPrimary leading-tight"
            >
              牛马治愈所
            </motion.h1>
          </div>
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/profile')}
            className="w-10 h-10 rounded-full bg-white shadow-sm border border-white/80 flex items-center justify-center text-xl"
          >
            🌷
          </motion.button>
        </div>
      </header>

      {/* Hero quick-action banner */}
      <section className="px-6 mb-6">
        <motion.button
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => navigate('/meditation/emergency-5min')}
          className="relative w-full text-left overflow-hidden bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-500 rounded-3xl p-5 text-white shadow-lg shadow-rose-500/25"
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-8 translate-x-8" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/10 translate-y-8 -translate-x-8" />

          <div className="relative flex items-start justify-between">
            <div className="flex-1 pr-3">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-xs font-bold backdrop-blur-sm mb-3">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                紧急疗愈入口
              </div>
              <h2 className="font-serif text-xl font-bold leading-tight mb-1.5">
                撑不住时，点这里
              </h2>
              <p className="text-sm text-white/80 leading-relaxed mb-3">
                5分钟呼吸引导 + 减压冥想
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 rounded-full text-xs font-bold backdrop-blur-sm">
                立即开始
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </div>
            <span className="text-5xl">🆘</span>
          </div>
        </motion.button>
      </section>

      {/* Core features - 2 col */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>🌟</span> 核心疗愈
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {CORE_FEATURES.map((card, i) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleRoute(card.route)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${card.from} ${card.to} text-white shadow-md hover:shadow-lg transition-shadow min-h-[110px]`}
            >
              {card.badge && (
                <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-white/30 text-[10px] font-bold backdrop-blur-sm">
                  {card.badge}
                </span>
              )}
              <span className="text-3xl block mb-3">{card.emoji}</span>
              <p className="font-serif text-base font-bold leading-tight mb-0.5">{card.title}</p>
              <p className="text-xs text-white/80 leading-tight">{card.desc}</p>
              <div className="absolute -bottom-2 -right-2 w-16 h-16 rounded-full bg-white/10" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Relax - 1 column wide cards */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>🎈</span> 解压放松
        </h3>
        <div className="grid gap-3">
          {RELAX_FEATURES.map((card, i) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRoute(card.route)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${card.from} ${card.to} text-white shadow-md hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-serif text-base font-bold leading-tight mb-1">{card.title}</p>
                  <p className="text-xs text-white/80">{card.desc}</p>
                </div>
                <span className="text-4xl">{card.emoji}</span>
              </div>
              <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-white/10 pointer-events-none" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Reflect features */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>📝</span> 记录与反思
        </h3>
        <div className="grid gap-3">
          {REFLECT_FEATURES.map((card, i) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 + i * 0.05 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleRoute(card.route)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${card.from} ${card.to} text-white shadow-md hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-serif text-base font-bold leading-tight mb-1">{card.title}</p>
                  <p className="text-xs text-white/80">{card.desc}</p>
                </div>
                <span className="text-3xl">{card.emoji}</span>
              </div>
              <div className="absolute -bottom-3 -left-3 w-16 h-16 rounded-full bg-white/10 pointer-events-none" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Growth features - 2 col */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>🌱</span> 成长与交流
        </h3>
        <div className="grid grid-cols-2 gap-3">
          {GROWTH_FEATURES.map((card, i) => (
            <motion.button
              key={card.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleRoute(card.route)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${card.from} ${card.to} text-white shadow-md hover:shadow-lg transition-shadow min-h-[110px]`}
            >
              <span className="text-3xl block mb-3">{card.emoji}</span>
              <p className="font-serif text-base font-bold leading-tight mb-0.5">{card.title}</p>
              <p className="text-xs text-white/80 leading-tight">{card.desc}</p>
              <div className="absolute -bottom-2 -right-2 w-14 h-14 rounded-full bg-white/10" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Closing quote */}
      <section className="px-6 mb-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="bg-gradient-to-br from-rose-100/70 via-amber-100/50 to-orange-100/60 rounded-3xl p-5 border border-white/80 text-center shadow-sm"
        >
          <span className="text-2xl block mb-2">🌷</span>
          <p className="font-serif text-sm text-textPrimary leading-relaxed">
            你不需要做一只永远旋转的陀螺，<br />
            累了就停下来，休息也是生活的一部分。
          </p>
        </motion.div>
      </section>

      {/* Mood picker modal */}
      {showMoodPicker && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-end"
          onClick={() => setShowMoodPicker(false)}
        >
          <motion.div
            initial={{ y: 400 }}
            animate={{ y: 0 }}
            exit={{ y: 400 }}
            onClick={e => e.stopPropagation()}
            className="bg-white rounded-t-3xl p-6 w-full max-w-full shadow-2xl"
          >
            <div className="w-12 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
            <h3 className="font-serif text-lg font-bold text-textPrimary mb-1 text-center">
              此刻的你，感觉如何？
            </h3>
            <p className="text-xs text-textSecondary text-center mb-5">
              没有对错，只是诚实觉察
            </p>
            <div className="grid grid-cols-4 gap-3 mb-4">
              {moods.map((mood, i) => (
                <motion.button
                  key={mood.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleMoodSelect(mood.moodType)}
                  className={`flex flex-col items-center p-3 rounded-2xl bg-gradient-to-br ${mood.gradient} shadow-sm hover:shadow-md transition-all`}
                >
                  <span className="text-3xl mb-1.5">{mood.emoji}</span>
                  <span className="text-xs font-medium text-textPrimary">{mood.label}</span>
                </motion.button>
              ))}
            </div>
            <button
              onClick={() => setShowMoodPicker(false)}
              className="w-full py-3 rounded-2xl bg-gray-50 text-textSecondary text-sm font-medium"
            >
              取消
            </button>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
