import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStore } from '../store/useStore';

export function Profile() {
  const navigate = useNavigate();
  const { achievements, totalMinutes, streak: rawStreak, breathingCount, meditationCount, playedSounds } = useStore();

  // Compute streak (the raw is 0, so compute here)
  const computeStreak = () => {
    const state: any = useStore.getState();
    const today = new Date();
    let streak = 0;
    for (let i = 0; i < 365; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const checkIn = state.checkIns?.find((c: any) => c.date === dateStr);
      if (checkIn?.completed) {
        streak++;
      } else if (i > 0) break;
    }
    return streak;
  };
  const streak = rawStreak || computeStreak();

  const unlockedCount = achievements.filter((a: any) => a.unlockedAt).length;
  const unlockedAchievements = achievements.filter((a: any) => a.unlockedAt);
  const lockedAchievements = achievements.filter((a: any) => !a.unlockedAt);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/60 via-background to-purple-50/40 pb-8">
      {/* Header */}
      <header className="px-6 pt-10 pb-4">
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
        <h1 className="font-serif text-3xl font-bold text-textPrimary leading-tight">我的旅程</h1>
        <p className="text-sm text-textSecondary mt-1">看看你走了多远</p>
      </header>

      {/* User Card */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-3xl p-6 shadow-xl shadow-indigo-300/30 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-12 -mt-12" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full -ml-10 -mb-10" />

          <div className="relative">
            <div className="flex items-center gap-4 mb-5">
              <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-3xl">
                🧘
              </div>
              <div className="flex-1">
                <p className="font-serif font-bold text-xl">治愈中的你</p>
                <p className="text-xs text-white/80 mt-0.5">
                  每天一点放松，积累长久的平静
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <p className="font-serif text-2xl font-bold">{streak}</p>
                <p className="text-xs text-white/80 mt-1">连续天数</p>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <p className="font-serif text-2xl font-bold">{totalMinutes}</p>
                <p className="text-xs text-white/80 mt-1">累计分钟</p>
              </div>
              <div className="bg-white/20 backdrop-blur rounded-2xl p-3 text-center">
                <p className="font-serif text-2xl font-bold">{unlockedCount}</p>
                <p className="text-xs text-white/80 mt-1">成就</p>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Activity Stats */}
      <section className="px-6 mb-6">
        <h2 className="font-serif text-lg font-bold text-textPrimary mb-4">活动统计</h2>
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-4 shadow-sm"
          >
            <span className="text-2xl block mb-2">🌬️</span>
            <p className="font-serif text-xl font-bold text-textPrimary">{breathingCount}</p>
            <p className="text-xs text-textSecondary mt-0.5">呼吸练习</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-white rounded-2xl p-4 shadow-sm"
          >
            <span className="text-2xl block mb-2">🧘</span>
            <p className="font-serif text-xl font-bold text-textPrimary">{meditationCount}</p>
            <p className="text-xs text-textSecondary mt-0.5">冥想练习</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl p-4 shadow-sm"
          >
            <span className="text-2xl block mb-2">🎵</span>
            <p className="font-serif text-xl font-bold text-textPrimary">{playedSounds?.length || 0}</p>
            <p className="text-xs text-textSecondary mt-0.5">环境音尝试</p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="bg-white rounded-2xl p-4 shadow-sm"
          >
            <span className="text-2xl block mb-2">📔</span>
            <p className="font-serif text-xl font-bold text-textPrimary">
              {useStore.getState().diaries?.length || 0}
            </p>
            <p className="text-xs text-textSecondary mt-0.5">日记篇数</p>
          </motion.div>
        </div>
      </section>

      {/* Achievements */}
      <section className="px-6 mb-6">
        <h2 className="font-serif text-lg font-bold text-textPrimary mb-4">成就徽章</h2>

        {unlockedAchievements.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-10 bg-white/50 rounded-3xl mb-4"
          >
            <span className="text-4xl block mb-3">🏆</span>
            <p className="text-sm text-textSecondary font-serif">还没有解锁成就</p>
            <p className="text-xs text-textSecondary mt-1">开始使用，更多成就等着你</p>
          </motion.div>
        )}

        {unlockedAchievements.length > 0 && (
          <div className="space-y-3 mb-4">
            {unlockedAchievements.map((a: any, index: number) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 * index }}
                className="bg-gradient-to-r from-amber-50 to-yellow-50 rounded-2xl p-4 shadow-sm flex items-center gap-4 border border-amber-100"
              >
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-300 to-yellow-500 flex items-center justify-center text-2xl shadow-md">
                  {a.icon}
                </div>
                <div className="flex-1">
                  <p className="font-serif font-bold text-textPrimary">{a.title}</p>
                  <p className="text-xs text-textSecondary mt-0.5">{a.description}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-amber-600 font-bold">已解锁</p>
                  <p className="text-xs text-textSecondary/70 mt-0.5">{a.unlockedAt && formatDate(a.unlockedAt)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {lockedAchievements.length > 0 && (
          <div className="mt-4">
            <h3 className="text-xs text-textSecondary mb-3 font-medium">继续努力</h3>
            <div className="grid grid-cols-3 gap-2">
              {lockedAchievements.map((a: any) => (
                <div
                  key={a.id}
                  className="bg-gray-50/80 rounded-2xl p-3 text-center opacity-60"
                >
                  <div className="w-10 h-10 mx-auto rounded-full bg-gray-200 flex items-center justify-center text-xl mb-1.5">
                    {a.icon}
                  </div>
                  <p className="text-xs font-bold text-textPrimary">{a.title}</p>
                  <p className="text-xs text-textSecondary/70 mt-0.5 leading-tight">{a.description}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Quote */}
      <section className="px-6 mb-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-indigo-100/50 to-purple-100/50 rounded-3xl p-5 text-center"
        >
          <p className="font-serif text-textPrimary text-base leading-relaxed">
            "每一次深呼吸，都是对自己的一次温柔。"
          </p>
          <p className="text-xs text-textSecondary mt-3">— 继续加油</p>
        </motion.div>
      </section>
    </div>
  );
}
