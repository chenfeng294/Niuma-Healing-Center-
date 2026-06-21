import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

export function TherapyReport() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<'week' | 'month'>('week');

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Mock data - would come from store in real app
  const stats = [
    { label: '冥想次数', value: 12, target: 14, emoji: '🧘', gradient: 'from-violet-300 to-indigo-400' },
    { label: '呼吸练习', value: 8, target: 10, emoji: '🫁', gradient: 'from-sky-300 to-blue-400' },
    { label: '环境音聆听', value: 15, target: 20, emoji: '🎵', gradient: 'from-emerald-300 to-teal-400' },
    { label: '日记记录', value: 5, target: 7, emoji: '📓', gradient: 'from-amber-300 to-orange-400' },
    { label: '小游戏解压', value: 9, target: 10, emoji: '🎮', gradient: 'from-rose-300 to-pink-400' },
    { label: '语录阅读', value: 18, target: 20, emoji: '💬', gradient: 'from-fuchsia-300 to-purple-400' },
  ];

  const moodCount = [
    { label: '平静', color: '#6ee7b7', count: 8 },
    { label: '疲惫', color: '#c4b5fd', count: 6 },
    { label: '低落', color: '#93c5fd', count: 4 },
    { label: '烦躁', color: '#fca5a5', count: 3 },
    { label: '开心', color: '#fcd34d', count: 5 },
    { label: '焦虑', color: '#fdba74', count: 4 },
  ];

  const total = moodCount.reduce((s, m) => s + m.count, 0);

  const insights = [
    { emoji: '🌿', title: '你每天都在坚持', desc: '连续 12 天打开过 App，比上个月多了 4 天' },
    { emoji: '☀️', title: '清晨是你的疗愈时段', desc: '你在早晨 7-9 点之间使用的频率最高' },
    { emoji: '💧', title: '疲惫出现的次数在减少', desc: '相比上一个周期，标记为「疲惫」的天数少了 3 天' },
    { emoji: '🫶', title: '你开始更温柔地对待自己', desc: '日记中出现了更多肯定自己的句子' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50/60 via-indigo-50/40 to-blue-50/40 pb-12">
      {/* Header */}
      <header className="sticky top-0 z-20 bg-white px-6 pt-8 pb-4 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 -ml-2 text-textPrimary hover:bg-black/5 rounded-full transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="flex-1">
            <p className="text-xs text-textSecondary">温柔地复盘</p>
            <h1 className="font-serif text-lg font-bold text-textPrimary">疗愈报告</h1>
          </div>
          <span className="text-3xl">📊</span>
        </div>
      </header>

      {/* Period toggle */}
      <section className="px-6 mb-6">
        <div className="inline-flex bg-white/80 border border-white/80 rounded-full p-1 shadow-sm w-full">
          {[
            { key: 'week' as const, label: '本周', emoji: '🌱' },
            { key: 'month' as const, label: '本月', emoji: '🌳' },
          ].map(opt => (
            <button
              key={opt.key}
              onClick={() => setPeriod(opt.key)}
              className={`flex-1 py-2 text-xs font-medium rounded-full transition-all ${
                period === opt.key
                  ? 'bg-gradient-to-br from-violet-400 to-indigo-500 text-white shadow-md'
                  : 'text-textSecondary'
              }`}
            >
              <span className="mr-1">{opt.emoji}</span>
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Summary card */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-violet-400 via-indigo-500 to-blue-500 rounded-3xl p-6 text-white shadow-lg shadow-violet-500/20 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full bg-white/10 -translate-y-10 translate-x-10" />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full bg-white/10 translate-y-10 -translate-x-8" />

          <p className="text-xs text-white/80 mb-1">{period === 'week' ? '这一周' : '这一月'}</p>
          <h2 className="font-serif text-2xl font-bold mb-4 leading-tight">
            你做得比你想象得更好 ✨
          </h2>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <p className="text-2xl font-bold font-serif">67</p>
              <p className="text-xs text-white/70">总疗愈次数</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-serif">3h</p>
              <p className="text-xs text-white/70">累计时长</p>
            </div>
            <div>
              <p className="text-2xl font-bold font-serif">12</p>
              <p className="text-xs text-white/70">连续天数</p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Therapy stats */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>📈</span> 各类型使用情况
        </h3>
        <div className="grid gap-3">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white/80 backdrop-blur rounded-2xl p-4 border border-white/80 shadow-sm"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{stat.emoji}</span>
                  <span className="text-sm font-medium text-textPrimary">{stat.label}</span>
                </div>
                <span className="text-xs text-textSecondary">{stat.value} / {stat.target}</span>
              </div>
              <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (stat.value / stat.target) * 100)}%` }}
                  transition={{ duration: 0.8, delay: i * 0.1 }}
                  className={`h-full rounded-full bg-gradient-to-r ${stat.gradient}`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Mood distribution */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>🌈</span> 情绪分布
        </h3>
        <div className="bg-white/80 backdrop-blur rounded-3xl p-5 border border-white/80 shadow-sm">
          {/* Donut-ish horizontal bar */}
          <div className="flex w-full h-8 rounded-full overflow-hidden shadow-inner mb-4">
            {moodCount.map((m) => (
              <div
                key={m.label}
                className="h-full"
                style={{
                  width: `${(m.count / total) * 100}%`,
                  backgroundColor: m.color,
                }}
                title={`${m.label} ${m.count}`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {moodCount.map((m) => (
              <div key={m.label} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: m.color }} />
                <span className="text-xs text-textSecondary">{m.label}</span>
                <span className="text-xs text-textPrimary font-bold ml-auto">{m.count}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Insights */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
          <span>✨</span> 给你的温柔观察
        </h3>
        <div className="grid gap-3">
          {insights.map((ins, i) => (
            <motion.div
              key={ins.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className="bg-gradient-to-br from-amber-50 via-rose-50 to-violet-50 rounded-2xl p-4 border border-white/80 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl flex-shrink-0">{ins.emoji}</span>
                <div>
                  <h4 className="text-sm font-bold text-textPrimary mb-1 font-serif">{ins.title}</h4>
                  <p className="text-xs text-textSecondary leading-relaxed">{ins.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Closing */}
      <section className="px-6">
        <div className="bg-gradient-to-br from-rose-100 via-pink-100 to-violet-100 rounded-3xl p-5 border border-white/80 text-center">
          <span className="text-4xl block mb-2">🌷</span>
          <p className="text-sm font-serif text-textPrimary leading-relaxed">
            无论数据显示什么，<br />
            你能够坚持到这里，已经很了不起了。
          </p>
        </div>
      </section>
    </div>
  );
}
