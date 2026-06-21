import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Level {
  level: number;
  title: string;
  subtitle: string;
  emoji: string;
  gradient: string;
  unlock: string[];
  target: number; // 达到的使用次数
}

const LEVELS: Level[] = [
  {
    level: 1,
    title: '情绪小白',
    subtitle: '开始留意自己的感受',
    emoji: '🌱',
    gradient: 'from-lime-200 to-emerald-300',
    unlock: ['情绪自测', '每日语录'],
    target: 0,
  },
  {
    level: 2,
    title: '呼吸学徒',
    subtitle: '学会用呼吸调整节奏',
    emoji: '🍃',
    gradient: 'from-teal-200 to-cyan-300',
    unlock: ['呼吸练习', '环境音场景'],
    target: 5,
  },
  {
    level: 3,
    title: '正念探索者',
    subtitle: '愿意用 5 分钟和自己相处',
    emoji: '🧘',
    gradient: 'from-violet-200 to-purple-300',
    unlock: ['全部冥想内容', '情绪日记'],
    target: 15,
  },
  {
    level: 4,
    title: '解压能手',
    subtitle: '知道什么时候需要停下来',
    emoji: '🎮',
    gradient: 'from-rose-200 to-pink-300',
    unlock: ['解压小游戏', '禅意拼图'],
    target: 30,
  },
  {
    level: 5,
    title: '疗愈旅人',
    subtitle: '开始与情绪和平共处',
    emoji: '🌼',
    gradient: 'from-amber-200 to-orange-300',
    unlock: ['慢直播窗口', '线下疗愈指引'],
    target: 60,
  },
  {
    level: 6,
    title: '疗愈大师',
    subtitle: '温柔地对待自己和世界',
    emoji: '🌸',
    gradient: 'from-fuchsia-200 to-violet-300',
    unlock: ['疗愈报告', '社群广场'],
    target: 100,
  },
];

// Current progress - mock value, would be from store
const CURRENT_USE_COUNT = 22;
const CURRENT_LEVEL = LEVELS.find(l => CURRENT_USE_COUNT < l.target ? false : true) || LEVELS[2];

export function GrowthPath() {
  const navigate = useNavigate();

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-lime-50/60 via-emerald-50/40 to-teal-50/40 pb-12">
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
            <p className="text-xs text-textSecondary">你的成长路径</p>
            <h1 className="font-serif text-lg font-bold text-textPrimary">慢慢长大</h1>
          </div>
          <span className="text-3xl">🌿</span>
        </div>
      </header>

      {/* Current status */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className={`bg-gradient-to-br ${CURRENT_LEVEL.gradient} rounded-3xl p-6 shadow-lg relative overflow-hidden`}
        >
          <div className="absolute top-0 right-0 w-36 h-36 rounded-full bg-white/20 -translate-y-10 translate-x-10" />
          <div className="absolute bottom-0 left-0 w-28 h-28 rounded-full bg-white/10 translate-y-10 -translate-x-8" />

          <div className="relative flex items-start justify-between">
            <div>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-white/40 backdrop-blur rounded-full text-xs font-bold text-gray-800 mb-3">
                Lv. {CURRENT_LEVEL.level}
              </span>
              <h2 className="font-serif text-2xl font-bold text-gray-900 mb-1">
                {CURRENT_LEVEL.title}
              </h2>
              <p className="text-sm text-gray-800/80">{CURRENT_LEVEL.subtitle}</p>
            </div>
            <span className="text-5xl drop-shadow">{CURRENT_LEVEL.emoji}</span>
          </div>

          {/* Progress */}
          <div className="relative mt-5">
            <div className="flex items-center justify-between text-xs text-gray-800 mb-2">
              <span>距下一等级</span>
              <span>{CURRENT_USE_COUNT} / {(CURRENT_LEVEL.target + 15)}</span>
            </div>
            <div className="h-3 rounded-full bg-white/30 overflow-hidden shadow-inner">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (CURRENT_USE_COUNT / (CURRENT_LEVEL.target + 15)) * 100)}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-white to-emerald-100"
              />
            </div>
          </div>
        </motion.div>
      </section>

      {/* Timeline */}
      <section className="px-6 mb-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-4 flex items-center gap-2">
          <span>🗺️</span> 成长地图
        </h3>

        <div className="relative">
          {/* Vertical line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gradient-to-b from-lime-200 via-emerald-300 to-teal-400" />

          <div className="space-y-4">
            {LEVELS.map((lv, i) => {
              const isActive = lv.level === CURRENT_LEVEL.level;
              const isPast = lv.level < CURRENT_LEVEL.level;
              const isFuture = lv.level > CURRENT_LEVEL.level;

              return (
                <motion.div
                  key={lv.level}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.08 }}
                  className="relative flex items-start gap-4"
                >
                  {/* Dot */}
                  <div
                    className={`relative z-10 w-12 h-12 flex-shrink-0 rounded-full flex items-center justify-center shadow-md border-4 ${
                      isPast
                        ? 'bg-gradient-to-br from-emerald-300 to-teal-400 border-white'
                        : isActive
                        ? 'bg-gradient-to-br from-amber-200 to-orange-300 border-white ring-4 ring-orange-200/50'
                        : 'bg-white border-gray-200'
                    }`}
                  >
                    <span className="text-xl">{lv.emoji}</span>
                  </div>

                  {/* Card */}
                  <div className="flex-1 min-w-0">
                    <div
                      className={`rounded-2xl p-4 ${
                        isPast
                          ? `bg-gradient-to-br ${lv.gradient} opacity-70`
                          : isActive
                          ? `bg-gradient-to-br ${lv.gradient} shadow-lg`
                          : 'bg-white/70 border border-white/80'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-bold text-textPrimary/70">Lv.{lv.level}</span>
                        {isPast && <span className="text-xs text-emerald-700 font-bold">✓ 已达成</span>}
                        {isActive && (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-white/50 text-orange-800 font-bold">
                            当前
                          </span>
                        )}
                      </div>
                      <h4 className={`font-serif font-bold ${isFuture ? 'text-textSecondary' : 'text-gray-900'} mb-0.5`}>
                        {lv.title}
                      </h4>
                      <p className={`text-xs ${isFuture ? 'text-textSecondary/70' : 'text-gray-800/70'} mb-2`}>
                        {lv.subtitle}
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {lv.unlock.map(u => (
                          <span
                            key={u}
                            className={`text-[10px] px-2 py-0.5 rounded-full ${
                              isPast || isActive
                                ? 'bg-white/50 text-gray-800'
                                : 'bg-gray-100 text-textSecondary'
                            }`}
                          >
                            {isFuture ? '🔒 ' : ''}{u}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Encouragement */}
      <section className="px-6">
        <div className="text-center py-4 rounded-2xl bg-gradient-to-br from-amber-50 via-rose-50 to-violet-50 border border-white/80">
          <span className="text-2xl block mb-1">🌱</span>
          <p className="text-xs text-textSecondary font-serif leading-relaxed">
            你不需要一口气达到山顶。<br />
            每一次停下来深呼吸，都是在往上走一步。
          </p>
        </div>
      </section>
    </div>
  );
}
