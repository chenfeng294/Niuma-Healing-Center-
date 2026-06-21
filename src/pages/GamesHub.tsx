import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const games: {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  from: string;
  to: string;
  route: string;
}[] = [
  {
    id: 'bubble',
    title: '捏泡泡',
    subtitle: '戳破的瞬间，烦恼也跟着消散',
    emoji: '🫧',
    from: 'from-sky-300',
    to: 'to-blue-500',
    route: '/games/bubble',
  },
  {
    id: 'fruit',
    title: '切水果',
    subtitle: '挥刀的瞬间，压力也一起切碎',
    emoji: '🍉',
    from: 'from-orange-300',
    to: 'to-red-500',
    route: '/games/fruit',
  },
  {
    id: 'pimple',
    title: '挤痘痘',
    subtitle: '释放的那一刻，爽感直达头顶',
    emoji: '💢',
    from: 'from-pink-300',
    to: 'to-rose-500',
    route: '/games/pimple',
  },
  {
    id: 'slime',
    title: '戳史莱姆',
    subtitle: '柔软的触感，让心也跟着化了',
    emoji: '🟢',
    from: 'from-emerald-300',
    to: 'to-teal-500',
    route: '/games/slime',
  },
  {
    id: 'puzzle',
    title: '禅意拼图',
    subtitle: '无分数无时间，安静地拼就好',
    emoji: '🧩',
    from: 'from-violet-300',
    to: 'to-purple-500',
    route: '/games/puzzle',
  },
];

export function GamesHub() {
  const navigate = useNavigate();

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-pink-50/40 via-background to-violet-50/30 pb-12">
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
            <p className="text-xs text-textSecondary">解压治愈 · 没有胜负</p>
            <h1 className="font-serif text-xl font-bold text-textPrimary">解压小游戏</h1>
          </div>
          <span className="text-3xl">🎮</span>
        </div>
      </header>

      {/* Intro */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-rose-400 via-pink-500 to-fuchsia-500 text-white rounded-3xl p-5 shadow-lg shadow-pink-500/20"
        >
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-lg font-bold mb-1">无压力的快乐</h2>
              <p className="text-xs text-white/80 leading-relaxed">
                没有分数、没有计时、没有胜负 · 只是享受释放的瞬间
              </p>
            </div>
            <span className="text-4xl">✨</span>
          </div>
        </motion.div>
      </section>

      {/* Games grid */}
      <section className="px-6">
        <h3 className="font-serif text-sm font-bold text-textPrimary mb-3">选择一个游戏</h3>
        <div className="grid gap-3">
          {games.map((game, index) => (
            <motion.button
              key={game.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(game.route)}
              className={`relative overflow-hidden text-left rounded-2xl p-4 bg-gradient-to-br ${game.from} ${game.to} text-white shadow-md hover:shadow-lg transition-shadow`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-serif text-lg font-bold leading-tight mb-1">
                    {game.title}
                  </h4>
                  <p className="text-xs text-white/80 leading-relaxed">
                    {game.subtitle}
                  </p>
                </div>
                <div className="ml-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-3xl backdrop-blur-sm shadow-inner">
                    {game.emoji}
                  </div>
                </div>
              </div>
              <div className="absolute -top-6 -right-4 w-20 h-20 rounded-full bg-white/10 pointer-events-none" />
              <div className="absolute -bottom-6 -left-6 w-16 h-16 rounded-full bg-white/10 pointer-events-none" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Footer tip */}
      <section className="px-6 mt-8">
        <div className="text-center py-4 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <span className="text-2xl block mb-1">🫶</span>
          <p className="text-xs text-textSecondary font-serif">
            每天花 3 分钟释放压力 · 胜过硬撑一整天
          </p>
        </div>
      </section>
    </div>
  );
}
