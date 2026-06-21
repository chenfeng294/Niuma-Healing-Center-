import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

interface Activity {
  id: string;
  title: string;
  emoji: string;
  subtitle: string;
  gradient: string;
  duration: string;
  steps: string[];
  tips: string[];
}

const ACTIVITIES: Activity[] = [
  {
    id: 'walk',
    title: '公园散步',
    subtitle: '用双脚丈量一段风景',
    emoji: '🚶',
    gradient: 'from-emerald-200 via-green-300 to-teal-400',
    duration: '20-30 分钟',
    steps: [
      '选择一个你熟悉或从未去过的小公园',
      '不带目的地，慢慢走',
      '留意三种不同的绿色植物',
      '观察头顶的天空和脚下的影子',
      '听到三种不同的声音',
      '深呼吸三次，把新鲜空气记下来',
    ],
    tips: ['不必拍照打卡', '放下手机走一段', '走累了就停下来坐坐'],
  },
  {
    id: 'journal',
    title: '手写日记',
    subtitle: '把心里的褶皱慢慢铺平',
    emoji: '📓',
    gradient: 'from-amber-200 via-orange-300 to-rose-300',
    duration: '15 分钟',
    steps: [
      '准备一本空白笔记本和一支笔',
      '写下最近三天发生的小事',
      '写下三个你感激的人或事',
      '写下一件你今天为自己做过的好事',
      '如果不想写也可以涂鸦或画星星',
      '合上本子，喝口水',
    ],
    tips: ['不必写得漂亮', '想到什么写什么', '没有人会检查它'],
  },
  {
    id: 'bath',
    title: '泡澡时光',
    subtitle: '让热水融化紧绷',
    emoji: '🛁',
    gradient: 'from-rose-200 via-pink-300 to-fuchsia-300',
    duration: '20 分钟',
    steps: [
      '准备好热水、浴巾、一支蜡烛或香薰',
      '放一点轻松的音乐',
      '把手机放到另一个房间',
      '慢慢进入水中',
      '感受水托住身体的重量',
      '闭上眼睛，数 20 次呼吸',
    ],
    tips: ['水温别太高', '可以加一点浴盐或精油', '想发呆就发呆'],
  },
  {
    id: 'cloud',
    title: '抬头看云',
    subtitle: '给天空 10 分钟的专注',
    emoji: '☁️',
    gradient: 'from-sky-200 via-blue-300 to-indigo-300',
    duration: '10 分钟',
    steps: [
      '找一个能看到天空的窗边或空地',
      '站或坐，别刷手机',
      '观察一朵云从出现到消失',
      '给它起一个名字',
      '注意它的形状和颜色变化',
      '轻轻告诉自己：「烦恼也像云一样，会走。」',
    ],
    tips: ['阴天也没关系', '不用拍照', '慢慢呼吸'],
  },
  {
    id: 'tea',
    title: '一杯热茶',
    subtitle: '专注地喝一杯水',
    emoji: '🍵',
    gradient: 'from-lime-200 via-green-300 to-emerald-400',
    duration: '10 分钟',
    steps: [
      '用你喜欢的茶叶或花朵泡一杯水',
      '先闻三分钟香气',
      '感受杯子在手中的温度',
      '小口小口地喝',
      '注意茶汤流过喉咙的触感',
      '喝完后，对今天的自己说一句话',
    ],
    tips: ['不一定要买贵的茶叶', '喝水也可以', '专心比什么都重要'],
  },
  {
    id: 'stretch',
    title: '身体扫描',
    subtitle: '从头顶到脚尖走一遍',
    emoji: '🧘',
    gradient: 'from-violet-200 via-purple-300 to-indigo-400',
    duration: '10-15 分钟',
    steps: [
      '平躺在床上或垫子上',
      '闭上眼睛',
      '从头顶开始，注意每一处的感觉',
      '慢慢移到额头、眼睛、脸颊',
      '继续经过肩膀、手臂、手指',
      '经过胸口、腹部、双腿、脚尖',
      '在紧绷的地方多停留一会儿',
    ],
    tips: ['不需要用力', '累了就直接睡着', '身体比你更懂它自己'],
  },
];

export function OfflineGuide() {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState(ACTIVITIES[0].id);
  const active = ACTIVITIES.find(a => a.id === activeId)!;

  // 进入时滚动到顶部
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-amber-50/30 to-rose-50/40 pb-12">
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
            <p className="text-xs text-textSecondary">线下疗愈 · 不必完美</p>
            <h1 className="font-serif text-lg font-bold text-textPrimary">好好对待自己</h1>
          </div>
          <span className="text-3xl">🌿</span>
        </div>
      </header>

      {/* Intro */}
      <section className="px-6 mb-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-stone-100 via-amber-100/60 to-rose-100/50 rounded-3xl p-5 shadow-sm border border-white/80"
        >
          <p className="text-xs text-textSecondary leading-relaxed font-serif">
            这些活动不需要任何装备。不做也没关系。只是当你愿意时，给身体和心灵一点小小的善待。
          </p>
        </motion.div>
      </section>

      {/* Activity tabs */}
      <section className="px-6 mb-6">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {ACTIVITIES.map(a => (
            <button
              key={a.id}
              onClick={() => setActiveId(a.id)}
              className={`flex-shrink-0 px-3 py-2 rounded-2xl text-xs font-medium transition-all ${
                a.id === activeId
                  ? `bg-gradient-to-br ${a.gradient} text-white shadow-lg`
                  : 'bg-white/70 text-textSecondary border border-white/80'
              }`}
            >
              <span className="mr-1">{a.emoji}</span>
              {a.title}
            </button>
          ))}
        </div>
      </section>

      {/* Active detail */}
      <section key={active.id} className="px-6">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className={`relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br ${active.gradient} shadow-lg mb-4`}
        >
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-white mb-1">{active.title}</h2>
              <p className="text-sm text-white/90">{active.subtitle}</p>
              <p className="mt-2 text-xs text-white/80 inline-flex items-center gap-1">
                <span>⏱</span> {active.duration}
              </p>
            </div>
            <span className="text-5xl drop-shadow-lg">{active.emoji}</span>
          </div>
          <div className="absolute -bottom-8 -right-8 w-40 h-40 rounded-full bg-white/10" />
        </motion.div>

        {/* Steps */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-white/80 backdrop-blur rounded-3xl p-5 shadow-sm border border-white/80 mb-4"
        >
          <h3 className="font-serif text-sm font-bold text-textPrimary mb-4 flex items-center gap-2">
            <span className="text-lg">📝</span> 怎么做
          </h3>
          <ol className="space-y-3">
            {active.steps.map((step, i) => (
              <li key={i} className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-gradient-to-br from-amber-200 to-rose-200 flex items-center justify-center text-xs font-bold text-textPrimary shadow-sm">
                  {i + 1}
                </div>
                <p className="text-sm text-textPrimary leading-relaxed pt-0.5">{step}</p>
              </li>
            ))}
          </ol>
        </motion.div>

        {/* Tips */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-stone-50 to-amber-50 rounded-3xl p-5 shadow-sm border border-white/80 mb-4"
        >
          <h3 className="font-serif text-sm font-bold text-textPrimary mb-3 flex items-center gap-2">
            <span className="text-lg">💡</span> 小贴士
          </h3>
          <ul className="space-y-2">
            {active.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-textSecondary leading-relaxed">
                <span className="text-amber-600 mt-0.5">·</span>
                {tip}
              </li>
            ))}
          </ul>
        </motion.div>
      </section>

      <div className="px-6 mt-6">
        <div className="text-center py-3 rounded-2xl bg-white/60 backdrop-blur border border-white/80">
          <p className="text-xs text-textSecondary font-serif">
            做不到也没关系 · 你已经在努力照顾自己了 🌼
          </p>
        </div>
      </div>
    </div>
  );
}
